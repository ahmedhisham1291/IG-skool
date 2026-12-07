-- W16: the attachment rules (attachment_may_*), the table policies built on them, the daily
-- limit, the row checks, and the private attachments bucket that nobody reaches directly.
begin;
create extension if not exists pgtap with schema extensions;

select plan(54);

select tests.make_world();

-- Rows as the function writes them (as postgres = service role) ------------------------------------
insert into public.attachments (id, lesson_id, kid_id, created_by, kind, storage_path, file_name, content_type, size_bytes)
values ('30000000-0000-4000-8000-000000000001', tests.uid('lesson1'), tests.uid('kid3'), tests.uid('teacher2'), 'file',
        tests.uid('lesson1') || '/' || tests.uid('teacher2') || '/30000000-0000-4000-8000-000000000001.pdf',
        'Feedback.pdf', 'application/pdf', 2048);

select throws_ok(
  $$ insert into public.attachments (lesson_id, created_by, kind, storage_path, file_name, content_type, size_bytes)
     values (tests.uid('lesson1'), tests.uid('admin'), 'file', tests.uid('lesson2') || '/x/y.pdf', 'a.pdf', 'application/pdf', 1) $$,
  '23514', null, 'a file lives under its own lesson'
);
select throws_ok(
  $$ insert into public.attachments (lesson_id, created_by, kind, storage_path, file_name, content_type, size_bytes)
     values (tests.uid('lesson1'), tests.uid('admin'), 'file', tests.uid('lesson1') || '/x/y.svg', 'a.svg', 'image/svg+xml', 1) $$,
  '23514', null, 'only PDF, PNG and JPEG files'
);
select throws_ok(
  $$ insert into public.attachments (lesson_id, created_by, kind, storage_path, file_name, content_type, size_bytes)
     values (tests.uid('lesson1'), tests.uid('admin'), 'file', tests.uid('lesson1') || '/x/y.pdf', 'a.pdf', 'application/pdf', 20971521) $$,
  '23514', null, 'files of 20 MB at most'
);
select throws_ok(
  $$ insert into public.attachments (lesson_id, created_by, kind, storage_path) values (tests.uid('lesson1'), tests.uid('admin'), 'file', tests.uid('lesson1') || '/x/z.pdf') $$,
  '23514', null, 'a file row has its name, type and size'
);
select throws_ok(
  $$ insert into public.attachments (lesson_id, created_by, kind, url, file_name) values (tests.uid('lesson1'), tests.uid('admin'), 'link', 'https://example.com', 'x.pdf') $$,
  '23514', null, 'a link has no file details'
);
select throws_ok(
  $$ insert into public.attachments (lesson_id, created_by, kind, url) values (tests.uid('lesson1'), tests.uid('admin'), 'link', 'http://example.com') $$,
  '23514', null, 'links are https only'
);
select throws_ok(
  $$ insert into public.attachments (lesson_id, created_by, kind, url) values (tests.uid('lesson1'), tests.uid('admin'), 'link', 'https://exa mple.com') $$,
  '23514', null, 'links have no spaces'
);
select throws_ok(
  $$ insert into public.attachments (lesson_id, created_by, kind, storage_path, file_name, content_type, size_bytes)
     values (tests.uid('lesson1'), tests.uid('admin'), 'file', tests.uid('lesson1') || '/' || tests.uid('teacher2') || '/30000000-0000-4000-8000-000000000001.pdf', 'b.pdf', 'application/pdf', 1) $$,
  '23505', null, 'a stored file belongs to one attachment'
);

-- The add rule ---------------------------------------------------------------------------------
select ok(public.attachment_may_add(tests.uid('teacher1'), tests.uid('lesson1'), tests.uid('class1'), null), 'teacher adds for their class');
select ok(public.attachment_may_add(tests.uid('teacher1'), tests.uid('lesson1'), null, tests.uid('kid1')), 'teacher adds for a kid in their class');
select ok(not public.attachment_may_add(tests.uid('teacher1'), tests.uid('lesson1'), tests.uid('class2'), null), 'teacher cannot add for another class');
select ok(not public.attachment_may_add(tests.uid('teacher1'), tests.uid('lesson1'), null, tests.uid('kid3')), 'teacher cannot add for another class''s kid');
select ok(not public.attachment_may_add(tests.uid('teacher1'), tests.uid('lesson1'), null, null), 'teacher cannot add for everyone');
select ok(not public.attachment_may_add(tests.uid('teacher1'), tests.uid('lesson2'), tests.uid('class1'), null), 'teacher cannot add to a draft lesson');
select ok(not public.attachment_may_add(tests.uid('teacher1'), tests.uid('lesson1'), tests.uid('class1'), tests.uid('kid1')), 'one scope at most');
select ok(public.attachment_may_add(tests.uid('admin'), tests.uid('lesson2'), null, tests.uid('kid3')), 'admin adds anywhere');
select ok(not public.attachment_may_add(tests.uid('admin'), tests.uid('lesson1'), null, tests.uid('parent1')), 'only kids are addressed');
select ok(public.attachment_may_add(tests.uid('editor'), tests.uid('lesson1'), null, null), 'editor adds for everyone');
select ok(not public.attachment_may_add(tests.uid('editor'), tests.uid('lesson1'), tests.uid('class1'), null), 'editor does not address classes');
select ok(not public.attachment_may_add(tests.uid('kid1'), tests.uid('lesson1'), tests.uid('class1'), null), 'kid adds nothing');
select ok(not public.attachment_may_add(tests.uid('parent1'), tests.uid('lesson1'), null, tests.uid('kid1')), 'parent adds nothing');

-- The read and remove rules ----------------------------------------------------------------------
select ok(public.attachment_may_read(tests.uid('kid3'), tests.uid('lesson1'), null, tests.uid('kid3'), tests.uid('teacher2')), 'kid reads their own');
select ok(not public.attachment_may_read(tests.uid('kid1'), tests.uid('lesson1'), null, tests.uid('kid3'), tests.uid('teacher2')), 'kid does not read another kid''s');
select ok(public.attachment_may_read(tests.uid('parent2'), tests.uid('lesson1'), null, tests.uid('kid3'), tests.uid('teacher2')), 'parent reads their kid''s');
select ok(not public.attachment_may_read(tests.uid('parent1'), tests.uid('lesson1'), null, tests.uid('kid3'), tests.uid('teacher2')), 'parent does not read another family''s');
select ok(public.attachment_may_read(tests.uid('parent1'), tests.uid('lesson1'), tests.uid('class1'), null, tests.uid('teacher1')), 'parent reads their kid''s class');
select ok(not public.attachment_may_read(tests.uid('parent2'), tests.uid('lesson1'), tests.uid('class1'), null, tests.uid('teacher1')), 'parent does not read another class');
select ok(not public.attachment_may_read(tests.uid('kid1'), tests.uid('lesson2'), tests.uid('class1'), null, tests.uid('teacher1')), 'kid does not read on a draft lesson');
select ok(not public.attachment_may_read(tests.uid('teacher1'), tests.uid('lesson1'), null, tests.uid('kid3'), tests.uid('teacher2')), 'teacher does not read another class''s kid');
select ok(public.attachment_may_remove(tests.uid('teacher2'), tests.uid('teacher2')), 'the author removes');
select ok(public.attachment_may_remove(tests.uid('admin'), tests.uid('teacher2')), 'an admin removes');
select ok(not public.attachment_may_remove(tests.uid('teacher1'), tests.uid('teacher2')), 'another teacher does not');

-- The rules are for the functions only ------------------------------------------------------------
select tests.authenticate_as(tests.uid('teacher1'));
select throws_ok(
  $$ select public.attachment_may_read(tests.uid('teacher1'), tests.uid('lesson1'), null, tests.uid('kid3'), tests.uid('kid3')) $$,
  '42501', null, 'a signed-in user cannot ask the rules about anyone'
);

-- Table policies -----------------------------------------------------------------------------------
select throws_ok(
  $$ insert into public.attachments (lesson_id, class_id, kind, storage_path) values (tests.uid('lesson1'), tests.uid('class1'), 'file', tests.uid('lesson1') || '/a/b.pdf') $$,
  '42501', null, 'files are added through attachment-url only'
);
select throws_ok(
  $$ insert into public.attachments (lesson_id, class_id, kind, url, created_at) values (tests.uid('lesson1'), tests.uid('class1'), 'link', 'https://example.com', '2000-01-01') $$,
  '42501', null, 'clients cannot set created_at'
);
select throws_ok(
  $$ insert into public.attachments (lesson_id, class_id, kind, url, created_by) values (tests.uid('lesson1'), tests.uid('class1'), 'link', 'https://example.com', tests.uid('teacher2')) $$,
  '42501', null, 'clients cannot set the author'
);
select lives_ok(
  $$ insert into public.attachments (lesson_id, kid_id, kind, url) values (tests.uid('lesson1'), tests.uid('kid1'), 'link', 'https://example.com/k1') $$,
  'teacher adds a link for a kid in their class'
);
select is_empty(
  $$ delete from public.attachments where id = tests.uid('att_lesson') returning id $$,
  'teacher does not remove the editor''s attachment'
);
select isnt_empty(
  $$ delete from public.attachments where id = tests.uid('att_class1') returning id $$,
  'teacher removes their own link'
);

select tests.authenticate_as(tests.uid('teacher2'));
select is_empty(
  $$ delete from public.attachments where id = '30000000-0000-4000-8000-000000000001' returning id $$,
  'a file row is not removed directly (attachment-url deletes the file too)'
);
select ok(exists (select 1 from public.attachments where id = '30000000-0000-4000-8000-000000000001'), 'author reads their file attachment');

select tests.authenticate_as(tests.uid('parent2'));
select set_eq(
  'select id from public.attachments',
  array[tests.uid('att_lesson'), tests.uid('att_kid3'), '30000000-0000-4000-8000-000000000001'::uuid],
  'parent reads the lesson-wide ones and their kid''s, nothing of another class or a draft'
);
select tests.authenticate_kid(tests.uid('kid3'));
select set_eq(
  'select id from public.attachments',
  array[tests.uid('att_lesson'), tests.uid('att_kid3'), '30000000-0000-4000-8000-000000000001'::uuid],
  'kid reads the lesson-wide ones, their class''s and their own'
);
select tests.authenticate_as(tests.uid('kid3'), 'aal1', gen_random_uuid());
select is_empty('select 1 from public.attachments', 'a kid on an unregistered device reads nothing');
select tests.authenticate_as(tests.uid('teacher1'), 'aal1');
select is_empty('select 1 from public.attachments', 'a teacher on an aal1 session reads nothing');
select throws_ok(
  $$ insert into public.attachments (lesson_id, class_id, kind, url) values (tests.uid('lesson1'), tests.uid('class1'), 'link', 'https://example.com/w') $$,
  '42501', null, 'a teacher on an aal1 session adds nothing'
);
select tests.authenticate_as(tests.uid('editor'));
select throws_ok(
  $$ insert into public.attachments (lesson_id, kid_id, kind, url) values (tests.uid('lesson1'), tests.uid('kid1'), 'link', 'https://example.com/e') $$,
  '42501', null, 'an editor does not address a kid'
);

-- Daily limit -------------------------------------------------------------------------------------
select tests.clear_authentication();
select lives_ok(
  $$ insert into public.attachments (lesson_id, class_id, created_by, kind, url)
     select tests.uid('lesson1'), tests.uid('class1'), tests.uid('teacher1'), 'link', 'https://example.com/n' || g
     from generate_series(1, 50 - (select count(*)::integer from public.attachments where created_by = tests.uid('teacher1'))) g $$,
  'fifty attachments in a day'
);
select throws_ok(
  $$ insert into public.attachments (lesson_id, class_id, created_by, kind, url) values (tests.uid('lesson1'), tests.uid('class1'), tests.uid('teacher1'), 'link', 'https://example.com/51') $$,
  'PT429', null, 'the 51st in a day is refused'
);
select lives_ok(
  $$ insert into public.attachments (lesson_id, class_id, created_by, kind, url) values (tests.uid('lesson1'), tests.uid('class2'), tests.uid('teacher2'), 'link', 'https://example.com/t2') $$,
  'the limit is per author'
);

-- Bucket -----------------------------------------------------------------------------------------
select results_eq(
  $$ select public, file_size_limit, allowed_mime_types from storage.buckets where id = 'attachments' $$,
  $$ values (false, 20971520::bigint, array['application/pdf', 'image/png', 'image/jpeg']) $$,
  'attachments bucket: private, 20 MB, PDF, PNG and JPEG'
);
insert into storage.objects (bucket_id, name) values ('attachments', tests.uid('lesson1') || '/x/y.pdf');
select tests.authenticate_as(tests.uid('admin'));
select is((select count(*)::integer from storage.objects where bucket_id = 'attachments'), 0, 'not even an admin reads the bucket directly');
select throws_ok(
  $$ insert into storage.objects (bucket_id, name) values ('attachments', tests.uid('lesson1') || '/x/z.pdf') $$,
  '42501', null, 'nobody uploads to the bucket with their own session'
);
select ok(
  exists (select 1 from pg_policies where schemaname = 'storage' and tablename = 'objects'
          and policyname = 'attachments: no direct access' and permissive = 'RESTRICTIVE' and cmd = 'ALL'),
  'a restrictive policy keeps the bucket closed to sessions'
);

select * from finish();
rollback;
