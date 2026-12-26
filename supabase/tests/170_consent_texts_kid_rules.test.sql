-- W38: every published consent text is kept with its words, a consent names one of them, a kid
-- cannot rename themselves, and the family kid limit holds in the database.
begin;
create extension if not exists pgtap with schema extensions;

select plan(24);

select tests.make_world();

-- Consent texts -----------------------------------------------------------------------------------
select is(
  (select text_sha256 from public.consent_texts where version = '2026-12-08'),
  encode(sha256(convert_to((select text from public.consent_texts where version = '2026-12-08'), 'UTF8')), 'hex'),
  'the seeded consent text is kept with the hash of its words'
);
select isnt_empty(
  $$ select 1 from public.consent_texts where version = '2026-12-v1' and text_sha256 is not null $$,
  'the words the phone app showed before W38 are kept under its version'
);

select tests.authenticate_as(tests.uid('admin'));
select lives_ok(
  $$ update public.app_settings set value = jsonb_build_object('version', 'w38-a', 'text', '  Words of version a.  ')
     where key = 'consent.guardian' $$,
  'admin publishes a new consent text'
);
select results_eq(
  $$ select text, text_sha256 from public.consent_texts where version = 'w38-a' $$,
  $$ values ('Words of version a.', encode(sha256(convert_to('Words of version a.', 'UTF8')), 'hex')) $$,
  'saving the setting keeps the new version with its trimmed words and their hash'
);
select throws_ok(
  $$ update public.app_settings set value = jsonb_build_object('version', '2026-12-08', 'text', 'Other words.')
     where key = 'consent.guardian' $$,
  '23505', null,
  'an old version cannot come back with other words'
);
select lives_ok(
  $$ update public.app_settings set value = (select jsonb_build_object('version', version, 'text', text)
       from public.consent_texts where version = '2026-12-08')
     where key = 'consent.guardian' $$,
  'an old version can come back with its own words'
);
select isnt_empty('select 1 from public.consent_texts', 'admin reads the consent texts');
select throws_ok(
  $$ insert into public.consent_texts (version, text) values ('forged', 'Words') $$,
  '42501', null, 'admin cannot write a consent text directly'
);

select tests.authenticate_as(tests.uid('parent1'));
select is_empty('select 1 from public.consent_texts', 'parent reads no consent text history');
select is(
  (select value ->> 'version' from public.app_settings where key = 'consent.guardian'),
  '2026-12-08',
  'parent reads the current version from the public setting'
);
select throws_ok(
  $$ insert into public.consents (parent_id, kid_id, text_version) values (tests.uid('parent1'), tests.uid('kid2'), '2026-12-08') $$,
  '42501', null, 'parent cannot record a consent directly'
);
select tests.authenticate_as(tests.uid('editor'));
select is_empty('select 1 from public.consent_texts', 'editor reads no consent texts');
select tests.authenticate_as(tests.uid('admin'), 'aal1');
select is_empty('select 1 from public.consent_texts', 'admin with a weak session reads no consent texts');

select tests.clear_authentication();
select throws_ok(
  $$ update public.consent_texts set text = 'Changed words' where version = 'w38-a' $$,
  '42501', null, 'published words are never changed'
);
select throws_ok(
  $$ delete from public.consent_texts where version = 'w38-a' $$,
  '42501', null, 'published words are never removed'
);
select throws_ok(
  $$ insert into public.consents (parent_id, kid_id, text_version) values (tests.uid('parent1'), tests.uid('kid2'), 'never published') $$,
  '23503', null, 'a consent must name a published version'
);
select lives_ok(
  $$ insert into public.consents (parent_id, kid_id, text_version, text_sha256) values (tests.uid('parent1'), tests.uid('kid2'), 'w38-a', 'forged') $$,
  'create-kid records a consent'
);
select is(
  (select text_sha256 from public.consents where kid_id = tests.uid('kid2')),
  (select text_sha256 from public.consent_texts where version = 'w38-a'),
  'the consent keeps the hash of the published words, whatever the writer sent'
);

-- Profiles ------------------------------------------------------------------------------------------
select tests.authenticate_kid(tests.uid('kid1'));
select is_empty(
  $$ update public.profiles set display_name = 'Renamed' where id = tests.uid('kid1') returning id $$,
  'kid with a registered session cannot change their first name'
);
select tests.clear_authentication();
select isnt(
  (select display_name from public.profiles where id = tests.uid('kid1')),
  'Renamed',
  'the kid''s first name is unchanged'
);

-- Family kid limit --------------------------------------------------------------------------------
select lives_ok(
  $$ select tests.create_user(gen_random_uuid(), 'kid', 't_fill_' || n, tests.uid('parent1'))
     from generate_series(1, 8) as n $$,
  'a family fills up to 10 kids'
);
select throws_ok(
  $$ select tests.create_user(gen_random_uuid(), 'kid', 't_fill_11', tests.uid('parent1')) $$,
  '23514', null, 'an eleventh kid is refused by the database'
);
select throws_ok(
  $$ update public.profiles set parent_id = tests.uid('parent1') where id = tests.uid('kid3') $$,
  '23514', null, 'a kid cannot be moved into a full family'
);
select lives_ok(
  $$ update public.profiles set display_name = 'Still fine' where id = tests.uid('kid1') $$,
  'other changes to a kid of a full family still work'
);

select * from finish();
rollback;
