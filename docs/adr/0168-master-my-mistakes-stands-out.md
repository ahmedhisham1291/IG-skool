# 0168 "Master My Mistakes" stands out, and one wording everywhere

- Status: accepted
- Date: 2026-12-30
- Work item: W470

## Context

The owner asked to highlight "Practise my mistakes" (0160) in its own colour, to link each of its questions to the lesson, and to have every word in the app right: "practise" beside "practice" looked like a slip.

## Decision

- The feature is called "Master My Mistakes" (the name and its capitals chosen by the owner; every other text stays in sentence case). "Practise" is the right British verb and "practice" the right noun, but a reader who meets both sees an error, so the app texts do without the verb.
- On the kid's home it is a card under the Continue card, no longer a line of the list: soft brass with a brass edge and disc (`highlightSurface`, `highlightLine`), in both themes. It is the only highlighted card of a screen and is still there only while there is a mistake.
- Above each question of a round stands the lesson it comes from; a tap opens that lesson over the round, which waits unchanged. The route passes the way to the lesson in, because `practice` must not import `learn`.
- `tooling/wording/check.mjs` reads the texts of both apps in `pnpm lint`: no "practise", no American spelling, no word twice, no straight quote marks. It is no dictionary; new texts are still read by a person.

## Consequences

- Texts of the apps use curly quotes and apostrophes only.
- Lesson texts and recorded videos are outside the check: "practised music" there is right.
