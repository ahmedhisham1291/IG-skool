-- Review 14 Dec (E-9): admin_attachment_kids() gives the admins' attachments page the kids who
-- have an attachment of their own, each once and with their names, for the page's kid filter.
-- Admins with a strong session only; everyone else is refused with 42501.
begin;
create extension if not exists pgtap with schema extensions;

select plan(11);

select tests.make_world();

-- The world gives kid3 one attachment of their own; add a second one for kid3 and one for kid1.
insert into public.attachments (lesson_id, kid_id, created_by, kind, url) values
  (tests.uid('lesson1'), tests.uid('kid3'), tests.uid('teacher2'), 'link', 'https://example.com/k3b'),
  (tests.uid('lesson1'), tests.uid('kid1'), tests.uid('teacher1'), 'link', 'https://example.com/k1');

select tests.authenticate_as(tests.uid('admin'));
select results_eq(
  $$ select kid_id from public.admin_attachment_kids() order by kid_id $$,
  $$ values (tests.uid('kid1')), (tests.uid('kid3')) $$,
  'the admin gets every kid with an attachment of their own, each once'
);
select is(
  (select count(*)::integer from public.admin_attachment_kids()),
  (select count(distinct kid_id)::integer from public.attachments where kid_id is not null),
  'one row per kid, however many attachments they have'
);
select results_eq(
  $$ select display_name, username from public.admin_attachment_kids() where kid_id = tests.uid('kid1') $$,
  $$ select display_name, username from public.profiles where id = tests.uid('kid1') $$,
  'each kid comes with their name and username'
);
select is_empty(
  $$ select 1 from public.admin_attachment_kids() where kid_id = tests.uid('kid2') $$,
  'a kid without an attachment of their own is not listed'
);

-- Who cannot read it.
select tests.authenticate_as(tests.uid('editor'));
select throws_ok($$ select * from public.admin_attachment_kids() $$, '42501', null, 'an editor is refused');
select tests.authenticate_as(tests.uid('teacher1'));
select throws_ok($$ select * from public.admin_attachment_kids() $$, '42501', null, 'a teacher is refused');
select tests.authenticate_as(tests.uid('parent1'));
select throws_ok($$ select * from public.admin_attachment_kids() $$, '42501', null, 'a parent is refused');
select tests.authenticate_kid(tests.uid('kid1'));
select throws_ok($$ select * from public.admin_attachment_kids() $$, '42501', null, 'a kid is refused');
select tests.authenticate_as(tests.uid('admin'), 'aal1');
select throws_ok($$ select * from public.admin_attachment_kids() $$, '42501', null, 'an admin with a weak session is refused');
select tests.authenticate_anon();
select throws_ok($$ select * from public.admin_attachment_kids() $$, '42501', null, 'anon is refused');

-- A repeated call answers the same.
select tests.authenticate_as(tests.uid('admin'));
select results_eq(
  $$ select kid_id from public.admin_attachment_kids() $$,
  $$ select kid_id from public.admin_attachment_kids() $$,
  'a repeated call answers the same rows in the same order'
);

select * from finish();
rollback;
