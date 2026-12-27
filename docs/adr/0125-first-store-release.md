# 0125. What the first store release hides, and how to bring it back

26 December 2026. The app goes to the App Store and Google Play before everything in it is ready. What is not ready is hidden by data or a switch; nothing is deleted.

| Hidden | Why | How to bring it back |
| --- | --- | --- |
| "Continue with Apple" and "Continue with Google" | No keys on production: both ended in an error. With neither offered, App Review Guideline 4.8 (Sign in with Apple beside another provider) does not apply. | Set up both providers' keys in Supabase, then the GitHub `production` environment variable `SIGN_IN_PROVIDERS` = `apple,google` and a "Production environment" run, then the expo.dev variable `EXPO_PUBLIC_SIGN_IN_PROVIDERS` = `apple,google` and an app update or build. Restore the review note. |
| The Learner 7 book | 71 of its 72 lessons are "Coming soon". | Publish the subject "Mathematics", Year 7, in the panel (Content), on test and on production; or one new migration that sets `subjects.published`. |

Choices:

- The sign-in buttons follow an environment variable, not a `feature.` key of `app_settings`: those are read after sign-in, and the rule for an outside service is "a missing variable turns its feature off". The production script switches the two Supabase providers with its own variable, so the server does not offer what the app hides. On the iPhone Google is never shown without Apple, whatever the variable says.
- Learner 7 is hidden by a migration that changes one flag, so test and production follow by themselves. Publishing runs do not undo it: a subject that was published once and then hidden stays hidden (docs/adr/0074), also while lessons are added to it.
- The parent can still choose Year 7 for a child. The year limits nothing (docs/adr/0112): that child sees Learner 8 and Learner 9 like every other child, so no empty screen appears and nothing has to change when Learner 7 returns.

27 December 2026: the Learner 7 book is shown again (migration `20261227120000_learner_7_shown_again.sql`, the owner's decision). With complete lessons only (docs/adr/0137) it shows its finished lessons, one today (Perimeter), and grows by itself.
