-- W196: the app is renamed "IG Skoool" (owner's decision, 20 December 2026). The guardian consent
-- names the app, so its words change and it gets a new version (published consent texts are never
-- changed: `consent_texts` keeps 2026-12-16 with the old name). The consent is accepted each time a
-- parent adds a child, so kids already added keep their consent and nobody is asked again; the
-- next child added is accepted on these words. Only the default text is replaced: a text an admin
-- published stays.
update public.app_settings
set value = jsonb_build_object(
  'version', '2026-12-20',
  'text', E'IG Skoool is run by vehiclecoders, Giza, Egypt. To give your child the lessons, quizzes and exams of their school year, we keep only:\n\n- the username, first name and school year you choose (no email, phone number, password, photo or date of birth);\n- their learning records: video progress, quiz and exam answers, grades and completed lessons.\n\nYou, and the teachers of your child''s classes, can see this progress. Nobody else can, apart from our administrators when they run the service.\n\nYour child signs in with a one-time code that you make in your app, on one phone at a time.\n\nThere is no advertising and no tracking, and we never sell data. The privacy policy lists the companies that help us run the service.\n\nYou can see and correct your child''s details at any time, and delete your child''s account and data in the app. Deleting it withdraws this consent.'
)
where key = 'consent.guardian' and value ->> 'version' = '2026-12-16';
