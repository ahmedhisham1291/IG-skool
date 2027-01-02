import type { ChapterMistakesRow, PlacementChapterRow } from '@ig-skool/shared';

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
  book: 'Level 8',
  is_correct: right as boolean,
}));

/** Mistakes in two books, for the galleries and the tests. */
export const mistakeChaptersSample: ChapterMistakesRow[] = [
  { book: 'Level 7', at: 3, title: 'Place value and rounding', mistakes: 1 },
  { book: 'Level 8', at: 101, title: 'Integers', mistakes: 4 },
  { book: 'Level 8', at: 105, title: 'Angles and constructions', mistakes: 7 },
].map(({ book, at, title, mistakes }) => ({
  section_id: `50000000-0000-4000-8000-000000000${String(at).padStart(3, '0')}`,
  section_title: title,
  section_position: at,
  book,
  mistakes,
}));
