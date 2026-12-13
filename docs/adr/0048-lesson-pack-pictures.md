# 0048 Lesson packs carry their pictures

- Status: accepted
- Date: 2026-12-13
- Work item: W45

## Context

Lesson notes show pictures as `![description](lesson-image:<name>)`, stored in the private
`lesson-images` bucket at `<lesson id>/<uuid>.<ext>` (W23). The bucket takes PNG, JPEG and WebP
only, and its insert policy needs the lesson to exist. Content is written as lesson folders whose
diagrams are SVG, and a pack import left the notes' `diagrams/...` links broken, so an editor
uploaded every picture by hand.

## Decision

- A lesson folder keeps `diagrams/<name>.svg` as the source and commits `diagrams/<name>.png`,
  drawn at twice the size on white by `tooling/diagrams/diagrams.mjs` with Playwright's Chromium
  and the bundled Inter. Each PNG carries its SVG's SHA-256 in a tEXt chunk, so CI checks that it
  is up to date without a browser, and checks every notes link (a PNG in `diagrams/`, on a line of
  its own, alt text of 1 to 200 characters).
- The panel's Lesson packs page takes the pack file and its pictures as several files (no zip:
  the upload code already takes files, and unzipping would need a dependency). The rules for the
  links are in `packages/shared` (`packPictureLinks`, `rewritePackPictures`); the page and the
  server action both match the files against them.
- The server action checks everything before writing, then runs `import_lesson_pack`, stores each
  picture through the same code as the lesson editor's upload (`src/lib/data/lesson-images.ts`),
  and rewrites the links to `lesson-image:`. When a picture or the notes cannot be saved, it
  removes the stored pictures and calls `discard_lesson_import`, which deletes the fresh draft
  lesson, its quiz and exam, and the questions the same editor made in that import (they share
  the lesson's `created_at`, the import transaction's `now()`), under the editors' own policies.

## Options considered

- Store the pictures first: the bucket policy needs the lesson, so the lesson must exist first.
- Store and import in one database transaction: storage writes go through the Storage API, not
  SQL.
- Upload SVG: the bucket refuses it on purpose (scripts in SVG), and the phone shows PNG directly.
- Compare PNGs by drawing them again in CI: Chromium's output differs between versions; the
  source hash is stable.

## Consequences

An editor imports a lesson with its pictures in one step, and a failed import leaves nothing
behind (a picture the undo missed is removed by storage-cleanup, as its lesson is gone). All the
pictures of one pack travel in one request, so together they must stay under 1.9 MB (the server
actions' body limit is 3 MB). After changing an SVG, run the tool and commit the PNG.
