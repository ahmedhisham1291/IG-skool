-- W38: what a parent accepted is provable (F-18), a kid cannot rename themselves, and the kid
-- limit of a family holds when create-kid is called twice at once (ADR "Consent texts").

-- Consent texts ---------------------------------------------------------------------------------

-- Every guardian consent text ever published, with its words. A version always resolves to the
-- words parents saw: a row is written when `consent.guardian` is saved and is never changed or
-- removed, and a version cannot come back with other words.
create table public.consent_texts (
  version text primary key check (char_length(version) between 1 and 40),
  text text not null check (char_length(text) between 1 and 20000),
  -- SHA-256 of the UTF-8 words, hex. Null only for versions accepted before W38 whose words
  -- were not kept.
  text_sha256 text check (text_sha256 ~ '^[0-9a-f]{64}$'),
  published_at timestamptz not null default now()
);
comment on table public.consent_texts is
  'Every published guardian consent text. Append-only: written by a trigger on app_settings.';

alter table public.consent_texts enable row level security;
revoke all on public.consent_texts from anon, authenticated;
grant select on public.consent_texts to authenticated;
create policy "consent_texts: admin read" on public.consent_texts for select to authenticated
  using ((select public.is_admin()));
create policy strong_session on public.consent_texts as restrictive for all to authenticated
  using ((select public.strong_session())) with check ((select public.strong_session()));

create function public.consent_sha256(p_text text)
returns text
language sql
immutable
set search_path = ''
as $$
  select encode(sha256(convert_to(p_text, 'UTF8')), 'hex')
$$;

create function public.refuse_consent_text_change()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  raise exception 'published consent texts are never changed or removed' using errcode = '42501';
end;
$$;
create trigger consent_texts_append_only before update or delete on public.consent_texts
  for each row execute function public.refuse_consent_text_change();

-- Saving `consent.guardian` publishes its version. The same version with other words is refused,
-- also when an admin goes back to a version used before.
create function public.record_consent_text()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_version text := btrim(new.value ->> 'version');
  v_text text := btrim(new.value ->> 'text');
  v_known text;
begin
  select c.text into v_known from public.consent_texts c where c.version = v_version;
  if not found then
    insert into public.consent_texts (version, text, text_sha256)
    values (v_version, v_text, public.consent_sha256(v_text));
  elsif v_known is distinct from v_text then
    raise exception 'consent version % was published with other words', v_version
      using errcode = '23505';
  end if;
  return null;
end;
$$;
create trigger app_settings_consent_text after insert or update on public.app_settings
  for each row when (new.key = 'consent.guardian') execute function public.record_consent_text();

-- The versions that exist today: the current setting, the first seeded text, and the words the
-- phone app showed with its own versions before W38 (`2026-12-v1`, and `2026-12-v2` of W34).
insert into public.consent_texts (version, text, text_sha256)
select btrim(s.value ->> 'version'), btrim(s.value ->> 'text'), public.consent_sha256(btrim(s.value ->> 'text'))
from public.app_settings s
where s.key = 'consent.guardian'
on conflict (version) do nothing;

insert into public.consent_texts (version, text, text_sha256)
select v.version, v.text, public.consent_sha256(v.text)
from (values
  ('2026-12-08', 'I am the parent or legal guardian of this child. I agree that IG Skool may keep a username, a first name and the learning progress of my child, only to provide the lessons, quizzes and exams, and to show my child''s progress to me and to their teachers. I can delete my child''s account and data at any time in the app.'),
  ('2026-12-v1', E'We keep your child’s first name and a username you choose. No email, phone number, photo or birthday.\n\nWe keep their lesson progress, answers and grades so you, and teachers of their classes, can follow them.\n\nYour child has no password. They sign in with a one-time code that you show in your app, and one device at a time.\n\nThere is no advertising and no tracking. You can remove your child, or the whole family, at any time.\n\nI am this child’s parent or legal guardian, and I agree to the above.'),
  ('2026-12-v2', E'We keep your child’s first name, a username you choose and their school year. No email, phone number, photo or birthday.\n\nWe keep their lesson progress, answers and grades so you, and teachers of their classes, can follow them.\n\nYour child has no password. They sign in with a one-time code that you show in your app, and one device at a time.\n\nThere is no advertising and no tracking. You can remove your child, or the whole family, at any time.\n\nI am this child’s parent or legal guardian, and I agree to the above.')
) as v (version, text)
on conflict (version) do nothing;

-- Any other version already stored: its words were not kept, and the row says so.
insert into public.consent_texts (version, text, text_sha256)
select distinct c.text_version, 'Words not kept: accepted before consent texts were recorded (W38).', null::text
from public.consents c
where not exists (select 1 from public.consent_texts t where t.version = c.text_version)
on conflict (version) do nothing;

-- Consents ---------------------------------------------------------------------------------------

-- Each acceptance names a published version and keeps the hash of its words.
alter table public.consents add column text_sha256 text;
update public.consents c set text_sha256 = t.text_sha256
from public.consent_texts t where t.version = c.text_version;
alter table public.consents
  add constraint consents_text_version_fkey foreign key (text_version)
  references public.consent_texts (version);

create function public.set_consent_hash()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  select t.text_sha256 into new.text_sha256 from public.consent_texts t
  where t.version = new.text_version;
  if not found then
    raise exception 'unknown consent version' using errcode = '23503';
  end if;
  return new;
end;
$$;
create trigger consents_hash before insert or update on public.consents
  for each row execute function public.set_consent_hash();

-- Only create-kid records an acceptance, with the version it read on the server.
drop policy "consents: parent accepts" on public.consents;
revoke insert on public.consents from authenticated;

revoke execute on function
  public.consent_sha256(text),
  public.refuse_consent_text_change(),
  public.record_consent_text(),
  public.set_consent_hash()
from public, anon, authenticated;

-- Profiles ---------------------------------------------------------------------------------------

-- Adults change their own display name; a kid's first name belongs to the parent (update-kid).
-- display_name is the only column clients may update, so a kid changes nothing on their row.
drop policy "profiles: own display name" on public.profiles;
create policy "profiles: own display name, adults" on public.profiles for update to authenticated
  using (id = (select auth.uid()) and role <> 'kid')
  with check (id = (select auth.uid()) and role <> 'kid');

-- The kid limit of a family, under concurrent inserts: the parent's row is locked first, so a
-- second create-kid waits and then counts the first one's kid.
create function public.check_family_kid_limit()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  -- MAX_KIDS_PER_FAMILY in packages/shared; create-kid's tests check that both agree.
  v_max constant integer := 8;
begin
  if new.role <> 'kid' or new.parent_id is null then
    return new;
  end if;
  if tg_op = 'UPDATE' and new.parent_id is not distinct from old.parent_id
     and new.role = old.role then
    return new;
  end if;
  perform 1 from public.profiles p where p.id = new.parent_id for update;
  if (select count(*) from public.profiles k
      where k.parent_id = new.parent_id and k.role = 'kid' and k.id <> new.id) >= v_max then
    raise exception 'a family can have at most % kids', v_max using errcode = '23514';
  end if;
  return new;
end;
$$;
revoke execute on function public.check_family_kid_limit() from public, anon, authenticated;
create trigger profiles_family_kid_limit before insert or update of parent_id, role
  on public.profiles for each row execute function public.check_family_kid_limit();
