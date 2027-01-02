// The books a placement test can be taken of (docs/adr/0176, 0203), the kid's own year first. Pure.
import { inYearOrder, type Outline, type OutlineLesson } from './outline';

/** With fewer chapters to ask about, a test says too little about where to begin. */
export const MIN_PLACEMENT_CHAPTERS = 5;

export interface PlacementBook {
  title: string;
  /** The chapters with a lesson to open: the test asks one question of each. */
  chapters: number;
}

const asks = (sectionId: string) => (l: OutlineLesson) =>
  // The server draws from the lessons of the chapter itself, not from the ones placed in it.
  l.sectionId === sectionId && l.kind === 'lesson' && !l.comingSoon && l.state !== 'locked';

export function placementBooks(outline: Outline): PlacementBook[] {
  return inYearOrder(outline.books, outline.schoolYear)
    .map((book) => ({
      title: book.title,
      chapters: book.sections.filter((s) => s.lessons.some(asks(s.id))).length,
    }))
    .filter((book) => book.chapters >= MIN_PLACEMENT_CHAPTERS);
}
