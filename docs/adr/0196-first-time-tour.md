# 0196 A first-time tour over the real pages

- Status: accepted
- Date: 2027-01-02
- Work item: W566
- Changed by: 0201 (a tour comes back until the checkbox is ticked)

## Context

The owner, 2 January 2027: the first time a parent or a kid opens the app, show "a tutor/explanation with steps and details for the app features", "in steps and highlight buttons", with a "checkbox to not show this again, and also skip button".

## Decision

- Four short tours, each over its own page with the person's own data: the kid's home, the first lesson a kid opens, the parent's home, and the first child's page a parent opens. One long tour would explain pages nobody has seen yet.
- A step dims the page and lights up one real place: a button, a card, a tab. The card beside it holds the title, two or three sentences, "Step 2 of 9", Skip, Back and Next. The page scrolls to the place by itself. Nothing under the tour can be pressed.
- A step whose place is not on the page is left out: a new kid has no mistakes and no challenge yet.
- **Skip** alone puts the tour aside until the app is opened again. **"Don't show this again"** ends every tour for that person, with Skip or at the end. A tour followed to its last step does not come back.
- "Show the app tour" in Me and in Settings brings all of them back.
- What was seen is kept on the phone, one entry for each person, in the store of `keptKeys`. Nothing goes to the server: on a new phone the tour shows again. If the entry cannot be read, no tour shows.
- A screen names a place with `TourTarget` and knows nothing of the tour. Steps are data (`features/tour/model/tours.ts`), words are in `strings.ts`.
- The tour is a layer in the role's layout and not a system dialog: places are measured against that layer, so no status bar or window offset moves the light.

## Consequences

- People who used the app before see the tour once after the update.
- A new feature on one of these pages gets a step in `tours.ts`, or none.
- It is not in the web panel.
