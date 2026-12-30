# Tools for making a lesson

The scripts that made the lessons of Learner 8 chapters 15 and 16. The rules and the order of work are in
[`docs/LESSON_RULES.md`](../../docs/LESSON_RULES.md); this page is the commands only.

Needs: the repository's own `pnpm install --frozen-lockfile` in your worktree, ffmpeg, Google Chrome
(`CHROMIUM_PATH` when it is not `/usr/bin/google-chrome`), Python 3 with numpy and Pillow, `gh` signed in.
Run everything from the root of your worktree. Below, `L` is the lesson folder and `V` a folder of your own
outside the repository for the take and the mp4 (neither is ever committed).

| Step | Command |
| --- | --- |
| Compare the take with its text, word by word | `python3 tooling/lessons/check-words.py $V/take-text.txt $V/scribe-words.json` |
| Make `voice.json`, `lib/voice.js`, `captions.vtt` | `python3 tooling/lessons/build-voice.py $V/take.mp3 $V/take-text.txt $V/scribe-words.json $L/video-rich <generation id> out.` |
| Work every number of the video again | `node $L/video-rich/check-numbers.mjs` |
| Look at frames before the render | `bash tooling/lessons/stills.sh $L $V/stills 6,14,22,30` |
| Render the whole video | `bash tooling/lessons/render.sh $L $V/take.mp3 $V/video.mp4` |
| Render one scene again after a small fix | `bash tooling/lessons/render.sh $L $V/take.mp3 $V/video.mp4 8` (scene 8) |
| Length, joins, loudness, contact sheet | `python3 tooling/lessons/measure.py $V/video.mp4 $L/video-rich $V/sheet.jpg 10,60,120,180,240,300,360,420` |
| Write `script.md` | `python3 tooling/lessons/script-md.py $V/take-text.txt $L/video-rich "<title>" L8-15.4b <generation id> <cast index> "<kids>" "<scene 1>\|<scene 2>\|..."` |
| Draw every question picture on one sheet | `node tooling/lessons/figures.mjs $L/pack.json $V/figures.png` |
| Lab: read the exercise, outside the repository | `bash tooling/labs/make/workbook.sh <PDF> 12.2 $V/book` |
| Lab: what is done, what is next | `node tooling/labs/make/progress.mjs` |
| Lab: make the pages of a chapter from one draft | `node tooling/labs/make/write-labs.mjs $V/draft.js <chapter folder> "Learner 8, Chapter 12" ratios` |
| Lab: list the questions, and which answers need a check by hand | `node tooling/labs/make/list-questions.mjs <chapter folder>` |
| Lab: pictures of every view | `node tooling/labs/make/look.mjs $L/lab.html $V/look` |
| Build the lab and run its number test | `bash tooling/lessons/build-lab.sh $L` |
| Walk the lab by touch at 360 px and at tablet size | `bash tooling/lessons/walk-lab.sh gold-pyramid` (the name of `apps/web/e2e/<name>.lesson-labs.spec.ts`) |
| The same for a lab that draws its orders by chance | `bash tooling/lessons/walk-lab.sh shapes-measurements 12` (12: the length of its longest list) |
| All local checks before a push | `bash tooling/lessons/precheck.sh` |
| May I merge? | `bash tooling/lessons/gate.sh <head sha> <commit production must contain>` |
| Merge | `bash tooling/lessons/merge.sh <pr> <head sha> <commit production must contain>` |
| Rebase a branch with a lab | `bash tooling/lessons/restack.sh origin/main [old base sha]` |
| Draw the character sheets again | `node tooling/lessons/cast-sheet.mjs` |

Notes:

- `build-voice.py` finds the pause by the words "work it out." and needs a paragraph with "Pause the video now".
  The transcription's times near the pause and the scene joins can be wrong. The script cuts only in real
  silence (below -50 dBFS, at least 0.1 s) and stops when it finds none. Listen to each cut; when a word's time is
  wrong, correct it in `scribe-words.json` (keep the original beside it) and run it again.
- `gate.sh` prints `GO`, `WAIT` (exit 2) or `RED` (exit 1), and names every check that is missing, waiting or red. All 13
  named checks must be green on exactly that commit. A pull request in conflict with main never starts the code scan
  (three of the 13): that is `WAIT`, and the way out is a rebase. When a check gets a new name in the workflows, change
  the list in `gate.sh`. For a pull request that changes no lesson, give `-` instead of the commit. `merge.sh` asks the
  gate once more and stops unless it says `GO`.
- `restack.sh` fetches main first. It needs the old base when the branch sat on another branch that was squash-merged.
- `lab-count.sh` compares the number in `apps/web/e2e/labs.spec.ts` with the labs in `content/`; `precheck.sh` and
  `restack.sh` run it. A rebase without a conflict leaves a wrong number as it was.
- One scene again needs the hidden `.work-<lesson>` folder that the full render left beside the mp4, and the scenes'
  lengths unchanged. It writes over the mp4 only when every check of the renderer passes.
- `walk-lab.sh <name> <cases>` sets `LAB_RANDOM_CASE` for `lab-helpers.ts`, which puts even steps in the place of
  chance: over all the cases every item of a list comes first once. A failing case is the same at every run.
- Three lock files keep a small computer alive: `/tmp/ig-heavy.lock` (Chrome, tests, typecheck),
  `/tmp/ig-render.lock` (stills and renders), `/tmp/ig-video-publish.lock` (the merge). The scripts take the locks
  themselves; **never wrap them in `flock`**: a script would wait for itself and hold up every other job. For your own
  heavy commands take `ig-heavy` before `ig-render` when you need both. A docs-only branch needs no `precheck.sh`.
- The pull request is opened with `gh api` (CLAUDE.md, "How to work").
