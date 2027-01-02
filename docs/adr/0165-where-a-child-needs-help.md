# 0165 Where a child needs help

- Status: accepted
- Date: 2026-12-30
- Work item: W455
- Changed by: 0195 (the way to every mistake by chapter)

## Decision

- A child's page in the parent's app names up to three lessons under "Needs practice": those with the most quiz questions the child still gets wrong (`kid_mistakes()`, 0160). A press opens the chapter with the child's grades.
- It uses open mistakes and not low grades: a mistake that was put right goes from the list, so the list shows what helps now. Without a mistake there is no section.
- The words name the lesson and the number, not the child's ability, and say how the child can work on it.

## Consequences

- A parent does not see the questions here; the attempts below show them with their solutions.
- The parent area of the website does not show it yet.
