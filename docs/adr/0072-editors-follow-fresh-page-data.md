# 0072 Panel editors take fresh page data when they hold no edits; a new item's page resets when shown

- Status: accepted
- Date: 2026-12-14
- Work item: review of 14 Dec night (panel editors); follows docs/adr/0058

## Context

- With `cacheComponents`, Next.js keeps a page it leaves in a hidden `<Activity>` and brings it back on the next visit, with its state. The lesson editor, the question editor and the quiz and exam builder kept the version (`updated_at`) they were first mounted with. After a change made elsewhere, the page handed them fresh data, but every save answered `conflict` until a full reload.
- The new-item pages (0058, E-4) moved their key in the effect cleanup that runs when `<Activity>` hides the page. A create that answered after the page was left (the editor went elsewhere while saving) left the page filled when it came back, so a second save made a duplicate. Its unit test also hid the page while the save's transition was still settling, which a navigation does not do in the browser (it is a transition and waits for the action), and it failed once in CI (run 49332767601).

## Decision

- **One hook, `src/lib/use-editor-version.ts`.** An editor keeps the version it saves over. When the page hands over data with another version and the form has no unsaved edits, the editor takes that data and its version (`adopt`). With unsaved edits it keeps them and its old version: the save is refused with `conflict` (0058 still holds: a stale form never overwrites newer content).
- **The way out is on the screen.** A refused save shows `StaleNotice` (`src/ui`): the conflict message, a hint to copy what was typed, and "Discard my changes and load the latest version". That button drops the edits only on request, loads the page's data and refreshes the route; fresher data that arrives then is taken, because the form is clean.
- **"Unsaved edits"** is react-hook-form's `isDirty`, plus a chosen or removed image in the question editor. The question and quiz editors now reset the form to what was saved after a successful save, as the lesson editor already did, so `isDirty` means unsaved edits there too.
- **Only the last action's failure shows.** Saving clears the result of a delete and deleting clears the result of a save. A refused delete no longer makes a later save conflict read as "cannot delete".
- **The new-item key moves when the page is shown again.** `useNewItemRound` marks a successful create and moves the key in a layout effect, which `<Activity>` runs when it shows the page, before paint. This no longer depends on whether the create answered before or after the page was hidden, nor on when the hidden tree's cleanup runs.

## Options considered

- Keying the whole editor by the page's version: a change elsewhere would wipe typed text silently.
- Always taking fresh data: same loss of typed text.
- Comparing timestamps to take only newer data: the versions stay strings (0058); taking any other version when the form is clean is enough, and a refused save still guards the write.
- Keeping the new-item reset in the hide cleanup and making the tests wait longer: the duplicate after leaving during a save would remain.

## Consequences

- After a change elsewhere, a clean editor saves without a reload; an editor with edits is told, keeps them, and can load the latest from the screen.
- Pressing "Discard my changes" drops what was typed; the notice says to copy it first.
