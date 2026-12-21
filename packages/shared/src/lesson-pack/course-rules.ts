// The owner's rules for the lessons under content/ (docs/CONTENT_AGENT_BRIEF.md): every lesson's
// exam totals 30 marks, and its quiz and its exam each hold at least 10 questions. They are
// content rules, not schema rules: a pack imported in the panel may differ. The content check
// (tooling/content-check) enforces them in CI.

/** Marks a lesson exam under content/ totals, exactly. */
export const LESSON_EXAM_MARKS = 30;
/** Fewest questions in a lesson's quiz and in its exam. */
export const LESSON_ASSESSMENT_MIN_QUESTIONS = 10;
/**
 * Fewest quiz questions a one-topic lesson under content/ needs (docs/adr/0112); a new lesson aims
 * for 8. A lesson coming soon (`coming_soon`, docs/adr/0117) has no quiz until it reaches this.
 */
export const LESSON_MIN_QUIZ = 3;
/**
 * The units a child types for a money answer (docs/CONTENT_AGENT_BRIEF.md): a key under content/
 * that lists any of them lists them all, so "3000 pounds", "£3000" and "3000 LE" are each marked
 * right. The content check (tooling/content-check/keys.mjs) enforces it.
 */
export const MONEY_UNITS = ['pounds', 'EGP', 'LE', '£', 'L.E.', 'L.E', 'egyptian pounds'] as const;
