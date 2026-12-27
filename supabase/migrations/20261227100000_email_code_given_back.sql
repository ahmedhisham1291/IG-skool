-- A right email code is given back when Auth could not make the session (docs/adr/0136, addendum of
-- 27 December 2026; the kids' codes have restore_kid_code()). Until now the code was gone although
-- nobody was signed in, and the parent waited for the limit on sends.
--
-- A right code moves from code_hash to spent_hash, and the row keeps its expiry and its count of
-- wrong tries until the next code is saved. So the way back restores exactly what was there: a code
-- given back brings its wrong tries with it, and nobody gains a try by it.
alter table public.email_codes
  add column spent_hash text check (spent_hash ~ '^[0-9a-f]{64}$'),
  add constraint email_codes_live_or_spent check (code_hash is null or spent_hash is null);
comment on column public.email_codes.spent_hash is
  'The right code last used, until a new one is saved. Only restore_email_code() makes it live again.';

-- As before; the count that a right code clears is cleared here, with the code after it.
create or replace function public.save_email_code(p_address text, p_code_hash text, p_expires_at timestamptz)
returns boolean
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_saved boolean;
begin
  -- A row matters while its code lives, its lock lasts or its count is not forgotten (24 hours).
  delete from public.email_codes c where c.updated_at < now() - interval '2 days';

  insert into public.email_codes as c (address_hash, code_hash, expires_at)
  values (p_address, p_code_hash, p_expires_at)
  on conflict (address_hash) do update
    set code_hash = excluded.code_hash, expires_at = excluded.expires_at, updated_at = now(),
        wrong_tries = case when c.spent_hash is null then c.wrong_tries else 0 end,
        last_wrong_at = case when c.spent_hash is null then c.last_wrong_at end,
        spent_hash = null
    where c.locked_until is null or c.locked_until <= now()
  returning true into v_saved;
  return coalesce(v_saved, false);
end;
$$;

-- As before, but a right code is marked as spent instead of emptied.
create or replace function public.try_email_code(p_address text, p_code_hash text)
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
      set code_hash = null, spent_hash = v_row.code_hash, locked_until = null, updated_at = now()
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

-- For the call that spent the code and got no session for it. False when there is nothing to give
-- back: a newer code was saved (which forgets the spent one), the account is locked, or the code's
-- own 10 minutes are over.
create function public.restore_email_code(p_address text, p_code_hash text)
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
      and c.expires_at > now() and (c.locked_until is null or c.locked_until <= now());
  return found;
end;
$$;
revoke all on function public.restore_email_code(text, text) from public, anon, authenticated;
grant execute on function public.restore_email_code(text, text) to service_role;
