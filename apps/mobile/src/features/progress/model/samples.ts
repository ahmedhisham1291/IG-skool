// For the gallery and the tests: two chapters of the sample outline finished, one with a good exam.
import { learnSamples, type Outline } from '@/features/learn';

export function sampleBadgeOutline(): Outline {
  const outline = learnSamples.sampleOutline();
  return {
    ...outline,
    books: outline.books.map((book, b) => ({
      ...book,
      sections: book.sections.map((section, i) =>
        b === 0 && i < 2
          ? {
              ...section,
              lessonsCompleted: section.lessonsTotal,
              avgGradePct: i === 0 ? 85 : 60,
              lessons: section.lessons.map((lesson) => ({
                ...lesson,
                completedAt: lesson.completedAt ?? '2026-12-20T15:00:00Z',
              })),
            }
          : section,
      ),
    })),
  };
}
