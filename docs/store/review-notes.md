# Review notes

Paste into App Store Connect (App Review Information, Notes, 4000 bytes at most) and Google Play (App access, instructions), after filling in the values in angle brackets. If the web panel moves to another address, change the privacy policy line. The account is the review parent on the production backend, with the review account switch on (docs/RELEASE.md, step 7). Never put these values in the repository.

```
IG-Skool is a maths learning app for school Years 7 to 12. Today it has two maths books for Years 8 and 9. Finished lessons have notes and a quiz; some also have a video and an interactive lab. Lessons marked Coming soon show the course plan and open as they are finished. Some chapters end with a timed exam that opens when the chapter's lessons are completed. A parent creates the family account and the accounts of their children (ages about 11 to 18), each with a school year; every child can open every published lesson. Adults sign in with two steps. Children have no password: they sign in with a one-time code from their parent's app.

PARENT ACCOUNT
Email: <review parent email>
Password: <review parent password>
Second step: on "Confirm it is you", tap "Send code" (no message is sent to this review account) and enter <fixed review code>. This code works only for this review account. Other accounts use an authenticator app as their second step, so a new account made during review needs one; please use this account instead.

CHILD ACCOUNT (the demo child "<first name>", Year 8, in the parent's family)
1. Signed in as the parent, open the Family tab, tap the child, then "Code for a new device" and "Show a code". Note the 8-digit code (valid 10 minutes, used once).
2. Sign out (Settings tab > Sign out).
3. On the sign-in screen choose "Student" under "Who is signing in" and enter the code from step 1.
Shortcut for steps 2 and 3: tap "Use on this phone" under the code; after one confirmation the parent is signed out and the child is signed in on this phone.
To switch back, sign out and sign in as the parent again. A new code is needed for each student sign-in.

WHAT TO TRY
- Student: Learn tab > Learner 8 > Chapter 16 > "Frequency diagrams": video (captions are part of the picture), notes, Lab (an interactive page; it does not count towards the grade) and quiz (feedback and a worked solution after each answer). Once the chapter's lessons are completed, its chapter exam opens (timed, marked on submit).
- Parent: Family tab > the child: progress, grades and exam answers.

ACCOUNT DELETION
Signed in as the parent: Settings tab > "Delete family account" > type DELETE > "Delete family account". This deletes the parent and every child with their data. One child alone: Family tab > the child > "Remove <name>". Please do not delete the review family, or tell us so that we can create it again.

SIGN-IN
Accounts use an email address and a password. The app offers no Apple, Google or other third-party sign-in.

SCREENSHOTS
The app blocks screenshots and screen recording to protect the lessons, so screenshots taken during review show a blank screen. This is intended.

The app is free, has no purchases, no advertising and no tracking. Privacy policy: https://ig-skool.vercel.app/privacy
IG-Skool is operated by Ahmed Hisham, an individual based in Giza, Egypt.
Contact during review: <contact name>, <phone number>, support@ig-skool.com
```
