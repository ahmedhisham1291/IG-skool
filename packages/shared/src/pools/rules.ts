// The owner's pool sizes for content under content/ (docs/adr/0115): what a lesson quiz and a
// chapter exam show per attempt, and how many alternatives each slot needs so that the next
// attempt finds different questions. Content rules, enforced by tooling/content-check in CI for
// assessments that use slots; an assessment without slots keeps working as before.
import { attemptMarks, groupSlots, isPooled, type SlotItem, unevenSlots } from './slots.ts';

export const POOL_RULES = {
  /** A lesson quiz: 8 questions a try; 3 alternatives a slot preferred, 2 the least. */
  quiz: { shown: 8, minAlternatives: 2, preferredAlternatives: 3 },
  /** A chapter exam: 40 marks, 45 minutes, 2 attempts; 2 alternatives a slot, so both differ. */
  chapterExam: {
    marks: 40,
    time_limit_s: 45 * 60,
    max_attempts: 2,
    minAlternatives: 2,
    preferredAlternatives: 2,
  },
} as const;

export type PoolKind = keyof typeof POOL_RULES;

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
      if (slot.length < rule.minAlternatives)
        problems.push(
          `${name} has ${slot.length} question(s); a ${kind === 'quiz' ? 'quiz' : 'chapter exam'} slot needs at least ${rule.minAlternatives}`,
        );
      else if (slot.length < rule.preferredAlternatives)
        warnings.push(
          `${name} has ${slot.length} questions; ${rule.preferredAlternatives} preferred`,
        );
    }
    if (kind === 'quiz' && slots.length !== POOL_RULES.quiz.shown)
      warnings.push(
        `the quiz shows ${slots.length} questions a try; ${POOL_RULES.quiz.shown} preferred`,
      );
    if (kind === 'chapterExam' && attemptMarks(items) !== POOL_RULES.chapterExam.marks)
      warnings.push(
        `the chapter exam totals ${attemptMarks(items)} marks a try; ${POOL_RULES.chapterExam.marks} preferred`,
      );
  }
  return { pooled, slots: slots.length, marks: attemptMarks(items), problems, warnings };
}
