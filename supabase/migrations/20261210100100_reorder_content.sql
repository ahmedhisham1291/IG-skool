-- W23 Atomic reorder. The panel used to write each moved row in its own call, so a failure half
-- way left a list half reordered. reorder_content() stores a whole order in one transaction:
-- every position or none. It runs as the caller (security invoker), so RLS still decides, and
-- it refuses outright anyone who is not an editor or an admin with a strong session.
-- Quiz and exam questions are reordered by save_assessment(), which already writes the whole
-- list in one call (W10).
--
-- p_kind: 'subject' (p_parent null), 'section' (p_parent: the subject) or 'lesson' (p_parent:
-- the section). p_ids: every row of that list, each once, in the new order; positions become
-- 0, 1, 2... A list that changed since it was read (a row added or removed) is refused with
-- PT409, which the Data API answers as 409 Conflict.

create function public.reorder_content(p_kind text, p_ids uuid[], p_parent uuid default null)
returns integer
language plpgsql
volatile
security invoker
set search_path = ''
as $$
declare
  v_current uuid[];
  v_changed integer;
begin
  if not (public.is_editor() and public.strong_session()) then
    raise exception 'editors only' using errcode = '42501';
  end if;
  if p_kind not in ('subject', 'section', 'lesson')
     or (p_kind = 'subject') <> (p_parent is null)
     or coalesce(cardinality(p_ids), 0) not between 1 and 200
     or (select count(distinct x) from unnest(p_ids) x) <> cardinality(p_ids) then
    raise exception 'bad reorder' using errcode = '22023';
  end if;

  -- Lock the list, then compare its members with the order given.
  if p_kind = 'subject' then
    perform 1 from public.subjects for update;
    select coalesce(array_agg(s.id), '{}') into v_current from public.subjects s;
  elsif p_kind = 'section' then
    perform 1 from public.sections s where s.subject_id = p_parent for update;
    select coalesce(array_agg(s.id), '{}') into v_current from public.sections s where s.subject_id = p_parent;
  else
    perform 1 from public.lessons l where l.section_id = p_parent for update;
    select coalesce(array_agg(l.id), '{}') into v_current from public.lessons l where l.section_id = p_parent;
  end if;
  if not (v_current @> p_ids and p_ids @> v_current) then
    raise exception 'the list changed' using errcode = 'PT409';
  end if;

  if p_kind = 'subject' then
    update public.subjects t set position = o.ord - 1
    from unnest(p_ids) with ordinality o (id, ord)
    where t.id = o.id and t.position <> o.ord - 1;
  elsif p_kind = 'section' then
    update public.sections t set position = o.ord - 1
    from unnest(p_ids) with ordinality o (id, ord)
    where t.id = o.id and t.position <> o.ord - 1;
  else
    update public.lessons t set position = o.ord - 1
    from unnest(p_ids) with ordinality o (id, ord)
    where t.id = o.id and t.position <> o.ord - 1;
  end if;
  get diagnostics v_changed = row_count;
  return v_changed;
end;
$$;

revoke all on function public.reorder_content(text, uuid[], uuid) from public, anon;
grant execute on function public.reorder_content(text, uuid[], uuid) to authenticated;
