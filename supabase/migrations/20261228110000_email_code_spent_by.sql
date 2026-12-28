-- A right email code whose answer was lost is given back too (docs/adr/0136, addendum of 28 December
-- 2026; review 14-A3). The function that asked cannot know whether its try was the one that used the
-- code or a repeat of a code that has opened a session. So each try brings an id, the row keeps the
-- id of the try that used the code, and only that try gives it back.
--
-- p_try may be missing: the functions deployed before this migration call without it for a moment.
alter table public.email_codes add column spent_by uuid;
comment on column public.email_codes.spent_by is
  'The try that used spent_hash: only that one may give the code back.';

drop function public.try_email_code(text, text);
drop function public.restore_email_code(text, text);

-- As before; a right code also keeps the id of the try.
create function public.try_email_code(p_address text, p_code_hash text, p_try uuid default null)
returns table (result text, just_locked boolean, locked_for_s integer)
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_row public.email_codes%rowtype;
  v_wrong integer;
begin
  select * into v_row from public.email_codes c where c.address_hash = p_address for update;
  if not found then
    return query select 'expired', false, 0;
    return;
  end if;
  if v_row.locked_until > now() then
    return query select 'locked', false,
      ceil(extract(epoch from v_row.locked_until - now()))::integer;
    return;
  end if;
  if v_row.code_hash is null or v_row.expires_at <= now() then
    return query select 'expired', false, 0;
    return;
  end if;
  if v_row.code_hash = p_code_hash then
    update public.email_codes c
      set code_hash = null, spent_hash = v_row.code_hash, spent_by = p_try, locked_until = null,
          updated_at = now()
      where c.address_hash = p_address;
    return query select 'ok', false, 0;
    return;
  end if;
  v_wrong := 1 + case
    when v_row.last_wrong_at > now() - interval '24 hours' then v_row.wrong_tries else 0 end;
  if v_wrong >= 3 then
    update public.email_codes c
      set code_hash = null, expires_at = null, wrong_tries = 0, last_wrong_at = null,
          locked_until = now() + interval '15 minutes', updated_at = now()
      where c.address_hash = p_address;
    return query select 'locked', true, 900;
    return;
  end if;
  update public.email_codes c
    set wrong_tries = v_wrong, last_wrong_at = now(), updated_at = now()
    where c.address_hash = p_address;
  return query select 'wrong', false, 0;
end;
$$;

-- As before, but only for the try that used the code.
create function public.restore_email_code(p_address text, p_code_hash text, p_try uuid default null)
returns boolean
language plpgsql
volatile
security definer
set search_path = ''
as $$
begin
  update public.email_codes c
    set code_hash = c.spent_hash, spent_hash = null, updated_at = now()
    where c.address_hash = p_address and c.spent_hash = p_code_hash
      and c.spent_by is not distinct from p_try
      and c.expires_at > now() and (c.locked_until is null or c.locked_until <= now());
  return found;
end;
$$;

revoke all on function public.try_email_code(text, text, uuid) from public, anon, authenticated;
revoke all on function public.restore_email_code(text, text, uuid) from public, anon, authenticated;
grant execute on function public.try_email_code(text, text, uuid) to service_role;
grant execute on function public.restore_email_code(text, text, uuid) to service_role;
