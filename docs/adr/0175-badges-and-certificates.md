# 0175 Badges, and a certificate for a finished chapter

- Status: accepted
- Date: 2026-12-31
- Work item: W485

## Context

The owner wants badges and certificates for each finished chapter, easy for parents to share on WhatsApp. The app blocks screenshots, so a parent cannot simply take a picture.

## Decision

- Badges are counted on the phone from the lesson list and the streak: one for each finished chapter, with a star from 80% in the chapter exam, and steps for lessons (1 to 200) and the longest streak (7, 30, 100 days). Nothing is stored. The kid sees them from the progress tab, with the next ones on the way.
- A chapter with every lesson finished has a certificate: first name, chapter, book, the best chapter exam and the day of the last lesson. It is one drawing (SVG), always in the light colours.
- Only the parent shares it, from the chapter's page. A kid can look at it: the app sends nothing with a child's name outside without the parent. Sharing makes a PNG in the cache folder and opens the phone's own share sheet, so the parent chooses the app and the person.
- `expo-sharing` is added, because React Native's own sharing cannot send a file on Android.

## Consequences

- The native side changes: a new build is needed.
- A chapter that gets a new lesson is unfinished again until that lesson is done, and its badge waits with it.
