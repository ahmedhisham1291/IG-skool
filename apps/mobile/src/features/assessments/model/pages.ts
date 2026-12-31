// A long review is read in pages, like a printed report: each question draws its maths in web
// views of its own, and some hundred of them at once are too much for a small phone.
export const QUESTIONS_PER_PAGE = 5;

export function pageCount(questions: number): number {
  return Math.max(1, Math.ceil(questions / QUESTIONS_PER_PAGE));
}

/** The questions of a page (from 0); a page past the end shows the last one. */
export function pageOf<T>(questions: readonly T[], page: number): T[] {
  const at = Math.min(Math.max(0, page), pageCount(questions.length) - 1) * QUESTIONS_PER_PAGE;
  return questions.slice(at, at + QUESTIONS_PER_PAGE);
}

export function pageWith(index: number): number {
  return Math.floor(index / QUESTIONS_PER_PAGE);
}
