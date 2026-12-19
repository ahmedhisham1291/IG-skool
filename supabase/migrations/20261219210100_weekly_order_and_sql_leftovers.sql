-- Review 19 Dec night, the leftovers of the review of 16 December (docs/adr/0109).

-- B-15: weekly-report emails a limited number of parents per run. Ordered by id, a Sunday that
-- could not reach everyone left out the same families (the highest ids) every week. Now the family
-- whose latest report is the oldest comes first, a family never reported before all, then the id.
create or replace function public.weekly_report_candidates(p_week date, p_limit integer default 100)
returns table (parent_id uuid)
language sql
stable
security definer
set search_path = ''
as $$
  select p.id
  from public.profiles p
  where p.role = 'parent' and p.deactivated_at is null
    and coalesce((select np.weekly_email from public.notification_prefs np where np.user_id = p.id), true)
    and exists (
      select 1 from public.profiles k
      where k.parent_id = p.id and k.role = 'kid' and k.deactivated_at is null)
    and not exists (
      select 1 from public.weekly_reports w where w.parent_id = p.id and w.week_ending = p_week)
  order by (select max(w.week_ending) from public.weekly_reports w where w.parent_id = p.id) asc nulls first,
    p.id
  limit least(greatest(coalesce(p_limit, 100), 1), 500);
$$;

-- G-13: nothing calls session_is_active(); the functions' guard uses session_strength().
drop function public.session_is_active(uuid, uuid);

-- P-12: a deleted profile (delete-kid, delete-family) sets questions.created_by to null; without
-- an index every such delete scanned the questions table.
create index questions_created_by_idx on public.questions (created_by);
