// Finding a lesson by its words (docs/adr/0161): over the outline the phone already has, so it answers
// while typing and without a connection.
import type { Outline, OutlineLesson, OutlineSection } from './outline';

export interface LessonHit {
  lesson: OutlineLesson;
  section: OutlineSection;
  book: string;
}

/** Most lines shown; past it, one more word finds the lesson sooner than scrolling. */
export const MAX_HITS = 30;

/** Lower case, no accents, and only letters, digits and single spaces. */
export function plainWords(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

/** 3: the title begins with it. 2: every word begins one of the title. 1: with the chapter's help. */
function score(query: string, title: string, chapter: string): number {
  if (title.startsWith(query)) return 3;
  const begins = (text: string, word: string) => ` ${text}`.includes(` ${word}`);
  const words = query.split(' ');
  if (words.every((w) => begins(title, w))) return 2;
  return words.every((w) => begins(title, w) || begins(chapter, w)) ? 1 : 0;
}

/** The lessons and recaps every typed word fits, best first, then in the order of the books. */
export function findLessons(outline: Outline, typed: string): LessonHit[] {
  const query = plainWords(typed);
  if (query === '') return [];
  const hits: (LessonHit & { score: number })[] = [];
  const seen = new Set<string>();
  for (const book of outline.books) {
    for (const section of book.sections) {
      const chapter = plainWords(section.title);
      for (const lesson of section.lessons) {
        // A lesson may be placed in more than one chapter: its first place is enough.
        if (seen.has(lesson.id)) continue;
        const found = score(query, plainWords(lesson.title), chapter);
        if (found === 0) continue;
        seen.add(lesson.id);
        hits.push({ lesson, section, book: book.title, score: found });
      }
    }
  }
  return hits.sort((a, b) => b.score - a.score).slice(0, MAX_HITS);
}
