-- Run once in a dedicated Supabase project's SQL editor. Never put admin keys in the site.
begin;
create schema if not exists roc_private;
revoke all on schema roc_private from public, anon, authenticated;
create table roc_private.members (
 id uuid primary key references auth.users(id) on delete cascade,
 display_name text not null check (length(trim(display_name)) between 1 and 70),
 role text not null check (role in ('operator','supervisor','manager')),
 active boolean not null default true
);
create table roc_private.clock (singleton boolean primary key default true check(singleton), rev bigint not null default 0);
insert into roc_private.clock default values;
create table roc_private.entries (
 id text primary key check(length(id) between 1 and 100),
 kind text not null check(kind in ('post','issue','directive')),
 body jsonb not null, rev bigint not null
);
create index roc_changed on roc_private.entries(rev);
revoke all on all tables in schema roc_private from public, anon, authenticated;

-- Every read and write checks active membership, independent of user-editable profile metadata.
create or replace function public.roc_member() returns boolean language sql stable security definer set search_path=''
as $$ select exists(select from roc_private.members m where m.id=auth.uid() and m.active) $$;
revoke all on function public.roc_member() from public,anon;
grant execute on function public.roc_member() to authenticated;


-- Private shift document changes and ephemeral editor presence
alter table roc_private.members drop constraint if exists members_role_check;
alter table roc_private.members add constraint members_role_check check(role in ('operator','supervisor','manager','admin'));
alter table roc_private.entries drop constraint if exists entries_kind_check;
alter table roc_private.entries add constraint entries_kind_check check(kind in ('post','issue','directive','task','rules','receipt','personal'));
create table if not exists roc_private.pads(doc text primary key, seq bigint not null default 0, published text);
create table if not exists roc_private.edits(doc text, n bigint, token uuid, actor uuid, name text, at_time timestamptz default now(), delta text, primary key(doc,n), unique(doc,token));
create table if not exists roc_private.cursors(doc text, tab uuid, actor uuid, name text, seen timestamptz, cursor_data text, primary key(doc,tab));
create table if not exists roc_private.audit(n bigint generated always as identity primary key, command_name text, actor uuid, at_time timestamptz default now(), details jsonb);
revoke all on all tables in schema roc_private from public, anon, authenticated;
create or replace function public.roc_pad(room text, after_seq bigint, tabid uuid, cursor_value text default '', change_id uuid default null, patch text default '')
returns jsonb language plpgsql security definer set search_path='' as $$
declare m roc_private.members; p roc_private.pads; result jsonb;
begin
 select * into m from roc_private.members where id=auth.uid() and active;
 if not found then raise exception 'NO_MEMBERSHIP'; end if;
 if room !~ '^\d{4}-\d\d-\d\d-(Day|Night)$' or length(patch)>3000000 or length(cursor_value)>8000 then raise exception 'BAD_DOCUMENT'; end if;
 insert into roc_private.pads(doc) values(room) on conflict do nothing;
 select * into p from roc_private.pads where doc=room for update;
 if patch<>'' and change_id is not null and p.published is null and not exists(select from roc_private.edits where doc=room and token=change_id) then
  update roc_private.pads set seq=seq+1 where doc=room returning * into p;
  insert into roc_private.edits(doc,n,actor,name,delta,token) values(room,p.seq,m.id,m.display_name,patch,change_id);
 end if;
 if cursor_value<>'' then
  delete from roc_private.cursors where seen<now()-interval '30 seconds';
  insert into roc_private.cursors values(room,tabid,m.id,m.display_name,now(),cursor_value) on conflict(doc,tab) do update set seen=now(),cursor_data=excluded.cursor_data,actor=m.id,name=m.display_name;
 end if;
 select jsonb_build_object('seq',p.seq,'published',p.published,
  'edits',coalesce((select jsonb_agg(jsonb_build_object('n',n,'by',name,'actor',actor,'at',at_time,'delta',delta,'token',token) order by n) from roc_private.edits where doc=room and n>after_seq),'[]'),
  'online',coalesce((select jsonb_agg(jsonb_build_object('name',c.name,'cursor',c.cursor_data)) from roc_private.cursors c join roc_private.members u on u.id=c.actor and u.active where c.doc=room and c.tab<>tabid and c.seen>=now()-interval '18 seconds'),'[]')) into result;
 return result;
end $$;
revoke all on function public.roc_pad(text,bigint,uuid,text,uuid,text) from public,anon;
grant execute on function public.roc_pad(text,bigint,uuid,text,uuid,text) to authenticated;

create or replace function public.roc_sync(since_rev bigint default 0, command text default 'read', payload jsonb default '{}')
returns jsonb language plpgsql security definer set search_path=''
as $$
declare
 me roc_private.members;
 rec roc_private.entries;
 row_data jsonb; content jsonb; ver bigint; people jsonb := '[]';
 expected timestamptz; is_lead boolean; event_time timestamptz := clock_timestamp();
 stamp text := to_char(event_time at time zone 'America/Phoenix','YYYY-MM-DD HH24:MI') || ' MST';
 local_day text := left(stamp,10);
 target text := payload->>'id';
begin
 select * into me from roc_private.members where id=auth.uid() and active;
 if not found then raise exception 'NO_MEMBERSHIP'; end if;
 is_lead := me.role in ('manager','supervisor','admin');
 if command = 'read' then
   select rev into ver from roc_private.clock;
 else
   -- Serialize deltas so that an acknowledgement cannot replace someone else's reply.
   update roc_private.clock set rev=rev+1 returning rev into ver;
   if command in ('publish','amend','withdraw','restore') and not is_lead then raise exception 'LEAD_ONLY'; end if;

   if command<>'personal' then
    insert into roc_private.audit(command_name,actor,details) values(command,me.id,payload);
   end if;
   if command in ('task','rules','personal','receipt') then
    if command='personal' then target:='person:'||me.id; end if;
    if command='receipt' then
      if not exists(select from roc_private.entries where id=payload->>'post' and kind='post') then raise exception 'BAD_POST';end if;
      target:='read:'||me.id||':'||(payload->>'post');
    end if;
    if command='rules' and (not is_lead or target<>'rules') then raise exception 'LEAD_ONLY';end if;
    if command='task' and target !~ '^task:' then raise exception 'BAD_TASK';end if;
    select * into rec from roc_private.entries where id=target;
    if found and rec.kind<>command then raise exception 'INVALID_TYPE'; end if;
    if command<>'receipt' and rec.rev is distinct from (payload->>'_rev')::bigint then raise exception 'STALE_RECORD';end if;
    content:=(payload-'_rev')||jsonb_build_object('id',target,'modifiedBy',me.display_name,'modifiedAt',event_time,'userId',me.id);
    if command='task' then
      if coalesce(length(trim(payload->>'title')),0)=0 or (payload->>'due')::timestamptz is null or payload->>'state' not in ('open','paused','ended','done') then raise exception 'BAD_TASK';end if;
      if jsonb_typeof(content->'owner') is distinct from 'string' or coalesce(content->>'frequency','') not in ('Once','Interval','Every shift','Daily','Weekly','Selected days','Until resolved')
       or (content->>'frequency' in ('Interval','Until resolved') and coalesce((content->>'interval')::integer,0) not between 1 and 525600)
       or (content->>'frequency'='Selected days' and (jsonb_typeof(content->'days') is distinct from 'array' or jsonb_array_length(content->'days')=0))
       or (content->>'frequency'='Until resolved' and coalesce(content->>'issue','')='') then raise exception 'BAD_TASK'; end if;
      if not is_lead and coalesce((rec.body->>'standing')::boolean,false) and payload->>'event'='Completed' then
       expected:=(rec.body->>'due')::timestamptz;
       case rec.body->>'frequency'
         when 'Once' then expected:=null;
         when 'Every shift' then expected:=expected+interval '12 hours';
         when 'Daily' then expected:=expected+interval '24 hours';
         when 'Weekly' then expected:=expected+interval '168 hours';
         when 'Selected days' then
          for k in 1..7 loop
           expected:=expected+interval '24 hours';
           exit when (rec.body->'days') @> jsonb_build_array(extract(dow from (expected at time zone 'America/Phoenix'))::int);
            if content->>'status' in ('Resolved','Closed') then
        update roc_private.entries set body=body||jsonb_build_object('state','ended','event','Linked issue closed','modifiedBy',me.display_name,'modifiedAt',event_time,
        'history',coalesce(body->'history','[]')||jsonb_build_array(jsonb_build_object('event','Linked issue closed','by',me.display_name,'at',event_time))),rev=ver
        where kind='task' and body->>'issue'=target and body->>'state' in ('open','paused');
       end if;
     end loop;
         else expected:=expected+make_interval(mins=>(rec.body->>'interval')::int);
       end case;
       if (expected at time zone 'America/Phoenix')::date>nullif(rec.body->>'endDate','')::date then expected:=null;end if;
       if (expected is null and (content->>'state' is distinct from 'done' or (content->>'due')::timestamptz is distinct from (rec.body->>'due')::timestamptz))
          or (expected is not null and (content->>'state' is distinct from 'open' or (content->>'due')::timestamptz is distinct from expected))
          or coalesce(content->>'snoozed','')<>'' then raise exception 'BAD_COMPLETION';end if;
      end if;

      if content->>'issue'<>'' and not exists(select from roc_private.entries where kind='issue' and id=content->>'issue' and body->>'status' not in ('Resolved','Closed')) then raise exception 'STALE_RECORD';end if;
      if not is_lead and (coalesce((rec.body->>'standing')::boolean,false) or coalesce((content->>'standing')::boolean,false)) then
        if rec.id is null or payload->>'event' is distinct from 'Completed' or (rec.body-'history'-'modifiedAt'-'modifiedBy'-'userId'-'state'-'due'-'event'-'note'-'snoozed') is distinct from (content-'history'-'modifiedAt'-'modifiedBy'-'userId'-'state'-'due'-'event'-'note'-'snoozed') then raise exception 'LEAD_ONLY';end if;
        if rec.body->>'state'<>'open' or (content->>'state'<>'open' and rec.body->>'frequency'<>'Once' and coalesce(rec.body->>'endDate','')='') then raise exception 'LEAD_ONLY';end if;
      end if;
      if not is_lead and rec.body->>'owner' like 'id:%' and rec.body->>'owner'<>'id:'||me.id then raise exception 'NOT_ASSIGNED';end if;
    end if;
    if command in ('task','rules') then
       content:=content||jsonb_build_object('history',coalesce(rec.body->'history','[]')||jsonb_build_array(jsonb_build_object(
        'at',event_time,'by',me.display_name,'uid',me.id,'event',payload->>'event','note',payload->>'note','due',coalesce(rec.body->>'due',payload->>'due'),'previous',rec.body-'history')));
    end if;
    insert into roc_private.entries values(target,command,content,ver) on conflict(id) do update set body=excluded.body,rev=ver;
   elsif command='publish' then

     if coalesce(length(trim(payload->>'summary')),0)=0 then raise exception 'EMPTY_POST'; end if;
     content:=jsonb_build_object('id',target,'title',payload->>'title','summary',payload->>'summary',
       'site',payload->>'site','type',payload->>'type','category','Management update',
       'audience',coalesce(payload->'audience','[]'),'managementUpdate',true,'submittedBy',me.display_name,'authorId',me.id,'date',payload->>'date',
       'createdAt',event_time,'updated',local_day,'edition',1,'priority','High','status','Active',
       'ackRequired',coalesce((payload->>'ackRequired')::boolean,true),'attachments',coalesce(payload->'attachments','[]'),
       'thread','[]'::jsonb,'history','[]'::jsonb,'acknowledgements','[]'::jsonb,'amendments','[]'::jsonb);
     insert into roc_private.entries values(target,'directive',content,ver);
   elsif command in ('ack','reply','amend','withdraw','restore') then
     select * into rec from roc_private.entries where id=target and kind='directive';
     if not found or (rec.body->>'edition') is distinct from (payload->>'edition') then raise exception 'STALE_RECORD'; end if;
     content:=rec.body;
     if command='reply' then
       if length(trim(coalesce(payload->>'message',''))) not between 1 and 4000 then raise exception 'BAD_REPLY'; end if;
       content:=jsonb_set(content,'{thread}',(content->'thread')||jsonb_build_object(
          'author',me.display_name,'userId',me.id,'at',stamp,'message',payload->>'message'));
     elsif command='ack' then
       if me.role<>'operator' or content->>'withdrawnAt' is not null or not (content->>'ackRequired')::boolean then raise exception 'NOT_REQUIRED'; end if;
       if not ((content->'acknowledgements') @> jsonb_build_array(jsonb_build_object('userId',me.id))) then
         content:=jsonb_set(content,'{acknowledgements}',(content->'acknowledgements')||jsonb_build_object(
           'operator',me.display_name,'userId',me.id,'at',stamp));
       end if;
     else
       if (command='restore') is distinct from (content->>'withdrawnAt' is not null) then raise exception 'STALE_RECORD'; end if;
       if command='amend' then
         if coalesce(length(trim(payload->>'summary')),0)=0 then raise exception 'EMPTY_POST'; end if;
         content:=content||jsonb_build_object('amendments',(content->'amendments')||jsonb_build_object(
            'at',stamp,'by',me.display_name,'title',content->>'title','summary',content->>'summary',
            'action',content->>'action','acknowledgements',content->'acknowledgements','attachments',content->'attachments'),
            'attachments',coalesce(payload->'attachments',content->'attachments'),
            'amendedAt',event_time,'amendedBy',me.display_name,'title',payload->>'title','summary',payload->>'summary','action',payload->>'action');
       elsif command='withdraw' then
         content:=content||jsonb_build_object('withdrawnAt',event_time,'withdrawnBy',me.display_name,'withdrawalReason',payload->>'withdrawalReason');
       else
         content:=content-'withdrawnAt'-'withdrawnBy'-'withdrawalReason';
       end if;
       if command<>'withdraw' then content:=jsonb_set(content,'{acknowledgements}','[]'); end if;
       content:=content||jsonb_build_object('edition',(content->>'edition')::int+1,'updated',local_day,
          'modifiedAt',event_time,'lastEvent',command,'lastActor',me.display_name);
     end if;
     update roc_private.entries set body=content,rev=ver where id=target;
   elsif command in ('handover','issue') then
     if command='handover' then
       content:=payload->'post';
       if jsonb_typeof(content->'text') is distinct from 'string' or jsonb_typeof(content->'sites') is distinct from 'array'
        or jsonb_typeof(content->'issueIds') is distinct from 'array' or jsonb_typeof(content->'attachments') is distinct from 'array' then raise exception 'BAD_POST'; end if;
       content:=content-'contributors'-'reviewedBy';
       if content->>'room' is not null then
         if content->>'room' is distinct from (content->>'date')||'-'||split_part(content->>'shift',' ',1) then raise exception 'STALE_RECORD';end if;
         update roc_private.pads set published=content->>'id' where doc=content->>'room' and published is null and seq=(content->>'padSeq')::bigint;
         if not found then raise exception 'STALE_RECORD';end if;
         content:=content||jsonb_build_object('contributors',coalesce((select jsonb_agg(name) from (select distinct on(actor) name from roc_private.edits where doc=content->>'room' order by actor,n desc) a),'[]'));
       end if;
       content:=content||jsonb_build_object('reviewedBy',me.display_name);
       insert into roc_private.entries values(content->>'id','post',
         content||jsonb_build_object('createdAt',event_time,'submittedBy',me.display_name,'authorId',me.id,
         'itemCount',jsonb_array_length(content->'issueIds')),ver);
     end if;
     for row_data in select value from jsonb_array_elements(payload->'issues') loop
       target:=row_data->>'id';
       if coalesce(row_data->>'type','') not in ('Shift passdown','Standing information')
         or jsonb_typeof(row_data->'history') is distinct from 'array' or jsonb_typeof(row_data->'attachments') is distinct from 'array'
         then raise exception 'BAD_ISSUE'; end if;
       content:=(row_data-'_rev'-'managementUpdate')||jsonb_build_object('modifiedAt',event_time,'modifiedBy',me.display_name);
       if row_data ? '_rev' then
          if exists(select from roc_private.entries where id=target and kind='issue' and body->>'priority'='Critical') and content->>'priority' is distinct from 'Critical' and coalesce(trim(content->>'overrideReason'),'')='' then raise exception 'REASON_REQUIRED';end if;
          update roc_private.entries set body=content-'overrideReason', rev=ver where id=target and kind='issue' and rev=(row_data->>'_rev')::bigint;
          if not found then raise exception 'STALE_RECORD'; end if;
       elsif command='handover' then
          insert into roc_private.entries values(target,'issue',content,ver);
       else raise exception 'STALE_RECORD';
       end if;
       if content->>'status' in ('Resolved','Closed') then
        update roc_private.entries set body=body||jsonb_build_object('state','ended','event','Linked issue closed','modifiedBy',me.display_name,'modifiedAt',event_time,
        'history',coalesce(body->'history','[]')||jsonb_build_array(jsonb_build_object('event','Linked issue closed','by',me.display_name,'at',event_time))),rev=ver
        where kind='task' and body->>'issue'=target and body->>'state' in ('open','paused');
       end if;
     end loop;
   else raise exception 'UNKNOWN_COMMAND'; end if;
 end if;
 if is_lead then
 select coalesce(jsonb_agg(jsonb_build_object('id',id,'name',display_name) order by display_name),'[]') into people from roc_private.members where active and role='operator';
 end if;
 return jsonb_build_object('rev',ver,'me',jsonb_build_object('id',me.id,'name',me.display_name,'role',me.role,'attachmentEdits',true),
  'serverTime',event_time,'version',3,'operators',people,
  'members',(select jsonb_agg(jsonb_build_object('id',id,'name',display_name,'role',role)) from roc_private.members where active),'rows',coalesce((select jsonb_agg(jsonb_build_object('kind',e.kind,'body',e.body,'rev',e.rev))
  from roc_private.entries e where (e.kind<>'personal' or e.id='person:'||me.id) and e.rev>since_rev and e.rev<=ver),'[]'));
end $$;
revoke all on function public.roc_sync(bigint,text,jsonb) from public,anon;
grant execute on function public.roc_sync(bigint,text,jsonb) to authenticated;

-- Private team attachments. Only immutable, per-uploader object names are accepted.
insert into storage.buckets(id,name,public,file_size_limit) values('roc-attachments','roc-attachments',false,10485760);
create policy roc_view on storage.objects for select to authenticated using (bucket_id='roc-attachments' and public.roc_member());
create policy roc_add on storage.objects for insert to authenticated with check
 (bucket_id='roc-attachments' and public.roc_member() and split_part(name,'/',1)=auth.uid()::text);
commit;
