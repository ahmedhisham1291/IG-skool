# 0203 A kid starts in the book of their own year

- Status: accepted
- Date: 2027-01-02
- Work item: W574
- Changes: 0176 (which books a placement test offers, and what it says of its length)

## Context

The Start card led every new kid to the first open lesson of the whole course. Level 7 comes first, so a kid of Year 8 or 9 began with a Level 7 lesson. The placement test chose Level 7 for everyone too, and promised one question of each chapter and 15 minutes while it asked 1, 7 or 2 questions, one for each chapter with an open lesson.

## Decision

- `kid_outline()` says the kid's school year. An answer without it (an older or kept one) keeps the order of the course.
- The Start card takes the first new lesson of the kid's own year, then of the years after it, then of the earlier ones. A lesson already begun still comes first, whatever its book: the kid chose it. So does the book of the last two finished lessons, when it is the same one: a kid who works in another book stays there. A year without a book of its own takes the next later book, else the nearest earlier one.
- The placement test offers the kid's own book first and says how many questions it has, at about a minute each. A book with fewer than 5 chapters to ask about is not offered. With no such book, the line to the test is hidden unless a test was begun or finished.
- The year limits nothing: every kid still sees every book (0112).

## Consequences

- The number is worked out on the phone from the lessons that are open. A chapter whose questions all have picture files is counted and not asked.
