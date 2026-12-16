-- W173 (docs/adr/0104): the launch guardian consent, written on the safe side. A new version, so
-- `consent_texts` keeps the old words and parents who accepted 2026-12-13 are asked again (the app
-- compares versions). Only the default text is replaced: a text an admin published stays.
update public.app_settings
set value = jsonb_build_object(
  'version', '2026-12-16',
  'text', E'IG Skool is run by vehiclecoders, Giza, Egypt. To give your child the lessons, quizzes and exams of their school year, we keep only:\n\n- the username, first name and school year you choose (no email, phone number, password, photo or date of birth);\n- their learning records: video progress, quiz and exam answers, grades and completed lessons.\n\nYou, and the teachers of your child''s classes, can see this progress. Nobody else can, apart from our administrators when they run the service.\n\nYour child signs in with a one-time code that you make in your app, on one phone at a time.\n\nThere is no advertising and no tracking, and we never sell data. The privacy policy lists the companies that help us run the service.\n\nYou can see and correct your child''s details at any time, and delete your child''s account and data in the app. Deleting it withdraws this consent.'
)
where key = 'consent.guardian' and value ->> 'version' = '2026-12-13';
