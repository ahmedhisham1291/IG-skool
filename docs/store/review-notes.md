# Review notes

Paste into App Store Connect (App Review Information, Notes) and Google Play (App access, instructions), after filling in the values in angle brackets. The account is the review parent on the production backend, with the review account switch on (docs/RELEASE.md, step 7). Never put these values in the repository.

```
IG Skool is a Cambridge mathematics learning app for Year 7 to Year 12. A parent creates the family account and the accounts of their children (ages about 11 to 18), each with a school year that decides the lessons they see. Adults sign in with two steps. Children have no password: they sign in with a one-time code from their parent's app.

PARENT ACCOUNT
Email: <review parent email>
Password: <review parent password>
Second step: on "Confirm it is you", tap "Send code" (no message is sent to this review account) and enter <fixed review code>. This code works only for this review account.

CHILD ACCOUNT (the demo child "<first name>" in the parent's family)
1. Signed in as the parent, open the Family tab, tap the child, then "Code for a new device" and "Show a code". Note the 8-digit code (valid 10 minutes, used once).
2. Sign out (Settings tab > Sign out).
3. On the sign-in screen choose "Student" under "Who is signing in" and enter the code from step 1.
Shortcut for steps 2 and 3: tap "Use on this phone" under the code; after one confirmation the parent is signed out and the child is signed in on this phone.
To switch back, sign out and sign in as the parent again. A new code is needed for each student sign-in.

WHAT TO TRY
- Student: Learn tab > Continue or a section > a lesson: video, notes, quiz (feedback and a worked solution after each answer) and exam (timed, marked on submit).
- Parent: Family tab > the child: progress, grades and exam answers.

ACCOUNT DELETION
Signed in as the parent: Settings tab > "Delete family account" > type DELETE > "Delete family account". This deletes the parent and every child with their data. One child alone: Family tab > the child > "Remove <name>". Please do not delete the review family, or tell us so that we can create it again.

SIGN IN WITH APPLE
On the sign-up screen, "Continue with Apple" is offered beside "Continue with Google".

SCREENSHOTS
The app blocks screenshots and screen recording to protect the lessons, so screenshots taken during review show a blank screen. This is intended.

The app is free, has no purchases, no advertising and no tracking. Privacy policy: <web panel>/privacy
Contact during review: <contact name>, <phone number>, <email>
```
