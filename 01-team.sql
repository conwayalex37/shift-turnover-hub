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

create or replace function public.roc_sync(since_rev bigint default 0, command text default 'read', payload jsonb default '{}')
returns jsonb language plpgsql security definer set search_path=''
as $$
declare
 me roc_private.members;
 rec roc_private.entries;
 row_data jsonb; content jsonb; ver bigint; people jsonb := '[]';
 is_lead boolean; event_time timestamptz := clock_timestamp();
 stamp text := to_char(event_time at time zone 'America/Phoenix','YYYY-MM-DD HH24:MI') || ' MST';
 local_day text := left(stamp,10);
 target text := payload->>'id';
begin
 select * into me from roc_private.members where id=auth.uid() and active;
 if not found then raise exception 'NO_MEMBERSHIP'; end if;
 is_lead := me.role in ('manager','supervisor');
 if command = 'read' then
   select rev into ver from roc_private.clock;
 else
   -- Serialize deltas so that an acknowledgement cannot replace someone else's reply.
   update roc_private.clock set rev=rev+1 returning rev into ver;
   if command in ('publish','amend','withdraw','restore') and not is_lead then raise exception 'LEAD_ONLY'; end if;
   if command='publish' then
     if coalesce(length(trim(payload->>'summary')),0)=0 then raise exception 'EMPTY_POST'; end if;
     content:=jsonb_build_object('id',target,'title',payload->>'title','summary',payload->>'summary',
       'site',payload->>'site','type',payload->>'type','category','Management update',
       'managementUpdate',true,'submittedBy',me.display_name,'authorId',me.id,'date',payload->>'date',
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
            'action',content->>'action','acknowledgements',content->'acknowledgements'),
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
          update roc_private.entries set body=content, rev=ver where id=target and kind='issue' and rev=(row_data->>'_rev')::bigint;
          if not found then raise exception 'STALE_RECORD'; end if;
       elsif command='handover' then
          insert into roc_private.entries values(target,'issue',content,ver);
       else raise exception 'STALE_RECORD';
       end if;
     end loop;
   else raise exception 'UNKNOWN_COMMAND'; end if;
 end if;
 if is_lead then
 select coalesce(jsonb_agg(jsonb_build_object('id',id,'name',display_name) order by display_name),'[]') into people from roc_private.members where active and role='operator';
 end if;
 return jsonb_build_object('rev',ver,'me',jsonb_build_object('id',me.id,'name',me.display_name,'role',me.role),
  'operators',people,'rows',coalesce((select jsonb_agg(jsonb_build_object('kind',e.kind,'body',e.body,'rev',e.rev))
  from roc_private.entries e where e.rev>since_rev and e.rev<=ver),'[]'));
end $$;
revoke all on function public.roc_sync(bigint,text,jsonb) from public,anon;
grant execute on function public.roc_sync(bigint,text,jsonb) to authenticated;

-- Private team attachments. Only immutable, per-uploader object names are accepted.
insert into storage.buckets(id,name,public,file_size_limit) values('roc-attachments','roc-attachments',false,10485760);
create policy roc_view on storage.objects for select to authenticated using (bucket_id='roc-attachments' and public.roc_member());
create policy roc_add on storage.objects for insert to authenticated with check
 (bucket_id='roc-attachments' and public.roc_member() and split_part(name,'/',1)=auth.uid()::text);
commit;
