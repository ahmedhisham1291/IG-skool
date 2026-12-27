-- No name given at sign-up survives the confirmation of the address (docs/adr/0132; review B-30).
begin;
create extension if not exists pgtap with schema extensions;

select plan(10);

select tests.make_world();

create function pg_temp.id(p_n integer) returns uuid language sql immutable as $$
  select ('50000000-0000-4000-8000-000000318' || lpad(p_n::text, 3, '0'))::uuid
$$;
create function pg_temp.names(p_n integer) returns text language sql as $$
  select concat_ws(' | ', coalesce(p.display_name, 'none'), u.raw_user_meta_data::text)
  from public.profiles p join auth.users u on u.id = p.id where p.id = pg_temp.id(p_n)
$$;
-- A sign-up at Auth: a user with the names of whoever typed it, and an email sent.
create function pg_temp.sign_up(p_n integer, p_meta jsonb, p_sent boolean default true) returns void language sql as $$
  insert into auth.users (instance_id, id, aud, role, email, encrypted_password, raw_app_meta_data, raw_user_meta_data,
    confirmation_sent_at, created_at, updated_at)
  values ('00000000-0000-0000-0000-000000000000', pg_temp.id(p_n), 'authenticated', 'authenticated',
    'b30-' || p_n || '@test.invalid', 'a planted hash', '{"provider": "email"}', p_meta,
    case when p_sent then now() end, now(), now())
$$;
-- Auth confirms the address, then writes the user_metadata it had read before; the transaction ends.
create function pg_temp.confirm(p_n integer) returns void language plpgsql as $$
declare
  v_meta jsonb := (select raw_user_meta_data from auth.users where id = pg_temp.id(p_n));
begin
  update auth.users set email_confirmed_at = now() where id = pg_temp.id(p_n);
  update auth.users set raw_user_meta_data = v_meta || '{"email_verified": true}' where id = pg_temp.id(p_n);
  set constraints all immediate;
  set constraints all deferred;
end;
$$;

select ok(
  not has_function_privilege('authenticated', 'public.end_sign_up_name()', 'execute')
  and not has_function_privilege('anon', 'public.end_sign_up_name()', 'execute'),
  'no client may call it'
);

-- A sign-up somebody else typed -------------------------------------------------------------------
select pg_temp.sign_up(1, '{"display_name": "a stranger''s words", "name": "more words", "locale": "en"}');
select is((select display_name from public.profiles where id = pg_temp.id(1)), 'a stranger''s words',
  'before the confirmation the name is there');
select pg_temp.confirm(1);
select is(pg_temp.names(1), 'none | {"locale": "en", "email_verified": true}',
  'the confirmation ends it, in the profile and at Auth');

-- What the person does afterwards stays ---------------------------------------------------------------
update public.profiles set display_name = 'Mona' where id = pg_temp.id(1);
update auth.users set raw_user_meta_data = '{"display_name": "Mona"}', last_sign_in_at = now() where id = pg_temp.id(1);
update auth.users set email_confirmed_at = now() + interval '1 minute', confirmation_sent_at = now() where id = pg_temp.id(1);
set constraints all immediate; set constraints all deferred;
select is(pg_temp.names(1), 'Mona | {"display_name": "Mona"}', 'a name set after the confirmation stays');

-- A sign-up without a name ------------------------------------------------------------------------------
select pg_temp.sign_up(2, '{}');
select pg_temp.confirm(2);
select is(pg_temp.names(2), 'none | {"email_verified": true}', 'a sign-up of the apps has no name, before and after');

-- Names an administrator gave --------------------------------------------------------------------------
select pg_temp.sign_up(3, '{"display_name": "Huda"}');
update auth.users set invited_at = now() where id = pg_temp.id(3);
select pg_temp.confirm(3);
select is(pg_temp.names(3), 'Huda | {"display_name": "Huda", "email_verified": true}', 'an invited parent keeps the name of the invitation');
select pg_temp.sign_up(4, '{"display_name": "Karim"}', false);
select pg_temp.confirm(4);
select is(pg_temp.names(4), 'Karim | {"display_name": "Karim", "email_verified": true}', 'an account made confirmed keeps its name');
select pg_temp.sign_up(5, '{"display_name": "a stranger''s words"}');
update auth.users set raw_app_meta_data = raw_app_meta_data || '{"role": "teacher", "display_name": "Sara"}' where id = pg_temp.id(5);
select pg_temp.confirm(5);
select is(pg_temp.names(5), 'Sara | {"email_verified": true}', 'a name the server set stays, the stranger''s goes');

-- Kids ------------------------------------------------------------------------------------------------------
update auth.users set email_confirmed_at = null, confirmation_sent_at = now() where id = tests.uid('kid1');
create temp table kid_name as select display_name from public.profiles where id = tests.uid('kid1');
update auth.users set email_confirmed_at = now() where id = tests.uid('kid1');
set constraints all immediate;
select is((select display_name from public.profiles where id = tests.uid('kid1')), (select display_name from kid_name),
  'a kid keeps the first name');
select isnt((select display_name from kid_name), null, 'which is not empty');

select * from finish();
rollback;
