-- IG-Skool is operated by a person, not a company (the owner, 26 December 2026; docs/adr/0126). The
-- guardian consent named a trade name, so the same words with the operator get a new version;
-- `consent_texts` keeps the earlier ones as they were. Kids already added keep their consent. A
-- text an admin published stays.
update public.app_settings
set value = jsonb_build_object(
  'version', '2026-12-26-4',
  'text', regexp_replace(value ->> 'text', '^IG-Skool is run by [^,]+, Giza, Egypt[.]',
    'IG-Skool is operated by Ahmed Hisham, an individual based in Giza, Egypt.')
)
where key = 'consent.guardian' and value ->> 'version' = '2026-12-26-3';
