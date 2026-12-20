# Pilot lab: Solving equations (one topic, not yet a lesson)

A new lab for the one-topic Year 8 lesson "Solving equations" (Unit 2, book section 2.5): solve a
two-step equation by doing the same to both sides, undoing the last step first, then check by
substituting. It lives outside `content/`, so neither the publish run nor `labs.mjs` sees it yet.
The existing labs are not changed.

Same shell as the existing labs (header with Reset, title, tabs, a drawing card and a controls
card, Words and rules), same tokens, fonts and progress message. New: the market balance from the
video (`pilots/equations-rich`, branch `w188-equations-rich`) as a real model, Omar and the cat.

| Tab | Topic practised | What the kid does |
| --- | --- | --- |
| Step 1 Balance | do the same to both sides; undo + then × | 3x + 4 = 19: takes the 4 kg off one pan (it tips), off both (level), splits both pans into 3 groups, keeps one, checks x = 5 |
| Step 2 One side | the common mistake: one side only | starts tipped with Omar's wrong 4x = 32; fixes it (8 off the right too, or 8 back), solves x = 6, checks |
| Step 3 Machine | subtraction: undo − with + | 2x − 5 = 9 as a number machine; drags the inverse cards in the right order (+ 5, then ÷ 2); x = 7; checks |
| Try it Practice | the same, harder | 2x + 6 = 14; 5x + 3 = 38 (the cat jumps on the pan after the check); 3x − 4 = 11 on the machine; 4x + 9 = 37 split twice |
| Your turn Free play | build your own | chooses bags and extra weight; Omar picks a secret bag weight; the kid solves it |

The beam tilts from the real weights (every bag weighs the answer), so it is level only when both
sides are equal. Wrong moves get a kind reason (a bag cannot be cut; the last step first), the Hint
button gives the next move, and every solved challenge ends with the check and a "why it works".

## Tests

```sh
node --test pilots/labs/2-5-solving-equations/lab.test.mjs   # lab rules, every answer computed and checked
python3 pilots/labs/2-5-solving-equations/walk.py 390        # every challenge by touch (needs Chrome and Python Playwright)
```

`walk.py` was written for this workspace (paths under /tmp); `lab.test.mjs` runs anywhere.

## To ship it as a lesson lab

Move `lab.html` to the lesson folder under `content/` (slug `y8-<lesson folder>`), run
`node tooling/labs/labs.mjs`, commit the three generated files, and add its path test to
`apps/web/e2e/labs.spec.ts` (the steps of `walk.py`) and raise the lab count there.

Sources and licences: all drawings and code are our own; fonts Jost and Inter (SIL Open Font
License 1.1), injected by the apps.
