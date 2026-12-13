# 0042 What later changes touch: question types, roles, payment, dark theme, a second language

- Status: accepted (design only; the preparation below is the only code)
- Date: 2026-12-13
- Work item: W37

## Context

The aim of the architecture is that a feature can be added or changed without touching the others. Five changes are expected after launch. This record lists what each would touch today, so the work can be planned and the code kept ready for it.

## A new question type

1. SQL: a value in the `question_type` enum (new migration), and the regenerated `database.types.ts` and `supabase/schema/public.sql`.
2. `packages/shared/src/marking`: the answer-key and answer schemas (`schemas.ts`) and the marking branch (`mark.ts`), with tests. This is the one place the rule lives.
3. `packages/shared/src/lesson-pack/question.ts`: the authored form; `docs/LESSON_PACK.md`.
4. Functions: `_shared/attempts.ts` (what a public question carries; keys never) and `_shared/learning_ports.ts` types.
5. Web `features/questions`: the form model, key fields, preview, try-it panel, filters and pack export.
6. Phone `features/assessments`: the answer input (`model/answers.ts`), the quiz and exam screens and the review item.

Preparation for later, not done now: a per-type registry in each app (`{ type, AnswerInput, ReviewLine }`) so that steps 5 and 6 add one entry instead of editing switch statements.

## A new role

1. SQL: the `app_role` enum, an `is_<role>()` helper, RLS policies on every table the role reads, `strong_session()` if the role needs the second step, and pgTAP tests for each table (who can and who cannot).
2. `packages/shared`: `ROLES`.
3. Functions: the `guard.roles` of each function the role may call.
4. Web: `src/lib/access` routes and home page (`STAFF_ROLES`, `ROUTES`, `canReach`, `homeFor`) if the role uses the panel; the navigation of `features/panel`.
5. Phone: the role gate (`features/auth/model/route.ts`, `useSessionGate`) and the inbox targets, if the role uses the phone.

## Payment

1. SQL: the existing `plans`, `subscriptions` and `entitlements` tables get their columns and policies; `can_access_lesson()` reads entitlements when `free_period` is false. A webhook function for the store, verified by signature and timestamp, writes subscriptions with the service role.
2. `packages/shared/src/api/access.ts`: `AccessFacts` gains the kid's entitlements and `canOpenLesson` answers per lesson. Callers already go through it (the phone's outline since W37), so screens do not change.
3. A `feature.payments` switch hides every entry point until it is on.
4. Phone: a `features/billing` folder for the parent (store purchase, restore), behind the switch. Web: an admin plans page. `docs/SETUP.md`: store products and keys.

## A dark theme on the phone

1. `src/ui/theme.ts` already names semantic colours; a dark palette provides the same keys.
2. Today about 45 files read `colors` as a constant inside `StyleSheet.create`. They need a theme context and a `useColors()` (or `useStyles(factory)`) hook in `src/ui`, and their style sheets built per theme. That is a mechanical change across the kit and the screens, best done in one pass per feature.
3. The gallery gets a light and a dark entry per screen, and the screenshots are checked against `docs/DESIGN.md` in both.
4. KaTeX in the WebView takes the text colour from a CSS variable set by the theme.

## A second language

1. Each app has one `strings.ts`. It becomes one file per language with the same shape (typed by the English one), chosen once at start by the device language, with English as the fallback. User messages by error code already come from it.
2. Dates and numbers already go through the device locale helpers; plural rules move to `Intl.PluralRules`.
3. Content (lessons, questions, solutions) is English data. A second language for content needs translation columns or a `locale` on content rows, the lesson pack format version 2, and the editor screens; that is a product decision of its own.
4. A right-to-left language (Arabic) also needs the layout checked with `I18nManager` on the phone and `dir` on the web.

## Preparation done in W37

- `canOpenLesson` / `accessFactsFrom` in `packages/shared/src/api/access.ts`, used by the phone's outline instead of reading `free_period` as "everything is open".
- The exam rule and the exam defaults have one source each (ADR 0040), so a per-exam or per-plan limit changes one function.

## Consequences

None of these needs a change of the folder structure. The costly one is the dark theme, because the colours are read as constants; new components should read colours through the kit rather than importing `colors` directly where they can.
