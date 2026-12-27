-- The codes a parent gets by email are made and checked by our own function (docs/adr/0136), because
-- Auth counts no wrong tries per code or per account. The owner's rule: after 3 wrong codes the
-- code is void and the account's email codes are locked for 15 minutes.
--
-- One row per address, known or not, so that an address without an account counts and locks like
-- any other. Both hashes are keyed with a secret that is not in the database.
create table public.email_codes (
  address_hash text primary key check (address_hash ~ '^[0-9a-f]{64}$'),
  code_hash text check (code_hash ~ '^[0-9a-f]{64}$'),
  expires_at timestamptz,
  wrong_tries smallint not null default 0 check (wrong_tries between 0 and 2),
  last_wrong_at timestamptz,
  locked_until timestamptz,
  updated_at timestamptz not null default now()
);
comment on table public.email_codes is
  'The live email code of an address and the lock after 3 wrong ones (docs/adr/0136). Functions only.';

alter table public.email_codes enable row level security;
revoke all on public.email_codes from anon, authenticated;
create policy strong_session on public.email_codes as restrictive for all to authenticated
  using ((select public.strong_session())) with check ((select public.strong_session()));

-- Seconds until the lock of an address ends; 0 when it is not locked.
create function public.email_code_locked_for(p_address text)
returns integer
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce((
    select ceil(extract(epoch from c.locked_until - now()))::integer
    from public.email_codes c
    where c.address_hash = p_address and c.locked_until > now()
  ), 0)
$$;

-- Keeps a new code, which replaces the older one. The count of wrong tries stays: a fresh code is
-- not a fresh start. While the address is locked nothing is kept and the answer is false.
create function public.save_email_code(p_address text, p_code_hash text, p_expires_at timestamptz)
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
    set code_hash = excluded.code_hash, expires_at = excluded.expires_at, updated_at = now()
    where c.locked_until is null or c.locked_until <= now()
  returning true into v_saved;
  return coalesce(v_saved, false);
end;
$$;

-- Checks a code and counts it, in one step under the row's lock, so that tries sent at once are
-- counted one after the other. Answers:
--   ok       the code is right; it is spent and the count starts again
--   wrong    counted
--   locked   the 3rd wrong try (just_locked), or any try while the lock lasts, a right code too
--   expired  no live code: never asked for, used, replaced, too old or voided by a lock. There is
--            nothing to guess, so it does not count
-- The count is forgotten by a right code, by the end of a lock, and after 24 hours without a wrong
-- try.
create function public.try_email_code(p_address text, p_code_hash text)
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
      set code_hash = null, expires_at = null, wrong_tries = 0, last_wrong_at = null,
          locked_until = null, updated_at = now()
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

revoke all on function public.email_code_locked_for(text) from public, anon, authenticated;
revoke all on function public.save_email_code(text, text, timestamptz) from public, anon, authenticated;
revoke all on function public.try_email_code(text, text) from public, anon, authenticated;
grant execute on function public.email_code_locked_for(text) to service_role;
grant execute on function public.save_email_code(text, text, timestamptz) to service_role;
grant execute on function public.try_email_code(text, text) to service_role;
