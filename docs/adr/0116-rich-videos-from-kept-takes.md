# 0116 Rich lesson videos, rendered from a kept voice take

- Status: accepted
- Date: 2026-12-20
- Work item: W200

## Context

Four lesson videos in the "rich 2D" look (Solving equations, Multiplying decimals, Area of a
circle, Perimeter) were made as pilots outside `content/` and approved by the owner exactly as
delivered: picture, script and voice. Each voice is one ElevenLabs take used as recorded: no
speed, pitch or spacing change, silence only at scene joins and the 5-second pause. The pipeline
of adr 0052 and 0061 renders `video/scenes.js` and finds scenes and lines in a recording by its
pauses; that would re-time these videos, and its loudness rule (-16 LUFS within 1.5 LU) would
refuse tracks the owner approved at about -19 LUFS. The pilots also built their tracks four
different ways (sample rate, 16-bit or float, a 5 or 10 ms fade, a gain at one of two stages,
160 or 192 kb/s). Later rich lessons (the first: Factors, not yet approved) use the cast's newer
natural motion and the Year 8 tone, so the path must not fix one look.

## Decision

- **A lesson folder may hold `video-rich/`** in place of `video/`: the page (`index.html`,
  `lib/`, `scenes/`), `captions.vtt` and `script.md` (for reading; the captions are drawn in the
  picture) and `voice.json`. `discover()` marks it `rich`; it has a video, and it never goes
  through `tooling/lesson-video` or the voice API.
- **`voice.json` is the record of the track** (`format: ig-skool/rich-voice`): the take's sha256
  and the sha256 of its decoded samples, the decode (rate, `s16` or `f32`), the fade, every slice
  (`from`, `to` in take samples, `at` on the timeline), the timeline length, the one gain (dB,
  precision, at the PCM stage or at the encoder) and the AAC encoding (bit rate, rate, encoded
  into the track or while muxing). Each of the four lists was taken from that pilot's own
  builder, run again on its take; the values are what the approved files were made with.
- **The track is built with ffmpeg and a sample copy** (`tooling/rich-video/src/voice.mjs`):
  ffmpeg decodes the take, Node copies each slice onto silence (the fade touches only the ends
  of a slice, inside silence), ffmpeg applies the gain and encodes. A take whose file or decoded
  samples differ from the list is refused (`voice_take_changed`,
  `voice_take_decodes_differently`), and a hand-over with silence edits is refused. No loudness
  normalisation: the approved gain is part of the list.
- **The picture** (`tooling/rich-video/src/picture.mjs`) is the pilots' capture: Chrome draws
  the page frame by frame, each scene is encoded with libx264 (veryfast, CRF 20, 30 fps) and the
  scenes are joined with `-c copy` (absolute paths in the join list). The page reads its own
  folder, the shared cast under `/cast/` and the bundled fonts; every other request is refused.
- **One shared cast with modes** (`tooling/rich-video/cast/`, the W189 cast). A page that loads
  `cast/classic.js` draws the stiff cycles of the first pilots (the four approved videos do);
  a page without it gets the natural motion. Tone, setting and cast are the page's own choices:
  the renderer fixes none of them. A change to the renderer, its Chrome version or the cast
  renders every rich video again, so a cast change must keep `classic` drawing as before.
- **Chrome is pinned**: `tooling/rich-video/chromium.json` names the Chrome for Testing build the
  approved videos were drawn with (158.0.8127.88). The publish workflow downloads it only when a
  lesson has `video-rich/`, and the renderer uses it (`RICH_CHROMIUM_PATH`).
- **Checks before upload** (`judgeRich`): 1080p; the picture as long as the page's scenes; the
  voice and the audio track as long as the picture within one frame; six frames spread over the
  file within 28 dB PSNR of the page drawn at the same moment (the middle frame of six scenes, decoded by frame number). A video that fails is not
  uploaded.
- **Takes reach the run as recordings do** (docs/CONTENT_PIPELINE.md, "Narration"): a row in
  `content_narration_sources` with a signed ElevenLabs address; the run fetches it, keeps it in
  the private `narration` bucket as `<lesson>/<hash>.mp3` and deletes the row. For a rich lesson
  the hash is the **sha256 of its `voice.json`** (the scene-text hash of a classic lesson has no
  meaning here). A run keeps every handed-over take before its first render, because the address
  lasts minutes and a render much longer. Production copies the kept take like any recording.
- **No take, no video.** A rich lesson whose take the project does not hold renders and uploads
  nothing (`video=waiting_for_voice`) and stays a draft; one whose `voice.json` changed keeps its
  live video until the new take is handed over (`video=kept(voice_missing)`). The video hash is
  the hash of every file in `video-rich/`, the rich renderer and the voice hash, so only a lesson
  whose rich files or voice changed is rendered and uploaded again. Classic lessons, their
  renderer hash and their recordings are untouched by this path.

## Consequences

- The four approved videos are made by the workflow from the repository and the kept takes,
  with no mp4 or mp3 in the repository. Run locally, the path gives audio streams identical
  packet for packet to the delivered files (W200 pull request).
- A rich video is rendered in Chrome at about three seconds per second of video on two cores;
  a run with several new rich lessons takes as long.
- The renderer's frame check compares the file with the page in the same Chrome, not with an
  approved file: a Chrome difference would pass the check. That is why Chrome is pinned.
- `voice.json` is written by whoever builds the track for a new rich lesson; it may use any of
  the forms above. A new form (another sample format, a second gain) is a change to `voice.mjs`,
  which renders every rich video again: check the four approved ones still match.

## Addendum, 21 December 2026: the Chrome download is checked

The publish workflow downloaded the pinned Chrome for Testing zip and ran it without comparing its
checksum. Now `tooling/rich-video/chromium-sha256.json` pins the sha256 of `chrome-linux64.zip`
for the version in `chromium.json`, and `tooling/rich-video/chrome-checksum.mjs` checks it before
anything is unzipped or run: a missing or malformed checksum, one for another version, or a
different download fails the step with an `::error::` line. The checksum sits in its own file
because `chromium.json` is part of the renderer hash: a change there renders every rich video
again. A new Chrome version needs its checksum in `chromium-sha256.json` too; the step "Install
the Chrome of the rich videos" prints it (`rich chrome <version> sha256 <hex>`) before it refuses
the download, so the first run after a version bump shows the value to pin.

## Addendum, 21 December 2026: no symbolic links where pages are served

The renderer's `fileFor()` keeps a request inside the served folders by the text of its path, and
the file is then read with a call that follows symbolic links, so a committed link under
`content/` (for example to `/proc/self/environ`, the publishing step's environment) would be
served to the page. `tooling/content-check/links.mjs` now refuses any symbolic link under
`content/` or `tooling/rich-video/cast/`, walking the checked-out tree: CI runs it on every push
and pull request, and the first step of the publish action runs it before anything reads content.
The renderer itself was not changed, because every file `richRendererHash` covers draws every rich
video again. The next time the renderer changes for another reason, it also gets its own
hardening: `fileFor()` resolves the real path and refuses a link or anything outside the served
folders, Chrome starts with a minimal environment (no publishing or narration keys), and a page
error is logged as a code only, never as its text (`rich_page_error`).
