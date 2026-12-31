// Help on a quiz question before it is answered (docs/adr/0173). Runs on the server, which holds the key.
import { exactKeySchema, mcqKeySchema, numericKeySchema } from '../marking/index.ts';
import { helpFromSolution } from './solution.ts';

export { helpFromSolution } from './solution.ts';

export interface HelpQuestion {
  question_id: string;
  type: 'mcq' | 'numeric' | 'exact';
  stem_md: string;
  /** The ids of the options of a multiple choice question. */
  options: readonly string[];
}

export interface QuestionHelp {
  /** One or two texts, each longer than the one before; none for multiple choice. */
  steps: string[];
  /** Wrong options to cross out. */
  removed: string[];
}

/** The same number for the same text, spread out: which wrong options go may not change per call. */
function hash(text: string): number {
  let h = 2166136261;
  for (const c of text) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0;
  return h;
}

/** Leaves the right option and one wrong one. Of two options nothing can go. */
export function wrongOptions(q: HelpQuestion, correct: string): string[] {
  const wrong = q.options.filter((id) => id !== correct);
  if (wrong.length === q.options.length) return [];
  return wrong
    .sort((a, b) => hash(`${q.question_id}:${a}`) - hash(`${q.question_id}:${b}`))
    .slice(1);
}

/** What can be told without the answer; nothing for a key that does not read. */
export function questionHelp(q: HelpQuestion, answerKey: unknown, solution: string): QuestionHelp {
  if (q.type === 'mcq') {
    const key = mcqKeySchema.safeParse(answerKey);
    return { steps: [], removed: key.success ? wrongOptions(q, key.data.correct) : [] };
  }
  const text = { stem_md: q.stem_md, solution_md: solution };
  if (q.type === 'numeric') {
    const key = numericKeySchema.safeParse(answerKey);
    const steps = key.success ? helpFromSolution(text, { type: 'numeric', key: key.data }) : [];
    return { steps, removed: [] };
  }
  const key = exactKeySchema.safeParse(answerKey);
  return {
    steps: key.success ? helpFromSolution(text, { type: 'exact', key: key.data }) : [],
    removed: [],
  };
}
