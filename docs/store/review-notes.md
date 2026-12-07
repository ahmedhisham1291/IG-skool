# Review notes

Paste into App Store Connect (App Review Information, Notes) and Google Play (App access, instructions), after filling in the values in angle brackets. The accounts are the review family on the production backend (docs/RELEASE.md, step 7). Never put these values in the repository.

```
IG Skool is an IGCSE Mathematics learning app. A parent creates the family account and the accounts of their children (ages 13 to 16). Children sign in with a username and password; adults sign in with two steps.

PARENT ACCOUNT
Email: <review parent email>
Password: <review parent password>
Second step: authenticator app. Add this setup key to any authenticator app (Google Authenticator, Microsoft Authenticator, 1Password, Apple Passwords) as a time-based key, then enter its 6-digit code when asked:
<authenticator setup key>
If you cannot use an authenticator app, contact <contact name> at <phone number> or <email> and we will give you a code during your review.

CHILD ACCOUNT
Username: <review student username>
Password: <review student password>
A child's account works on one phone at a time, so a new phone needs a one-time code from the parent:
1. Sign in as the parent, open the Family tab, tap the child, then "Code for a new device". Note the 6-digit code (valid 10 minutes).
2. Sign out (Settings), choose "Student" under "Who is signing in" and sign in with the child's username and password.
3. Enter the code from step 1.

WHAT TO TRY
- Child: Learn tab > Continue or a section > a lesson: video, notes, quiz (feedback and a worked solution after each answer) and exam (timed, marked on submit).
- Parent: Family tab > the child: progress, grades and exam answers.

ACCOUNT DELETION
Signed in as the parent: Settings tab > "Delete family account" > type DELETE > "Delete family account". This deletes the parent and every child with their data. One child alone: Family tab > the child > "Remove <name>". Please do not delete the review family, or tell us so that we can create it again.

SIGN IN WITH APPLE
On the sign-up screen, "Continue with Apple" is offered beside "Continue with Google".

SCREENSHOTS
The app blocks screenshots and screen recording to protect the lessons, so screenshots taken during review show a blank screen. This is intended.

The app is free, has no purchases, no advertising and no tracking. Privacy policy: <web panel>/privacy
```
