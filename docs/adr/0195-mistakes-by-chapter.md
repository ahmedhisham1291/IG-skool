# 0195 Master My Mistakes, chapter by chapter

- Status: accepted
- Date: 2027-01-02
- Work item: W565
- Changes: 0160 (the page began with a question at once), 0165 (the parent saw three lessons only)

## Context

The owner, 2 January 2027: when a kid opens Master My Mistakes, "show him what is this and give him list with chapters", and let him "choose master all of them or specific chapter"; "also need the same list for parent".

## Decision

- The page opens with what it is, then "Master all of them" and the chapters that have questions waiting, under their books and in their order, each with its number. A round begins when the kid chooses. Closing a round, or finishing it, leads back to the list with new numbers.
- `kid_mistake_chapters()` counts the open mistakes by the chapter of the lesson that teaches each question, with the same right to read as `kid_mistakes()`. A question of an exam, a training exam too, counts in that chapter.
- `practice-mistakes` takes a chapter with `draw` and leaves out the other questions. It only ever narrows the kid's own open mistakes, so a chapter id opens nothing. An app that sends none gets a round of every chapter, as before.
- The child's page of the parent keeps its three lessons and gains "All mistakes by chapter": the same text and the same list. A chapter opens the child's lessons and grades in it. The parent does not answer the questions: a mistake is put right by the child, on their own phone.
- Without a mistake there is still no card on the kid's home and no section on the parent's page (0160, 0165).

## Consequences

- One press more before the first question.
- The web page for parents has no list of mistakes, as before.
