// The owner's pool sizes for content under content/ (docs/adr/0115): what a lesson quiz and a
// chapter exam show per attempt, and how many alternatives each slot needs so that the next
// attempt finds different questions. Content rules, enforced by tooling/content-check in CI for
// assessments that use slots; an assessment without slots keeps working as before.
import { attemptMarks, groupSlots, isPooled, type SlotItem, unevenSlots } from './slots.ts';

export const POOL_RULES = {
  /**
   * A lesson quiz: 10 questions a try (docs/adr/0187) from a bank of any size; 3 alternatives a
   * slot preferred, 2 the least.
   */
  quiz: { shown: 10, minAlternatives: 2, preferredAlternatives: 3 },
  /**
   * A chapter exam: 4 alternatives a slot, one for each attempt, so that all four ask different
   * questions (docs/adr/0192). Its marks, time and attempts are CHAPTER_EXAM_SIZES
   * (lesson-pack/course-rules.ts), checked by the content check.
   */
  chapterExam: { minAlternatives: 4, preferredAlternatives: 4 },
  /** A training exam has 2 attempts (docs/adr/0183). */
  trainingExam: { minAlternatives: 2, preferredAlternatives: 2 },
} as const;

export type PoolKind = keyof typeof POOL_RULES;

const NAMES: Record<PoolKind, string> = {
  quiz: 'quiz',
  chapterExam: 'chapter exam',
  trainingExam: 'training exam',
};

export interface PoolReport {
  /** True when some slot has alternatives. */
  pooled: boolean;
  slots: number;
  /** Marks of one attempt. */
  marks: number;
  /** Failures: the pool cannot keep its promise. */
  problems: string[];
  /** Below the preferred size, not a failure. */
  warnings: string[];
}

/**
 * Checks one assessment's items against its pool rule. Slots must have equal marks wherever they
 * are; the sizes apply only once the assessment uses slots.
 */
export function poolReport(items: readonly SlotItem[], kind: PoolKind): PoolReport {
  const rule = POOL_RULES[kind];
  const slots = groupSlots(items);
  const pooled = isPooled(items);
  const problems = unevenSlots(items).map(
    (n) => `slot ${n}: its questions carry different marks; every alternative carries the same`,
  );
  const warnings: string[] = [];
  if (pooled) {
    for (const slot of slots) {
      const name = slot[0]?.slot == null ? `"${slot[0]?.id}"` : `slot ${slot[0].slot}`;
      // A quiz always shows its full number of questions, so one whose bank is small may hold a
      // question without an alternative; it is a mistake only where another slot has one to give.
      const marks = slot[0]?.marks;
      const spare = slots.some(
        (s) => s[0]?.marks === marks && s.length > rule.minAlternatives && s !== slot,
      );
      if (slot.length < rule.minAlternatives && (kind !== 'quiz' || spare))
        problems.push(
          `${name} has ${slot.length} question(s); a ${NAMES[kind]} slot needs at least ${rule.minAlternatives}`,
        );
      else if (slot.length < rule.preferredAlternatives)
        warnings.push(
          `${name} has ${slot.length} questions; ${rule.preferredAlternatives} preferred`,
        );
    }
  }
  const due = Math.min(POOL_RULES.quiz.shown, items.length);
  if (kind === 'quiz' && slots.length !== due)
    problems.push(`the quiz shows ${slots.length} questions a try; it must show ${due}`);
  return { pooled, slots: slots.length, marks: attemptMarks(items), problems, warnings };
}
