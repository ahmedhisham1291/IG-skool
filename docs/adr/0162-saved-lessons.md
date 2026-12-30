# 0162 Saved lessons

- Status: accepted
- Date: 2026-12-30
- Work item: W442

## Decision

- A bookmark beside a lesson's title keeps the lesson on the kid's own list; a line on the kid's home opens it, only while something is on it.
- The list is `saved_lessons` on the server, so it is the same after a new sign-in or on another phone. The phone writes it straight through RLS, with no Edge Function: it is no result and gives no right, a kid writes only which lesson, only for themselves and only a lesson that is live, so the list is never longer than the content.
- Nobody but the kid reads it. A parent sees progress, not what a child marked.
- A saved lesson that is hidden later leaves the screen and stays in the table, so it is back with the lesson.

## Consequences

- One more table to delete with a kid: it follows the profile by its foreign key.
