# Design

Read this before building any screen or component. It applies to the phone app and to the web panel.

## The idea

A precise drawing instrument. Mathematics is done with ink, paper, a ruler and a compass, and the app looks like those tools: navy ink on cool paper, fine lines, one brass accent, a lot of space. It is elegant because nothing is extra, and easy because every screen has one clear next step.

The users are students of about 11 to 18 (Year 7 to Year 12) and the parents who choose a premium service for them. Friendly, never childish. Confident, never loud.

## Colour

Components use token names, never a hex value. The values here are the light theme; the dark theme gives the same names its own (`darkColors` in `apps/mobile/src/ui/theme.ts`, docs/adr/0166), and a test keeps AA contrast in both.

| Token | Hex | Use |
| --- | --- | --- |
| `ink` | `#0F2542` | Brand navy: titles and text, primary buttons, dark surfaces |
| `ink-deep` | `#0A1A30` | Pressed state of ink, the darkest surface |
| `paper` | `#F5F7FA` | App background |
| `surface` | `#FFFFFF` | Cards, sheets, inputs |
| `line` | `#DCE2EA` | Hairlines and borders |
| `text-muted` | `#51607A` | Secondary text |
| `brass` | `#C9A35B` | The accent: the arc, achievements, the active tab mark. As text only on ink |
| `brass-deep` | `#8A6A24` | Brass-coloured text and icons on light surfaces |
| `brass-soft` | `#FAF4E6` | Behind a revision card's formula box, with a brass hairline; its text is `ink` (14:1). The card's "Watch out" is `danger-soft` with a 3-point `danger` side line, its heading `danger` (4.5:1) |
| `highlight-surface` | `#EAD9B4` | A highlighted card ("Master My Mistakes", the chapter exam), with a brass hairline and a brass disc; its text is `ink`. Dark theme: `#4A3D20` |
| `highlight-sky-surface` | `#D6EBF8` | The second highlighted card (the chapter lab), with a sky hairline and a sky disc; its text is `ink`. Dark theme: `#183F60` |
| `sky` | `#3498DB` | Information and links on ink, the timer arc |
| `sky-deep` | `#1C6FB7` | Links and information on light surfaces |
| `success`, `success-soft` | `#0E7A5B`, `#E3F6EF` | Correct, done. On ink use `#6EE7B7` |
| `danger`, `danger-soft` | `#C23B3B`, `#FBEAEA` | Errors, destructive actions. On ink use `#FF8585` |

Question figures ([ADR 0135](adr/0135-question-figures-as-data.md)) use these tokens beside the ones above:

| Token | Hex | Use |
| --- | --- | --- |
| `figure-fill-1` | `#E4EBF3` | Soft ink: shapes, faces, histogram bars, the third sector or series |
| `figure-fill-2` | `#EAD9B4` | Brass: the second sector or series, an image, a cross-section |
| `figure-fill-3` | `#A9C3DD` | Blue: the first sector or series, shaded parts |
| `figure-fill-4` | `#C3CBD6` | Grey: the fourth sector or series |
| `figure-fill-5` | `#F0F3F7` | The heads of a table, the fifth sector |
| `figure-rule` | `#A9B5C6` | The rules of a table |
| `figure-accent` | `#8A6A24` | The second line colour. It is `brass-deep`: `brass` on white is 2.4:1, below the 3:1 a line needs |

Their other lines and letters are `ink`, `text-muted`, `line` (the squares of a grid) and `sky-deep`. Every part of a chart or a shape has an `ink` outline, so no part is told by its colour alone.

Rules:

- Text is `ink`, never pure black.
- One accent, brass, and little of it. Sky and the state colours carry meaning, never decoration.
- No gradients, no glass blur, no coloured backgrounds behind whole sections.
- Every text and icon pair meets WCAG AA.

## Type

Two families. Jost, a geometric face built from circles and straight lines, is the voice: titles, numbers and buttons. Inter is for reading and data.

| Role | Face | Size / line on the phone | Weight |
| --- | --- | --- | --- |
| Display | Jost | 34 / 40 | 500 |
| Title | Jost | 26 / 32 | 500 |
| Heading | Jost | 20 / 26 | 500 |
| Numeral | Jost, tabular figures | 44 / 48 | 500 |
| Button | Jost | 17 / 24 | 500 |
| Body large | Inter | 17 / 26 | 400 |
| Body | Inter | 15 / 22 | 400 |
| Label | Inter | 13 / 18 | 500 |
| Caption | Inter | 12 / 16 | 400 |

Web panel: Title 28 / 36, Heading 20 / 28, Body 14 / 22, table text 13 / 20.

Rules:

- Sentence case everywhere. No all-caps labels, no letter-spaced small headings, no weight above 600.
- Tabular figures for grades, timers and table columns.
- Letters that stand for numbers on a question's figure are Inter Italic, bundled like the others. Nothing else is italic.
- Lesson notes keep lines under 70 characters. Maths is set by KaTeX at the size of the text around it.
- Text follows the device size setting up to 200% without clipping or overlap.

## Space and shape

- A 4-point grid. Screen side padding 24, 32 between sections, 12 between related items, 16 inside rows.
- Radius grows with size: inputs and buttons 14, cards 20, sheets 28, chips fully round.
- Structure comes from hairlines (1 point, `line`) and space, not from shadows. Cards have a hairline and no shadow.
- One elevation only, for layers that float (sheet, menu, toast): shadow of `ink` at 14%, offset 12, blur 32.
- Tap targets are at least 44 points; primary buttons are 52 high and as wide as the content column.
- Lists are rows separated by hairlines. Do not chop a screen into a grid of identical cards.
- Icons: Lucide, 1.5 stroke, 24 points, `ink` or `text-muted`.

## The signature: the arc

Progress, timers and grades are drawn the way a compass draws: a thin arc with a point at its end.

- A 3-point `brass` stroke on a 1-point `line` track, starting at 12 o'clock, with a small filled dot at the moving end.
- Lesson and section progress use brass. The exam timer uses `sky`, and `danger` in the last minute. A grade shows the number in the Numeral style inside the arc.
- When a lesson is completed the arc closes once, over 600 ms, and the dot settles. That is the only celebration: no confetti, no badges raining.
- Ink surfaces that lead a screen (the kid's Continue card, the sign-in header, the result screen) carry faint construction lines: circles and tangents, 1 point, white at 6%. Never on light surfaces.

## The mark

An integral sign cut like a blade, which also reads as the S of Skool, with a pearl on an orbit around it: maths and science in one sign ([ADR 0152](adr/0152-new-brand-mark.md)). The arc stays the signature for progress, timers and grades; it is no longer the logo.

- **In 3D** (gold and pearl on midnight blue `#011338`): the app icon, the splash (on `ink`) and the store pictures, and nowhere else. It is the one place with gradients.
- **Flat** (`BRAND_MARK` in `packages/shared`): everywhere inside the apps, on the website and in the favicon. On `ink`: blade and orbit `brass`, the lit side `brass-soft`, the pearl white. On light surfaces: `brass-deep`, `brass` and `ink`.
- Beside the name it is 40 high with 12 between them. Never smaller than 16, never turned, recoloured or given a shadow.

## Layout

Left aligned. A large title at the top left, then the one thing the user came for.

```
 Good evening, Omar                 Title
┌──────────────────────────────┐
│ Area of a circle          ◔  │    ink card, construction lines,
│ Continue at 3:12             │    brass arc, white button
│ [ Continue lesson ]          │
└──────────────────────────────┘
 Sections                           Heading
 Number               7 of 12  ◔    rows with hairlines
 ─────────────────────────────
 Algebra              2 of 15  ◔
 ─────────────────────────────
 Learn   Progress   Inbox   Me      tabs: icon and label
```

- One primary action per screen: a full-width button, `ink` with a white label (white with an `ink` label on ink surfaces). Secondary actions are outlined, third-level actions are text in `sky-deep`.
- Lesson screen: the video edge to edge at the top, the title, then one segmented control (Notes, Quiz, Exam, Files).
- A question's figure stands in a white card that reaches 12 into the side padding, so that the drawing has the whole column. A tap opens it full screen, where two buttons enlarge it up to three times. Its texts follow the device size up to 160%; above that, full screen makes them larger.
- Parent and teacher screens lead with a short summary, then rows or a table.
- Web panel: an `ink` sidebar 248 wide, content on `paper`, tables with hairline rows 44 high and a sticky header, forms in one column up to 640 wide. Brass marks only the active item of the sidebar.

## Motion and touch

- 180 ms for presses and toggles, 260 ms for screens and sheets, ease out. Motion answers an action; nothing loops and nothing moves by itself except the arc, once per visit.
- Reduce Motion turns the arc drawing and the transitions into a cross-fade.
- Haptics: light on selection, success on a correct answer or a completed lesson, warning on a wrong answer. None while scrolling.

## States

- Loading: skeletons in the shape of the content. A spinner appears only inside a button.
- Empty: one sentence and one action.
- Error: what happened, what to do, and Retry. Never a raw code or a stack trace. No connection is its own state.

## Words

- Plain words, sentence case, no exclamation marks, no emoji.
- A button names what it does: "Start exam", "Save changes", "Send code". The action keeps its name through the flow: "Publish" ends in "Published".
- Errors state the problem and the fix: "That code has expired. Send a new one."
- Numbers come with units. Dates read "6 Dec" and "Sunday 18:00".
- A path, such as a subject and its section, reads "Mathematics › Mensuration". Facts are joined with plain words and commas, never with middle dots.

## Ease of use

- A kid reaches the next lesson video within two taps of opening the app.
- Tabs show an icon and a label, four at most. Kid: Learn, Progress, Inbox, Me. Parent: Family, Inbox, Settings. Teacher: Classes, Inbox, Me.
- Forms: one column, label above the field, checked when the field is left, message under the field, nothing typed is lost on an error, the right keyboard and autofill hints on every field. Code fields accept paste and the system's code suggestion.
- A destructive action asks once, names the thing, and can be cancelled.
- Every control has an accessibility label and every screen works with a screen reader.
- No dead ends: an empty or failed screen always offers the next step.

## Gallery and screenshots

Each app has a development gallery that shows every component and every screen state with mock data, and a `screenshots` script that captures it. A screen is finished when its picture has been looked at next to this file.
