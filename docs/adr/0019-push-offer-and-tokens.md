# 0019 Push permission offered at a moment of use; tokens kept per run and removed at sign-out

- Status: accepted
- Date: 2026-12-07
- Work item: W14, W18

## Context

The phone app needs permission to show pushes. iOS shows its system dialog once: a person who refuses must find the app in the phone's settings to change it. Asking at the first launch, before anyone knows why, gets the most refusals, and the users include children. A push token belongs to an install, not to a person, and a phone can be shared (a parent signs out, a child signs in).

## Decision

- The app never asks at the first launch. It shows its own sheet first, and the system dialog only after "Turn on". The sheet appears right after a parent adds a child (the moment pushes are useful to them), or on a later day than the first one the app ran. After "Not now" it waits 14 days, and stops after the third. The Inbox and the settings always offer "Turn on" (or "Open settings" when the phone refuses for good). The rules are pure functions in `features/inbox/model/prompt.ts`; a day and a count are kept in secure storage.
- The token is registered once per run of the app while permission is granted, again when the system changes it, and removed (`unregister_push_token`) before every sign-out through `lib/signOutTasks.ts`, which the auth feature runs before ending the session. The server also moves a token to the newest user who registers it.
- The push preference saved on the server decides whether pushes are sent; turning it off does not remove the token, so it can come back without a new dialog.
- A tapped push opens the screen its ids point at, checked with the shared schema; anything else opens the inbox. The family feature raises the "child added" moment through `lib/pushPrompt.ts`, so neither feature imports the other for it.

## Options considered

- Ask at the first launch or right after sign-in: simplest, but spends the one iOS dialog before the person knows what they get.
- Remove the token when the switch is turned off: the server preference already stops pushes, and keeping the token avoids a second dialog.
- A provisional (quiet) iOS permission at sign-in: possible later; Android has no equivalent, and it would give two behaviours to check.

## Consequences

Fewer refusals and one clear place for the rules. A person who never adds a child and opens the app on one day only is asked from the Inbox. Revisit if teachers get pushes (W17) and need their own moment, or if the weekly email wants a moment of its own.
