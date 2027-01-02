# 0202 A lesson opens without its video

- Status: accepted
- Date: 2027-01-02
- Work item: W573
- Changes: 0137 (a lesson needed a ready video too)

## Context

On 2 January 2027, 39 of 296 published one-topic lessons were open. 186 more had notes, a quiz and a lab and waited only for their video, which takes the longest to make. The owner chose, the same day, to open them with "Video coming soon" in place of the video. In 0137 lessons with half of their parts had confused kids; here only the video is absent, and the page says so.

## Decision

- A one-topic lesson is complete with notes, a published quiz and a lab. `lesson_missing_parts()` names a video only for a recap item, which is a video.
- A video that is uploading, failed or has no length keeps no lesson closed.
- Nothing else of 0137 changes: a lesson without notes, a quiz or a lab stays listed as "Coming Soon" (0182), and a chapter's exam opens when every lesson of the chapter is complete.
- The phone already has the words: "Lesson video coming soon" in the video's place, with the recap video when one covers the lesson.

## Consequences

- Such a lesson is completed by its quiz alone. When its video arrives, who finished it stays finished.
- More lessons count towards a chapter, so a kid who had finished a chapter may see new lessons in it, and its exam asks for them too, unless it was begun.
- The panel no longer calls a missing video a reason why kids do not see a lesson; the lesson's row still shows the state of its video.
- Opening a lesson this way announces nothing (as in 0137). A new lesson published without its video is announced, as "ready" and no longer "ready to watch".
