# 0199 A lab is there to be finished

- Status: accepted
- Date: 2027-01-02
- Work item: W569
- Changes: 0034 (lab progress was kept in memory only), 0171 (a finished lab earns points)

## Context

The owner, 2 January 2027: "add something to kids to make them focus on opening the lab". A number of tries was proposed and dropped: a lab asks the same questions each time, so a second try teaches little. The owner agreed to a lab that is finished, not counted.

## Decision

- **A highlighted card** on every lesson with a lab: "Try the lab", "4 of 12 done", "Lab finished", with the arc. A press opens the lab.
- **What is finished is kept** (`lab_progress`, written by `save_lab_progress()` only). A plain lab reports which questions are done and goes on there on any phone; the other 33 labs begin again, and their best count is kept. Reset begins again and takes nothing back.
- **10 points once**, when every question is done, inside the 200 of a day.
- **Two reminders**: a line above "Start quiz" until the lab is finished, and one on the result of a quiz below 70%.
- **The parent** sees the labs of a chapter on the chapter's page of the child.
- A lab is still never graded and never needed for the quiz, the lesson or the chapter exam.

## Consequences

- The app says what is done, and the server cannot check it, as with a lab's page it cannot see. It pays 10 points once for a lab that exists, and no grade hangs on it.
- A lab whose number of questions changes counts from the beginning; "finished" stays.
- New numbers at each start would make playing again worth more. That is work in every lab, for later.
