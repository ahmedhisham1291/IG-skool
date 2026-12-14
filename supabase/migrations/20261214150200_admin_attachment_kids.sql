-- Review 14 Dec (E-9): the kid filter of the admins' attachments page. The page built it from
-- `attachments.kid_id` with a limit of 1,000 rows, duplicates included, so past 1,000
-- kid-specific attachments some kids were missing, and it then sent every id in one GET to read
-- the names. This answers each kid who has an attachment of their own once, with the names the
-- filter shows. Admins with a strong session only (require_admin()); it runs with the caller's
-- rights, so row security applies as well.
create function public.admin_attachment_kids()
returns table (kid_id uuid, display_name text, username text)
language plpgsql
stable
set search_path = ''
as $$
begin
  perform public.require_admin();
  return query
    select k.id, k.display_name, k.username
    from (select distinct a.kid_id as id from public.attachments a where a.kid_id is not null) x
    join public.profiles k on k.id = x.id
    order by k.display_name, k.username, k.id;
end;
$$;

revoke all on function public.admin_attachment_kids() from public, anon;
grant execute on function public.admin_attachment_kids() to authenticated;
