// The owner's rules for the lessons under content/ (docs/adr/0112, docs/CONTENT_AGENT_BRIEF.md):
// a one-topic lesson has a quiz of at least LESSON_MIN_QUIZ questions and no exam; a chapter has at
// most one exam, its unit-test.json, of one of the CHAPTER_EXAM_SIZES. They are content rules, not
// schema rules: a pack imported in the panel may differ. The content check (tooling/content-check)
// enforces them in CI, and tooling/lesson-map builds with them.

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
/**
 * The sizes of a chapter exam (CLAUDE.md, Product rules), biggest first: marks a try (one question
 * per slot), time limit and attempts. A chapter's unit-test.json is exactly one of them, so none is
 * below 30 marks. The content check enforces it.
 */
export const CHAPTER_EXAM_SIZES = [
  { marks: 40, time_limit_s: 45 * 60, max_attempts: 2 },
  { marks: 30, time_limit_s: 35 * 60, max_attempts: 2 },
] as const;
/** The one size of a training exam (docs/adr/0183): the owner gives it more time to type answers. */
export const TRAINING_EXAM_SIZE = { marks: 40, time_limit_s: 50 * 60, max_attempts: 2 } as const;
