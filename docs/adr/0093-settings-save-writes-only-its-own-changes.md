# 0093 A settings save writes only what its page changed, and refuses when that changed meanwhile

- Status: accepted
- Date: 2026-12-15
- Work item: the standing review, 15 December morning (C-W2); follows docs/adr/0058 and 0072

## Context

`saveSettings` compared the whole submitted form with the stored rows and wrote every key that differed. The form always sends every field, so a page loaded before another admin's change wrote the old values back without a word: a switch turned off during an incident came back on, and guardian consent went back to an earlier version (the consent trigger accepts an old version whose words match), so parents were asked to accept the old text again.

## Decision

- **The page sends what it loaded with what it wants** (`{ loaded, wanted }`), the idea of 0058 with the settings themselves as the version: `app_settings` has no `updated_at`.
- **Only the keys the page changed are written** (`planSave` in `api/rows.ts`). A key it would write that no longer holds the loaded value makes the save `conflict`, and nothing is written; one that already holds the wanted value is not written again. Another admin's change to a key this page did not touch stays. The action answers the settings as stored after the save, other admins' changes included.
- **The screen follows 0072.** It keeps what it loaded or last saved as the base of the next save, takes fresh page data while it holds no edits (`useEditorVersion`, with the settings as JSON for the version), and after a conflict shows `StaleNotice`: the edits stay until the admin asks for the latest version.
- **A consent version already published with other words** (23505 from the consent trigger) now answers `bad_request`, like new words without a new version, so the screen tells it apart from a stale save and shows the version message under the field as before.

## Options considered

- A SQL function that compares and writes under a row lock: the check would also hold for two saves in the same instant. The read and the write are two calls today, so two saves within milliseconds of each other can still both pass the check; between people on a settings page that is rare, and it can move into SQL later without changing the page.
- An `updated_at` column per setting: one more migration and trigger for what the loaded values already say.

## Consequences

An admin whose page is out of date can still save the keys nobody else changed. One who changes a key someone else changed is told and keeps the edits.

A stored exam time limit that is not a whole number of minutes (possible only through SQL) shows rounded on the page. The form keeps the stored seconds while it still shows those minutes (`fromForm(form, base)`), so a save does not count it as this admin's change; typing other minutes writes them as before (review of 15 December night). The page shows such a limit rounded (1830 seconds as 30), so an admin who wants exactly 30 minutes saves another number first, then 30.
