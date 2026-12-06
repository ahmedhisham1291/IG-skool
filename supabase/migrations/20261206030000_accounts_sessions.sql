-- W03 accounts: the channel of a device code, and signing a user's sessions out.

-- A device code is either shown in the parent's app (channel 'app', only its hash is stored)
-- or sent to the parent's WhatsApp by Twilio Verify (channel 'whatsapp', Twilio holds the code).
alter table public.device_codes
  add column channel text not null default 'app' check (channel in ('app', 'whatsapp')),
  alter column code_hash drop not null,
  add constraint device_codes_hash_by_channel check ((channel = 'app') = (code_hash is not null));
comment on column public.device_codes.channel is 'app: code shown by device-code, hash stored. whatsapp: sent and checked by Twilio Verify.';

-- Signs a user out of every session except p_keep: deletes the auth sessions, which also removes
-- their refresh tokens. Access tokens already issued live until they expire, but
-- strong_session() refuses a kid session that is not in kid_sessions at once.
create function public.revoke_sessions(p_user uuid, p_keep uuid default null)
returns integer
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  removed integer;
begin
  delete from auth.sessions s
  where s.user_id = p_user and (p_keep is null or s.id <> p_keep);
  get diagnostics removed = row_count;
  return removed;
end;
$$;

revoke all on function public.revoke_sessions(uuid, uuid) from public, anon, authenticated;
grant execute on function public.revoke_sessions(uuid, uuid) to service_role;
