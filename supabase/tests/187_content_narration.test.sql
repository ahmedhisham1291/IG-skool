-- W48 Narration handed over for the publishing run: content_narration_sources and the narration
-- bucket are reached by the service role only, and only elevenlabsusercontent.com addresses fit.
begin;
create extension if not exists pgtap with schema extensions;

select plan(11);

select tests.make_world();

create function pg_temp.row_sql(p_url text) returns text language sql as $$
  select format($q$ insert into public.content_narration_sources (lesson_key, url, narration_hash)
    values ('year-8/01-integers/1-4-indices', %L, repeat('a', 64)) $q$, p_url)
$$;

select tests.authenticate_as(tests.uid('admin'));
select throws_ok($$ select * from public.content_narration_sources $$, '42501', null,
  'an admin cannot read the handover table');
select throws_ok(pg_temp.row_sql('https://x.elevenlabsusercontent.com/a.mp3'), '42501', null,
  'an admin cannot write it');
select is((select count(*) from storage.objects where bucket_id = 'narration'), 0::bigint,
  'an admin sees nothing in the narration bucket');
select tests.authenticate_as(tests.uid('editor'));
select throws_ok($$ select * from public.content_narration_sources $$, '42501', null,
  'an editor cannot read it');
select tests.authenticate_kid(tests.uid('kid1'));
select throws_ok($$ select * from public.content_narration_sources $$, '42501', null,
  'a kid cannot read it');
select tests.authenticate_anon();
select throws_ok($$ select * from public.content_narration_sources $$, '42501', null,
  'an anonymous caller cannot read it');
select tests.clear_authentication();

set local role service_role;
select lives_ok(pg_temp.row_sql('https://storage.elevenlabsusercontent.com/x/y.mp3?sig=abc'),
  'the service role writes an elevenlabsusercontent.com address');
select throws_ok(pg_temp.row_sql('http://storage.elevenlabsusercontent.com/y.mp3'), '23514', null,
  'plain http is refused');
select throws_ok(pg_temp.row_sql('https://elevenlabsusercontent.com.evil.example/y.mp3'), '23514', null,
  'another host is refused');
reset role;

select ok(not (select public from storage.buckets where id = 'narration'), 'the narration bucket is private');
select is((select file_size_limit from storage.buckets where id = 'narration'), 31457280::bigint,
  'and takes files of up to 30 MB');

select * from finish();
rollback;
