# 0113 Lesson labs share one kit, inserted by a build step

- Status: accepted
- Date: 2026-12-20

## Context

The owner approved the lab standard and the Solving equations pilot ("Good lab, continue like
this"). Every one-topic lesson gets its own lab (docs/adr/0112), so many labs will share the same
shell, the same characters (Omar, Teta, the ginger cat), the same drag code, the same working
lines, the same self-check and the same progress message. A lab must still be one self-contained
`lab.html` (docs/adr/0034): no script or style from outside the page.

## Decision

- The shared part lives once in `tooling/labs/kit/`: `kit.css` (the shell: tokens, header, tabs,
  the drawing card and the controls card, buttons, the speech bubble, the working, feedback, Words
  and rules) and `kit.js` (`Kit`: `data`, `check`, `progress`, `say`, `catBody`, `work`,
  `pieces` for drag, tap and keys, `piece`, `tabs`, `button`, `feedback`).
- A lesson lab is written as `lab.src.html` with two markers, `<!-- lab-kit: css -->` in the head
  and `<!-- lab-kit: js -->` in the body before the lab's own script. `node tooling/labs/kit.mjs`
  writes `lab.html` next to it (formatted by Prettier), and `labs.mjs` bundles that file as
  before. CI runs `kit.mjs --check`, so a `lab.html` that is not what its source and the kit build
  to fails, like the generated registries.
- Each lab keeps its numbers in one object literal given to `Kit.data` in its own script (never read
  from the page, so no page text can reach markup),
  checks them when it starts (`Kit.check`, a console error fails `pnpm labs`) and has a
  `lab.test.mjs` next to it that recomputes every answer from the same block.
- The 31 older labs are not changed and do not use the kit.

- Text is rendered as DOM nodes: `Kit.show` (strings, with `*x*` set as an italic letter, and
  `{ t, cls }` parts), `Kit.say`, `Kit.feedback` and `Kit.work` use `textContent` and
  `createElement`, never `innerHTML`. Scenes are SVG markup from the lab's own templates, and the
  values put in them are numbers or go through `Kit.esc`. Nothing read from the page reaches
  markup (code scan of #287).
- A lab sends the app nothing but `lab-progress` (`Kit.progress`); the phone's parser drops
  anything else (ADR 0034).

## Consequences

- A change to the kit changes every kit lab on the next build; the generated files show it in the
  diff, and each lab's path test in `apps/web/e2e/labs.spec.ts` runs against it.
- Each lab still carries its own copy of the kit (about 25 KB), as ADR 0034 wants a page that
  stands alone.
