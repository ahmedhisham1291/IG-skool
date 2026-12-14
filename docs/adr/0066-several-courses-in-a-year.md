# 0066 Several courses in one school year from content/

- Status: accepted
- Date: 2026-12-14
- Work item: W66b

## Context

The owner decided that Year 9 holds two courses: its own Year 9 course and a bridging course to
Year 10. The data model already allows several subjects per year (a year's course is data,
CLAUDE.md). The publishing tool made exactly one subject per year: every unit folder of
`content/year-<n>/` went into the subject named for that year in
`tooling/content-publish/config.json`. A lesson's identity on a project is its folder key
`year-<n>/<unit>/<lesson>` (`content_sources.source_key`), and the same three-part key is fixed
in the request schema, the narration hand-over table (`content_narration_sources`), the kept
recordings (`<key>/<hash>.mp3`), the copy to production and the lab slugs (`y<n>-<lesson>`).

Options:

1. An extra folder level for extra courses (`year-9/<course>/<unit>/<lesson>`). Four-part keys:
   every place above changes, and a check constraint needs a migration.
2. A separate top folder per course (`year-9-bridging/`). Breaks the `year-<n>` rule everywhere.
3. A per-year manifest that assigns some unit folders to an extra course. Folders and keys stay
   as they are.

## Decision

Option 3. `content/year-<n>/courses.json` (optional) lists the year's **extra** courses:

```json
{
  "format": "ig-skool/year-courses",
  "version": 1,
  "courses": [
    { "slug": "bridging-to-year-10", "title": "Bridging to Year 10", "position": 4,
      "units": ["20-bridging-number", "21-bridging-algebra"] }
  ]
}
```

- A unit folder listed there goes into that course's subject; every other unit folder goes into
  the year's main course from `config.json`, exactly as before. Without the file nothing changes.
- The import request of a main-course lesson is byte for byte what it was, so its pack hash, and
  with it every published lesson, is unchanged. An extra course's request carries its slug, title
  and (optional) position; the subject is made unpublished on its first import and published with
  its first lesson, like the main subject.
- The schema (`yearCoursesSchema`, `parseYearCourses`) is in packages/shared. A unit in two
  courses, a slug twice, a unit folder that does not exist or an extra course with the main
  course's slug stops the run before anything is sent.
- Each run logs one `publish.course year=<n> subject=<slug> title="..." main|extra lessons=<k>`
  line, also in a dry run.

## Consequences

- Keys, labs, narration and the copy to production need no change. Lesson folder names must be
  unique within a year (lab slugs are `y<n>-<lesson folder>`; the labs check already refuses a
  slug twice), so bridging lessons get their own names (`b1-1-...`).
- A unit's course is fixed once it is published: moving a listed unit to another course later
  does not move lessons already imported (the pipeline updates a known lesson in place). Moving
  one is a panel job.
- The phone app already heads each subject with its title when a kid has more than one; the
  progress screens of parents and teachers list the sections of both courses in one list.
