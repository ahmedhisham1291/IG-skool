-- W24: a user made by the Auth admin API gets the role, username and parent of its app_metadata.
begin;
create extension if not exists pgtap with schema extensions;

select plan(5);

select tests.make_world();

-- As the admin API does: insert without a role, then write app_metadata.
insert into auth.users (instance_id, id, aud, role, email, raw_app_meta_data, raw_user_meta_data, created_at, updated_at)
values ('00000000-0000-0000-0000-000000000000', '60000000-0000-4000-8000-000000000001', 'authenticated',
  'authenticated', 'kid-60000000000040008000000000000001@kids.igskool.invalid', '{"provider": "email"}', '{}', now(), now());
select is(
  (select role::text from public.profiles where id = '60000000-0000-4000-8000-000000000001'),
  'parent', 'before its app_metadata the user is a parent'
);

update auth.users
set raw_app_meta_data = raw_app_meta_data || jsonb_build_object(
  'role', 'kid', 'username', 'newkid', 'parent_id', tests.uid('parent1'), 'display_name', 'Omar')
where id = '60000000-0000-4000-8000-000000000001';
select results_eq(
  $$ select role::text, username, parent_id, display_name from public.profiles
     where id = '60000000-0000-4000-8000-000000000001' $$,
  $$ values ('kid', 'newkid', tests.uid('parent1'), 'Omar') $$,
  'the kid profile follows the app_metadata'
);

-- A later change of app_metadata (set-role) does not rewrite the profile.
update public.profiles set display_name = 'Omar K' where id = '60000000-0000-4000-8000-000000000001';
update auth.users set raw_app_meta_data = raw_app_meta_data || '{"display_name": "Other"}'
where id = '60000000-0000-4000-8000-000000000001';
select is(
  (select display_name from public.profiles where id = '60000000-0000-4000-8000-000000000001'),
  'Omar K', 'only the first role in app_metadata is applied'
);

-- Users made with app_metadata on insert keep what the insert trigger gave them.
select is(
  (select role::text from public.profiles where id = tests.uid('kid1')), 'kid',
  'fixture kids are untouched'
);
select ok(
  not has_function_privilege('authenticated', 'public.handle_user_app_metadata()', 'execute'),
  'clients cannot call the trigger function'
);

select * from finish();
rollback;
