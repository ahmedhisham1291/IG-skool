import type { PlacementChapterRow } from '@ig-skool/shared';

/** A finished placement test, for the gallery and the tests. */
export const placementSample: PlacementChapterRow[] = [
  ['Integers', true],
  ['Expressions, formulae and equations', false],
  ['Place value and rounding', true],
  ['Decimals', true],
  ['Angles and constructions', false],
].map(([title, right], i) => ({
  section_id: `50000000-0000-4000-8000-00000000000${i}`,
  section_title: title as string,
  section_position: 100 + i + 1,
  book: 'Learner 8',
  is_correct: right as boolean,
}));
