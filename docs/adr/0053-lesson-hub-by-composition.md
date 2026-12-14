# 0053 The lesson page is a hub composed by its routes

- Status: accepted
- Date: 2026-12-14
- Work item: W51

## Context

The panel's lesson page showed only the title, the notes and the video. The lesson's quiz and exam lived in the Questions area and its files in the Attachments area, and the lesson page did not link to them. Each of those parts belongs to a different feature (content, video, questions, attachments), and the architecture rules say that a feature never imports another feature's inner files.

## Decision

The lesson page becomes one hub with a section per part of the lesson: Overview (title, summary, lab choice and notes), Video, Quiz, Exam, Lab and Files.

- Each section has its own address under the lesson (`/admin/content/lessons/<id>/quiz` and so on; the overview is the lesson's own address), shown as link tabs under the title (`ui/link-tabs`, as on the Questions page). A reload or a shared link opens the same section, each view reads only the data it shows, and each has one clear next step.
- The hub is composed by the route files. The content feature owns the frame (`LessonHubScreen`: header, state, section links) and takes the section's panel as `children`. Each feature exports a lesson-scoped panel from its `index.ts`: `VideoPanel` (video), `LessonAssessmentPanel` with `getLessonAssessment` (questions), `LessonFilesPanel` with the existing admin read and removal (attachments), `LessonLabPanel` (content). The route reads through each feature's `api/queries.ts` and passes data and actions as props (docs/adr/0041).
- Editing stays where it is. The Quiz and Exam sections show the lesson's assessment and lead to the existing builder, or to a new one already attached to the lesson (`?lesson=<id>&kind=`); the builder links back to the lesson. The Questions and Attachments areas stay as they are.
- Permissions do not change. The Files section is shown on the same rule as the admins' attachments area (`canReach`), its page calls `requireRole(['admin'])` again, and its read and removal are the admin-only ones that already existed.

## Options considered

- One lesson screen that imports the other features' screens: breaks the feature boundaries and makes content depend on everything.
- Tabs switched in the browser on one page: every section's data would load on every visit, and a section could not be linked to.
- A layout for the sections: the overview's header carries the editor's save actions and live state, so it would have to move into the form; separate pages that share `LessonHubScreen` keep the editor as it was.

## Consequences

A new part of a lesson is a new section name in `model/lesson-hub.ts`, a panel in the owning feature and a small route file. There is no way yet to add a file for everyone on a lesson from the panel (the server allows admins and editors to); the Files section lists and removes, and links to the Attachments area.

Update (W52): the Files section now adds a file or a link for everyone on the lesson. It reuses the teachers' dialog and the same calls to attachment-url (`api/add.ts`), bound to the lesson instead of a class (`model/add.ts`). It stays admin-only like the rest of the section, although attachment-url would also let an editor add for a whole lesson: editors do not see the Files section, and opening it to them is a separate decision. No migration: `attachment_may_add()` already allows admins to add for everyone, the bucket is reached only through the function's signed links, and `attachment_may_read()` already gives lesson-wide rows to the kids of the lesson's year on a live lesson.
