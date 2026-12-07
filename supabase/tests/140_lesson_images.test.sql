-- W23 pictures in lesson notes: the private lesson-images bucket, who may write and read it, and
-- the clean-up of pictures that no notes name or whose lesson is gone.
begin;
create extension if not exists pgtap with schema extensions;

select plan(20);

select tests.make_world();
insert into public.lessons (id, section_id, title, status, notes_md) values
  ('29000000-0000-4000-8000-000000000009'::uuid, tests.uid('section'), 'Lesson with pictures', 'published',
   '![A triangle](lesson-image:91000000-0000-4000-8000-000000000001.png)');

-- The bucket -----------------------------------------------------------------------------------
select is((select public from storage.buckets where id = 'lesson-images'), false, 'the bucket is private');
select is((select file_size_limit from storage.buckets where id = 'lesson-images'), 2097152::bigint, 'pictures are limited to 2 MiB');
select set_eq(
  $$ select unnest(allowed_mime_types) from storage.buckets where id = 'lesson-images' $$,
  array['image/png', 'image/jpeg', 'image/webp'],
  'only PNG, JPEG and WebP pictures are accepted'
);

-- Writers ---------------------------------------------------------------------------------------
select tests.authenticate_as(tests.uid('editor'));
select lives_ok(
  format($$ insert into storage.objects (bucket_id, name) values ('lesson-images', '%s/91000000-0000-4000-8000-000000000001.png') $$, '29000000-0000-4000-8000-000000000009'::uuid),
  'an editor can upload a picture to a lesson'
);
select throws_ok(
  $$ insert into storage.objects (bucket_id, name) values ('lesson-images', '99999999-0000-4000-8000-000000000001/91000000-0000-4000-8000-000000000002.png') $$,
  '42501', null, 'an editor cannot upload to a lesson that does not exist'
);
select throws_ok(
  format($$ insert into storage.objects (bucket_id, name) values ('lesson-images', '%s/../x.svg') $$, '29000000-0000-4000-8000-000000000009'::uuid),
  '42501', null, 'an editor cannot upload under another name or type'
);
select isnt_empty(
  $$ select 1 from storage.objects where bucket_id = 'lesson-images' $$,
  'an editor reads the pictures'
);

select tests.authenticate_as(tests.uid('admin'));
select isnt_empty($$ select 1 from storage.objects where bucket_id = 'lesson-images' $$, 'an admin reads the pictures');

select tests.authenticate_as(tests.uid('editor'), 'aal1');
select throws_ok(
  format($$ insert into storage.objects (bucket_id, name) values ('lesson-images', '%s/91000000-0000-4000-8000-000000000003.png') $$, '29000000-0000-4000-8000-000000000009'::uuid),
  '42501', null, 'a weak session cannot upload'
);
select is_empty($$ select 1 from storage.objects where bucket_id = 'lesson-images' $$, 'a weak session reads no pictures');

-- Readers that may not ----------------------------------------------------------------------------
select tests.authenticate_as(tests.uid('teacher1'));
select throws_ok(
  format($$ insert into storage.objects (bucket_id, name) values ('lesson-images', '%s/91000000-0000-4000-8000-000000000004.png') $$, '29000000-0000-4000-8000-000000000009'::uuid),
  '42501', null, 'a teacher cannot upload'
);
select is_empty($$ select 1 from storage.objects where bucket_id = 'lesson-images' $$, 'a teacher reads no pictures');
select tests.authenticate_as(tests.uid('parent1'));
select is_empty($$ select 1 from storage.objects where bucket_id = 'lesson-images' $$, 'a parent reads no pictures');
select tests.authenticate_kid(tests.uid('kid1'));
select is_empty($$ select 1 from storage.objects where bucket_id = 'lesson-images' $$, 'a kid reads no pictures (image-url signs links)');
select throws_ok(
  format($$ insert into storage.objects (bucket_id, name) values ('lesson-images', '%s/91000000-0000-4000-8000-000000000005.png') $$, '29000000-0000-4000-8000-000000000009'::uuid),
  '42501', null, 'a kid cannot upload'
);
select tests.authenticate_anon();
select is_empty($$ select 1 from storage.objects where bucket_id = 'lesson-images' $$, 'anonymous callers read no pictures');

-- Clean-up --------------------------------------------------------------------------------------
select tests.clear_authentication();
insert into storage.objects (bucket_id, name, created_at) values
  ('lesson-images', tests.uid('lesson1') || '/92000000-0000-4000-8000-000000000001.png', now() - interval '2 days');
update storage.objects set created_at = now() - interval '2 days'
  where bucket_id = 'lesson-images' and name like '29000000-0000-4000-8000-000000000009'::uuid || '/%';

select set_eq(
  $$ select path from public.storage_cleanup_batch(100) where bucket = 'lesson-images' $$,
  array[tests.uid('lesson1') || '/92000000-0000-4000-8000-000000000001.png'],
  'an old picture that no notes name is listed; a picture the notes name stays'
);
update public.lessons set notes_md = 'No pictures now.' where id = '29000000-0000-4000-8000-000000000009'::uuid;
select ok(
  exists (select 1 from public.storage_cleanup_batch(100) where path = '29000000-0000-4000-8000-000000000009'::uuid || '/91000000-0000-4000-8000-000000000001.png'),
  'a picture taken out of the notes is listed once it is old'
);
update public.lessons set notes_md = '![A triangle](lesson-image:91000000-0000-4000-8000-000000000001.png)' where id = '29000000-0000-4000-8000-000000000009'::uuid;
update storage.objects set created_at = now() where bucket_id = 'lesson-images' and name like '29000000-0000-4000-8000-000000000009'::uuid || '/%';
delete from public.lessons where id = '29000000-0000-4000-8000-000000000009'::uuid;
select is(
  (select bucket || ':' || path from public.storage_deletions where bucket = 'lesson-images'),
  'lesson-images:' || '29000000-0000-4000-8000-000000000009'::uuid || '/91000000-0000-4000-8000-000000000001.png',
  'a deleted lesson queues its pictures at once'
);
select ok(
  exists (select 1 from public.storage_cleanup_batch(100) where path = '29000000-0000-4000-8000-000000000009'::uuid || '/91000000-0000-4000-8000-000000000001.png'),
  'and they are listed for storage-cleanup'
);

select * from finish();
rollback;
