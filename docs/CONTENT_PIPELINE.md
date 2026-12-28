# Content pipeline: from a lesson folder to a published lesson

A lesson lives in the repository as a folder `content/year-<n>/<unit>/<lesson>/` with `pack.json`
(notes, questions, quiz; a lesson exam only in an older pack), `diagrams/`, `lab.html` and `video/` (`script.md`, `scenes.js`) or `video-rich/` (docs/adr/0116).
The **Publish lessons** workflow puts it on the test project with no hand step (W48,
docs/adr/0052-publishing-lessons-from-the-repository.md).

The rules a lesson video must follow, and the check behind each, are in docs/LESSON_PACK.md,
"Rules for lesson videos".

Writing lessons? Start with docs/CONTENT_AGENT_BRIEF.md: every rule for content authors in one file.
The owner's rules on words the narrator can say and on pictures in questions are in CLAUDE.md, "Product rules".

## What happens when a lesson is merged

A push to `main` that changes `content/**`, `tooling/lesson-video/**`, `tooling/rich-video/**` or the publishing tool starts
"Publish lessons" (`.github/workflows/publish-lessons.yml`). It runs on `main` only.

1. **Open.** `scripts/content/publish-run.sh open` first checks that the test server already runs
   the server code of this commit (docs/adr/0075): server code reaches it through "Deploy test
   server", and while a run of it is queued or in progress (a merge that changed lessons and
   server code) this run waits for it, up to 15 minutes. Only when the server is still behind and
   runs nothing newer than this commit (an empty project, a failed server deploy) does it apply
   the migrations and deploy `content-publish`, `mux-upload-url` and `mux-webhook` itself;
   otherwise it deploys nothing, leaves a notice (a warning when GitHub could not be read) and
   goes on. Then it makes a random key for this run and stores only its SHA-256 in
   `content_publish_tokens` (valid 180 minutes; a run may take 175). Only this step sees `SUPABASE_ACCESS_TOKEN`.
2. **Check.** The repository's own checks run first (`tooling/labs/labs.mjs --check`,
   `tooling/diagrams/diagrams.mjs --check`; more can be listed in
   `tooling/content-publish/config.json`), then every pack is read by the same schema as the panel.
3. **State.** The tool asks the project what it holds of each folder (`content_sources`: the lesson,
   the hash of the last imported pack, video and captions). Anything unchanged is skipped.
4. **Pack.** A new folder is imported exactly like the panel's Lesson packs page (a draft lesson
   with its questions, quiz and exam, and its pictures). The subject is the year's
   ("Mathematics", slug `mathematics-year-8` for Year 8), the section is the unit folder: its
   title is the main book's own title in the year's `books.json` ("Expressions, formulae and
   equations", docs/adr/0117), else the folder name (`01-integers` becomes "Integers"), and its
   position is the folder number, the lesson's place follows the folder order, and
   `lab_slug` is `y<year>-<lesson folder>` when the folder has `lab.html`. A unit listed in the
   year's `courses.json` goes into that extra course instead (see "Several courses in one year"). A changed pack updates
   the **same** lesson (see "Kids' attempts" below). The lesson and its `content_sources` row are
   made in one transaction (`import_content_lesson`), and the pack's hash is saved last, so a run
   that stops anywhere in an import leaves a draft that the next run finishes by itself.
5. **Narration.** By default the voice comes from the lesson's handed-over recording (see
   "Narration" below; the run logs `voice=recording_...`). Only when the `voice_api` input is
   ticked, with `ELEVENLABS_API_KEY`, is each scene's narration from `video/script.md` spoken
   through the API by the voice "Sattar" (`config.json`: voice id, model, settings), one take per
   scene with the timing of every character; a scene whose text and voice settings did not change
   comes from the cache and costs nothing. Either way the result is brought to -16 LUFS. A lesson
   with no recording is rendered without a voice (captions on) and the run says so.
6. **Video.** `tooling/lesson-video` renders 1920 × 1080 with the real timings: each scene where
   its narration is, each caption while its line is spoken, and each step of `scenes.js` when the
   voice says the line it was drawn with (docs/adr/0061). Before a frame is drawn, the layout of
   every step is checked (docs/LESSON_PACK.md, "Rules for lesson videos"). The tool then checks the file and prints
   the numbers: 1080p, audio length against video length (within 0.5 s), captions saying every
   narrated word inside the video, loudness (within 1.5 LU of -16 LUFS, true peak at most
   -0.5 dBTP), and with a voice the sync measured on the file: `caption_sync_s` (how far a
   sentence's caption starts from the voice starting it) and `step_sync_s` (how far a step is from
   its line), each at most 0.3 s. A video that fails is not uploaded.
7. **Upload.** The function asks Mux for a direct upload (signed playback, the lesson in the
   passthrough), the runner sends the file, and `mux-webhook` marks the video ready. A lesson that
   already had a video keeps playing it until the new one is ready; then the old asset is removed.
8. **Captions.** The captions are drawn in the video's frame, so a pipeline video has no English
   text track (it would show the words twice; docs/adr/0052, addendum W49). When Mux has the
   video ready, the run removes an English track left on it and settles any other track with Mux:
   its real state is recorded, a track Mux lost or is stuck on is given again, and after 3 tries
   it is recorded as errored with a reason. The run log says `tracks=...`.
9. **Publish.** A lesson whose pack carries `withdrawn` skips steps 4 to 9: it is only withdrawn
   (see "Withdraw a lesson"). Any other lesson is published (with its quiz, exam, section and subject, in one
   transaction: all of it or nothing) only when its pack and video are in place. A lesson already
   published stays published while it is updated. A lesson that staff set back to draft stays
   hidden while its pack and video are the ones last published (the run log says
   `lesson=kept_hidden` and the summary says why); a changed pack or video publishes it again
   (docs/adr/0057). This holds also for a lesson published by hand and hidden before any run saw
   it live: hiding a lesson records its content as the published one (docs/adr/0074). A section
   or subject is published with its first lesson only when it has never been published: one that
   staff hid stays hidden, a new lesson is published inside it (`unit=kept_hidden`, and the
   summary says so) and shows when staff publish the unit again.
10. **Close.** The run key is deleted, whatever happened.

The run summary (Actions, the run, Summary) has one line per lesson and says whether a voice was
used. A failed lesson does not stop the others; the run then ends red.

## Recap items (docs/adr/0112)

A pack with `"kind": "recap"` is a recap item: an older video over several one-topic lessons. It has
no quiz and no exam (the content check refuses them; a pack that drops them unpublishes the old
ones, never deletes them) and names its lessons in `lesson.covers`. A run sends recap items after
the lessons, and a recap's hash includes which of its lessons are on the project, so a lesson
published later sends its recap again and `set_recap_covers()` adds it. A one-topic lesson needs a
quiz of at least 3 questions (`LESSON_MIN_QUIZ`); notes may be a short revision card or empty.
Common mistakes come from the pack only for now; an editor for them in the web panel comes after
the first four rich lessons.

The map was applied on 20 December 2026 by `tooling/lesson-map/apply.mjs` (W197): one folder per
one-topic lesson with at least 3 quiz questions (`<section>-0<letter>-<title>`, in the Learner 8
unit folders, or in `1NN-<chapter>` folders for Learner 9, which `books.json` names with `folder`
so that their `unit-test.json` is that chapter's exam), the 36 old folders as recap items, and a
chapter exam where the pool allowed. A question no new lesson took stays in its old pack.

## Several courses in one year

A year folder is one course (the year's main subject in `tooling/content-publish/config.json`)
unless it has `content/year-<n>/courses.json`, which names **extra** courses and the unit folders
that belong to each (docs/adr/0066). Year 9, for example: its own units go into "Mathematics"
(`mathematics-year-9`) as usual, and the bridging units are listed under a second course:

```
content/year-9/
  courses.json                      extra courses and their unit folders
  01-number/1-1-.../pack.json       main course (not listed)
  20-bridging-number/b1-1-.../      listed under "bridging-to-year-10"
```

The format is in docs/LESSON_PACK.md, "Several courses in one year". The keys stay
`year-<n>/<unit>/<lesson>`, so adding the file never moves, re-creates or re-imports a lesson
already published. Each run (and a dry run) logs one line per course, for example
`publish.course year=9 subject=bridging-to-year-10 title="Bridging to Year 10" extra lessons=3`.
A wrong file (a unit that is not there, a unit in two courses, the main course's slug) stops the
run before anything is sent. Once published, a unit stays in its course.

## End-of-unit tests

A unit folder may hold `unit-test.json` (format in docs/LESSON_PACK.md, "Unit tests";
docs/adr/0067). After the unit's lessons, each run checks it (schema, each lesson question against
the unit's packs, the key check of its own questions with `unit-test-checks.json`) and sends it
when its hash changed. It becomes one exam of the unit's section, updated in place on later runs
(attempts are never touched). With `--publish` it is published once every lesson of the unit is
published. A test that staff hid stays hidden while its file is the one last live
(`test=kept_hidden`); a changed file publishes it again (docs/adr/0074). The run log has one line
per test, such as
`publish.lesson year-8/01-integers/unit-test test=imported test=published` or
`test=draft(lessons_waiting_2)`; a dry run says `test=would_import`. A test that fails its check
is reported and nothing is sent for it; the unit's lessons are not affected.

## Narration

The narration is recorded outside the run, one recording per lesson, and handed over; the run
never synthesises speech unless the `voice_api` input is ticked (it then spends ElevenLabs
credits through `ELEVENLABS_API_KEY`).

1. Print the text to record: `pnpm content:narration --v4 content/year-8/01-integers/1-4-indices`.
   One paragraph per scene with a `[long pause]` line between scenes (eleven_v4 takes no break
   tags; without `--v4` the text has `<break time="2.0s" />` for models that take them). The last
   line on the screen gives the characters and the `narration_hash`: the SHA-256 of that exact
   text. Record it as printed, in one take.
2. Hand the recording over by SQL on the project (service role or the database owner):

   ```sql
   insert into public.content_narration_sources (lesson_key, url, narration_hash, edits)
   values ('year-8/01-integers/1-4-indices', '<the https address on elevenlabsusercontent.com>',
           '<narration_hash>', '[]');
   ```

   `edits` lists silences to put into the recording before its scenes are found, such as
   `[{"insert_silence_at_s": 163.533, "duration_s": 1.0}]` when the model made one scene break too
   short.
3. Start "Publish lessons". The run fetches the address (https on elevenlabsusercontent.com only,
   MP3, at most 30 MB), applies the edits, keeps the result in the private `narration` bucket
   under the lesson and the hash, and deletes the row: later runs never need the address again.
   It finds each scene by the pauses (the 7 longest in an 8-scene lesson, each clearly longer than
   any pause inside a scene) and checks that every scene is spoken at about the same speed, which
   catches a break found in the wrong place. Inside each scene it finds every caption line by the
   short pauses after its sentences. Then it renders with those timings and replaces the
   placeholder video.

To change a kept recording without a new one (for example a silence edit after
`captions_off_voice` or a short scene break), hand the same address over again with the same hash and
the new `edits`: a handed-over row replaces the kept recording (W89).

When a script's narration changes, its hash changes: the run says
`narration=out_of_date(record_again)` and keeps the lesson's voiced video until the new recording
is handed over. A lesson with no recording yet gets a video without a voice, with captions.

`node tooling/content-publish/render-provided.mjs <lesson-dir> <recording.mp3>` does the same render
on a computer, with nothing uploaded.

## Rich videos (docs/adr/0116)

A lesson folder may hold `video-rich/` instead of `video/`: a page in the rich 2D look
(`index.html`, `lib/`, `scenes/`), `captions.vtt` and `script.md` for reading, and `voice.json`,
the slice list of the lesson's one voice take. `tooling/rich-video` renders it: the track from
the take with ffmpeg (each slice copied untouched, the approved gain and encoding), the picture
from the page in Chrome for Testing (the version in `tooling/rich-video/chromium.json`, its sha256 in
`chromium-sha256.json`: a new version needs both, and the publish log prints the value), with the
shared cast (`tooling/rich-video/cast`, classic or natural motion as the page chooses). Before
the upload it checks 1080p, the lengths of picture, voice and audio (within one frame) and six
frames against the page. The run log says `voice=take_handed_over` or `voice=take_kept` and
`quality={...frame_psnr_db...}`.

- **The take** is handed over like a recording (above), with `narration_hash` = the sha256 of the
  lesson's `video-rich/voice.json` (`sha256sum video-rich/voice.json`) and `edits` = `[]` (edits
  are refused). The run refuses a take whose sha256, or decoded samples, differ from
  `voice.json`. It keeps every handed-over take before the first render, so the address only has
  to last until the run reaches the video step: start "Publish lessons" for that lesson (Lesson
  folders) right after the row is written.
- **No take, no video**: a rich lesson without its take renders and uploads nothing
  (`video=waiting_for_voice`) and waits as a draft; when `voice.json` changes, the live video
  stays until the new take arrives (`video=kept(voice_missing)`).
- Only a lesson whose `video-rich/` files or voice changed is rendered and uploaded again (or
  every rich lesson, when `tooling/rich-video` changes). Classic videos are not affected.
- On a computer: `node tooling/rich-video/render.mjs <lesson-dir> --take <take.mp3> --out
  <video.mp4>` (or `--stills 12.5,40 --out <folder>`), nothing uploaded.

## Lessons the pipeline did not make

The pipeline only changes lessons it made (`content_sources`). When a section already holds a lesson
with the same title that was made by hand (in the panel or by SQL), it does not take it over, change
it or make a copy beside it: the run reports a conflict for that folder. To remove a hand-made
duplicate: the panel, Content, the subject and section, the lesson in draft, Delete (only when no
kid has attempts on it; a draft lesson has none). Then run "Publish lessons" again.

## Secrets and settings

| Name | Where | What it is for |
| --- | --- | --- |
| `SUPABASE_ACCESS_TOKEN` | GitHub repository secret (exists) | Opening and closing a run: the run key, and the fallback migrations and function deploy. |
| `ELEVENLABS_API_KEY` | GitHub repository secret | The narration. Missing: videos without a voice. |
| `MUX_TOKEN_ID`, `MUX_TOKEN_SECRET`, `MUX_SIGNING_KEY_ID`, `MUX_SIGNING_PRIVATE_KEY`, `MUX_WEBHOOK_SECRET` | Supabase project, Edge Functions, Secrets (not GitHub) | Upload, webhook and playback. Missing: no video step; lessons wait as drafts. |
| `PUBLISH_WITHOUT_VIDEO` | GitHub repository **variable** (optional) | `true` publishes lessons while Mux is not set up. Default: they wait. |
| `SUPABASE_TEST_PROJECT_REF` | GitHub repository variable (optional) | The project, when it is not named `ig-skool-test`. |

The Mux keys never go to GitHub: the server already holds them, and the runner only gets a
one-time upload address for each video.

### Where the owner creates them

- **Mux**: follow docs/SETUP.md, "Video with Mux", steps 1 to 6 (account, one environment for the
  test project, an access token with Mux Video read and write, a video signing key, the webhook to
  `https://<project ref>.supabase.co/functions/v1/mux-webhook` and its secret, then the five
  secrets in the Supabase dashboard: the project, Edge Functions, Secrets).
- **ElevenLabs**: elevenlabs.io, sign in, Developers (or your profile), API Keys, Create API key.
  Limit it to Text to Speech and Voices (read), and give it a monthly credit limit. In Voices,
  Voice library, find "Sattar - Warm Egyptian explainer" and add it to My voices. Then GitHub, the
  repository, Settings, Secrets and variables, Actions, New repository secret,
  `ELEVENLABS_API_KEY`. Which ElevenLabs plan allows commercial use of the audio is for the owner
  to check in ElevenLabs' terms; the free plan's 10 000 characters a month do not cover one unit.

## What it costs

Narration is charged by characters of text sent: **characters = the narration of every scene that
changed**. Prices read on 14 Dec 2026 on elevenlabs.io/pricing/api: Multilingual v2 at $0.08 per
1 000 characters (Flash/Turbo $0.04); plans include 75 000 (Starter, $6 a month) or 275 000
(Creator, $22) characters of these models a month.

| Lesson | Scenes | Characters | Planned length |
| --- | --- | --- | --- |
| 1.1 Factors, multiples and primes | 8 | 3 730 | 4 min 45 s |
| 1.2 Multiplying and dividing integers | 8 | 3 509 | 4 min 10 s |
| 1.3 Square and cube roots | 8 | 3 793 | 4 min 58 s |
| 1.4 Indices | 8 | 3 623 | 4 min 54 s |
| All four | 32 | 14 655 | about 19 min |

So about $0.30 a lesson and $1.20 for the four at the list price; changing one scene costs only that
scene. Mux (mux.com/pricing, read 14 Dec 2026): encoding at basic quality is free, storage
$0.003 per minute per month (19 minutes: about $0.06 a month), and the first 100 000 minutes
watched each month are free, then $0.001 a minute. Rendering runs on the GitHub runner (about half
a minute per minute of video, so about 10 minutes for the four) and costs nothing on a public
repository.

## Production

"Publish lessons" only ever writes to the test project. The production project gets lessons from
**"Publish lessons to production"** (`.github/workflows/publish-lessons-production.yml`,
docs/adr/0060): started by "Production follows test" once test has the lessons from a green run and
CI passed (docs/adr/0121), or by hand from `main` with `production` typed in its `confirm` box, in the
GitHub environment `production` (its own token, `SUPABASE_PRODUCTION_ACCESS_TOKEN`). Both
workflows run the same steps (`.github/actions/publish-lessons`) and share the narration and render
cache. Differences:

- Before opening the run it copies the kept recordings production does not hold yet from the test
  project's `narration` bucket (`scripts/content/copy-narration.sh`; the test project is only
  read, with the repository secret `SUPABASE_ACCESS_TOKEN`). A recording is kept per project under
  `<lesson folder>/<narration_hash>.mp3`, so the copy makes the production run find the same
  recording for the same text: the four Year 8 lessons get their voice without a new recording and
  without any ElevenLabs credit, and the render cache usually skips the render too. A script whose
  text changed after its recording needs a new recording handed over on production (or on test,
  then copied). Untick `copy_narration` to skip the copy.
- It never publishes without a ready video (`PUBLISH_WITHOUT_VIDEO` is ignored), and it opens only
  a project that the "Production environment" workflow has marked as production.
- It deploys no server code. It refuses, before changing anything, when the production server does
  not yet run the server code of the commit being published (the newest successful "Production
  environment" run lacks a server change of that commit): run **"Production environment"**
  (branch `main`, confirm `production`), wait until it is green, then run this workflow again.
  When GitHub could not be read it refuses too, and says so: start the run again.
- It starts by itself only while the repository variable `PRODUCTION_PANEL_URL` is set, always for
  every lesson and never with the voice API; otherwise run it after lessons change.

The production Mux keys go into the GitHub environment `production` and reach the project through
the "Production environment" workflow (docs/PRODUCTION_ENVIRONMENT.md); use a separate Mux
environment for production.

## Kids' attempts when a lesson is published again

A changed pack updates the same lesson, the same questions (matched by their `ref` in the pack)
and the same quiz and exam (`sync_lesson_pack`). Attempts, answers, scores, grades and progress
are never deleted. Past attempts keep their score. A question taken out of the pack stays in the
question bank (old answers point at it) and leaves the quiz or exam. An edited question changes in
place, so an old answer to it is not marked again. Status, published flags and an exam's time limit
and attempts (when the pack leaves them out) are kept. A changed video replaces the old one only
when the new one is ready.

## Run it again or for one lesson

- Again for everything: Actions, "Publish lessons", Run workflow (branch `main`). Unchanged parts
  are skipped, so it is safe and cheap.
- One lesson: the same, with "Lesson folders" set to, for example,
  `year-8/01-integers/1-4-indices`.
- See first: tick "Only say what a run would do".
- On a computer: `pnpm content:publish content/year-8/01-integers/1-4-indices --dry-run` (no
  account: a project in memory, a silent voice, a real render; needs ffmpeg and Chrome, set
  `CHROMIUM_PATH`).

## Withdraw a lesson

For content that must not be there, such as a topic neither book teaches (docs/adr/0129). Add the
marker to `lesson` in the item's `pack.json` (a lesson or a recap item), and merge it:

```json
"withdrawn": {
  "reason": "Learner 8, section 7.6, page 160: the book does not teach this.",
  "date": "2026-12-26"
}
```

- `reason`: at most 300 characters, with the book, the section and the page that decide it (a
  reason without a page number fails the check). Staff read it in the panel, so it names no kid or
  colleague. `date`: the day it was decided.
- **In the same pull request**, take away what leads to it, or CI fails: its key in the `covers` of
  a recap (or withdraw the recap too), its questions in the chapter's `unit-test.json`, and any
  mention of its folder in another lesson's files (a link, its lab).
- **A chapter left with too few questions for an exam**: put the same marker at the top of its
  `unit-test.json`, beside `title`. The exam goes off; deleting the file would leave it on.
- **A whole chapter**: mark each of its lessons and its `unit-test.json`. A chapter with no live
  lesson is not shown.
- **Keep the folder.** Deleting it hides nothing, and the marker goes with it.

The merge starts "Publish lessons": the item is a draft on test within that run
(`lesson=withdrawn_now` in the log, `lesson=withdrawn` in later runs), and on production when
"Production follows test" starts its run (see "Production"). It stays withdrawn when its files
change, and the panel shows it as "Withdrawn" with the reason and cannot publish it. Nothing is
deleted: questions, video, attempts and progress are kept and not shown.

**A single question** has no marker. Take it out of the `questions` and the quiz of its pack and, when
an exam uses it, out of `unit-test.json`; the next run takes it out of the quiz and the exam and
keeps the old answers. A question of the lesson map is also named in
`tooling/lesson-map/removed.json`, under its lesson's key, with the page that decides (`p. 12` or
`pp. 12-14`), or the lesson map test fails:

```json
"year-8/07-fractions/7-6-0a-adding-and-subtracting-fractions": {
  "<ref>": "Not a question kind of section 7.6, pp. 159-164"
}
```

A whole item goes by its marker, a single question by `removed.json`: the questions of a withdrawn
lesson stay in its pack and are not named there.

**To bring it back**, remove the marker: the next run imports the pack and publishes it by the
normal rules.

## Roll back a bad lesson

- **Hide it now** (a fault that cannot wait for a merge; for content that is not in the books use
  "Withdraw a lesson"): on each project, the panel, the lesson, set it to draft (kids stop seeing it at once). The next
  run publishes it again only if its content changes, so fix it first. A run that only touches
  other lessons leaves it hidden; to show it again unchanged, publish it in the panel. The same
  holds for a unit test (unpublish it), and a unit or a subject that staff unpublish is never
  published again by a run (docs/adr/0074).
- **Go back to the earlier version**: revert the commit on `main` (a pull request that reverts it).
  The merge starts a run that imports the earlier pack and renders the earlier video, and replaces
  them in place.
- Never delete the lesson to roll back: that removes kids' attempts with it.
