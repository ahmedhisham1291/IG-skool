# Lesson pack

A lesson pack is one JSON file that holds a lesson, its questions with their answer keys and
worked solutions, its quiz and its exam. Lessons can be written as files, checked in review, and
imported in the web panel (Questions, Lesson packs). Any lesson can be exported in the same
shape.

The schema is `lessonPackSchema` in `packages/shared/src/lesson-pack`; `parseLessonPack(text)`
reads a file and lists every problem with its place in the file. The complete example below is
read by the tests (`pack.test.ts`), so it always passes the schema.

A pack holds answer keys and solutions. Treat the file like the question bank itself: share it
only with editors.

## Shape

| Field             | Type                        | Rules                                                                                                                |
| ----------------- | --------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| `format`          | `"ig-skool/lesson-pack"`    | Required, exactly this text.                                                                                         |
| `version`         | `1`                         | Required. A later format gets a new number.                                                                          |
| `lesson.title`    | text                        | 1 to 160 characters.                                                                                                 |
| `lesson.summary`  | text                        | Up to 500 characters. Optional.                                                                                      |
| `lesson.notes_md` | Markdown with `$...$` LaTeX | Up to 100 000 characters. Optional.                                                                                  |
| `lesson.lab_slug` | text                        | Optional. The interactive lab bundled with the apps: `y<year>-<lesson folder>`, such as `y8-1-3-square-cube-roots` (docs/adr/0034). |
| `questions`       | list                        | 1 to 200 questions (below).                                                                                          |
| `quiz`            | object                      | Optional: `title` and `questions`, a list of `{ "ref", "marks"? }`.                                                  |
| `exam`            | object                      | Optional: `title`, `time_limit_s` (60 to 14 400) and `max_attempts` (1 to 10), each left out to use the admin's default from the settings (20 minutes and 2 attempts until changed), and `questions`. |

Unknown fields are refused everywhere, so a typing mistake is reported instead of ignored.

### A question

| Field         | Type                              | Rules                                                                                                                                                                                                                             |
| ------------- | --------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `ref`         | text                              | The question's name inside this file, used by the quiz and the exam: 1 to 40 lower-case letters, digits, `-` and `_`. Unique in the file.                                                                                         |
| `type`        | `"mcq"`, `"numeric"` or `"exact"` |                                                                                                                                                                                                                                   |
| `stem_md`     | Markdown with LaTeX               | 1 to 10 000 characters.                                                                                                                                                                                                           |
| `options`     | list of `{ "id", "text_md" }`     | Multiple choice only: 2 to 8 options with unique ids. Leave out for the other types.                                                                                                                                              |
| `answer_key`  | object                            | The key of the marking engine for the type (`packages/shared/src/marking/README.md`): `{ "correct": "b" }`, `{ "value": 12.6, "sig_figs": 3 }` or `{ "accepted": ["25pi"] }`. A multiple-choice key must name one of the options. |
| `solution_md` | Markdown with LaTeX               | The worked solution, up to 10 000 characters. Optional.                                                                                                                                                                           |
| `marks`       | whole number                      | 1 to 100, default 1.                                                                                                                                                                                                              |
| `calculator`  | true or false                     | Whether a calculator is allowed. Default true.                                                                                                                                                                                    |
| `tags`        | list of text                      | Up to 12; lower-case letters, digits, spaces and hyphens. Default none.                                                                                                                                                           |

In the quiz and the exam, `marks` is the mark for the question in that assessment; left out, the
question's own `marks` is used. A question may be in the quiz or in the exam, not in both: the
quiz shows its solution after each try, which would give the exam's answer away (the database
refuses it). A question in neither is only added to the bank.

## Importing

Import creates a new draft lesson at the end of the chosen section, every question of the pack as
a new question in the bank, and the quiz and the exam unpublished. Nothing is changed if any part
fails. Publish the lesson and its quiz and exam when they have been checked.

## What a pack leaves out

- Question images. Add them in the question editor after the import.
- The lab page itself. A pack only names a lab by `lab_slug`; the page ships with the apps from
  `content/<year>/<unit>/<lesson>/lab.html`.
- The video, captions and attachments of a lesson.
- Ids: they are made by the database on import, so the same pack can be imported twice.

## Complete example

```json
{
  "format": "ig-skool/lesson-pack",
  "version": 1,
  "lesson": {
    "title": "Area of a circle",
    "summary": "Use $A = \\pi r^2$ and give answers in terms of $\\pi$ or to 3 significant figures.",
    "notes_md": "## The formula\n\nThe area of a circle of radius $r$ is $A = \\pi r^2$.\n\nKeep $\\pi$ in the answer when the question says *in terms of* $\\pi$."
  },
  "questions": [
    {
      "ref": "area-formula",
      "type": "mcq",
      "stem_md": "Which formula gives the area of a circle of radius $r$?",
      "options": [
        { "id": "a", "text_md": "$2\\pi r$" },
        { "id": "b", "text_md": "$\\pi r^2$" },
        { "id": "c", "text_md": "$\\pi d$" },
        { "id": "d", "text_md": "$2\\pi r^2$" }
      ],
      "answer_key": { "correct": "b" },
      "solution_md": "The area is $\\pi r^2$. $2\\pi r$ and $\\pi d$ give the circumference.",
      "marks": 1,
      "calculator": false,
      "tags": ["circles", "mensuration"]
    },
    {
      "ref": "area-in-pi",
      "type": "exact",
      "stem_md": "A circle has radius $5$ cm. Find its area in terms of $\\pi$.",
      "answer_key": { "accepted": ["25pi"], "units": ["cm^2"] },
      "solution_md": "$A = \\pi \\times 5^2 = 25\\pi$ cm$^2$.",
      "marks": 2,
      "calculator": false,
      "tags": ["circles"]
    },
    {
      "ref": "area-3sf",
      "type": "numeric",
      "stem_md": "A circle has diameter $9$ cm. Find its area, correct to 3 significant figures.",
      "answer_key": { "value": 63.6172512, "sig_figs": 3, "units": ["cm^2"] },
      "solution_md": "$r = 4.5$, so $A = \\pi \\times 4.5^2 = 63.617\\ldots$, which is $63.6$ cm$^2$ to 3 s.f.",
      "marks": 2,
      "calculator": true,
      "tags": ["circles", "rounding"]
    },
    {
      "ref": "radius-from-area",
      "type": "numeric",
      "stem_md": "A circle has area $50$ cm$^2$. Find its radius, correct to 2 decimal places.",
      "answer_key": { "value": 3.9894228, "decimal_places": 2, "units": ["cm"] },
      "solution_md": "$r = \\sqrt{\\dfrac{50}{\\pi}} = 3.989\\ldots$, which is $3.99$ cm.",
      "marks": 3,
      "tags": ["circles"]
    }
  ],
  "quiz": {
    "title": "Area of a circle: practice",
    "questions": [{ "ref": "area-formula" }]
  },
  "exam": {
    "title": "Area of a circle: exam",
    "time_limit_s": 900,
    "max_attempts": 2,
    "questions": [
      { "ref": "area-in-pi", "marks": 2 },
      { "ref": "area-3sf" },
      { "ref": "radius-from-area", "marks": 4 }
    ]
  }
}
```
