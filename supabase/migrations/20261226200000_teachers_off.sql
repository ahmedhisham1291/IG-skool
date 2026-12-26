-- Only parents, kids and admins use the product (owner's decision, 26 December 2026;
-- docs/adr/0124): teachers and classes are switched off, not removed. Tables, the role, the
-- policies and the helpers stay. A value an admin already set is kept.
insert into public.app_settings (key, value, is_public)
values ('feature.teachers', 'false'::jsonb, true)
on conflict (key) do nothing;

-- While it is off, an admin's session cannot make a class or fill one. Removing stays possible.
create policy "classes: insert while teachers are on" on public.classes
  as restrictive for insert to authenticated
  with check (coalesce(
    (select s.value = 'true'::jsonb from public.app_settings s where s.key = 'feature.teachers'), false));
create policy "class_members: insert while teachers are on" on public.class_members
  as restrictive for insert to authenticated
  with check (coalesce(
    (select s.value = 'true'::jsonb from public.app_settings s where s.key = 'feature.teachers'), false));
