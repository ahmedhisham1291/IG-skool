-- Review 26 Dec night, B-23: the read policy of attempt_answers called can_see_attempt(), a
-- security definer function, once for every row of the table, whoever asked: one unfiltered read
-- by any signed-up parent kept a database connection busy until the statement limit. It now tests
-- the attempts of the caller's kids, a set computed once per statement (visible_kid_ids(), as the
-- policy of attempts does since 20261220090000). The rows a caller reads do not change:
-- visible_kid_ids() keeps exactly the kids can_see_kid() allows, and an admin is tested first.
-- can_see_attempt() stays: pgTAP 252 compares the policy with it.

alter policy "attempt_answers: kid, parent, teacher, admin read" on public.attempt_answers
  using (
    (select public.is_admin())
    or attempt_id in (
      select a.id from public.attempts a
      where a.kid_id = any ((select public.visible_kid_ids())::uuid[])
    )
  );
