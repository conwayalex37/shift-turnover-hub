-- Run privately in the SQL editor after creating the user in Authentication.
-- Replace the three sample values. Repeat for each person.
-- Use 'operator', 'supervisor' 'manager' or 'admin'. Never commit your edited copy.
do $$
declare
 member_email text := 'person@example.invalid';
 member_name text := 'Sample Operator';
 member_role text := 'operator';
 member_id uuid;
begin
 select id into strict member_id from auth.users where lower(email)=lower(trim(member_email));
 insert into roc_private.members(id,display_name,role,active)
 values(member_id,trim(member_name),member_role,true)
 on conflict(id) do update set display_name=excluded.display_name, role=excluded.role, active=true;
end $$;

-- To disable team access, run only the next statement with the person's UUID.
-- update roc_private.members set active=false where id='USER_UUID_HERE';

