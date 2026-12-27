// The sample questions with figures: a worked example of each of the 24 kinds, written by a test of
// the shared package from docs/question-figures/examples.json.
import { attemptQuestion, clientFigureSchema } from '@ig-skool/shared';
import samples from '@ig-skool/shared/samples/question-figures.json';

export const sampleFigures = samples.map((sample) => ({
  kind: sample.kind,
  question: attemptQuestion.parse(sample.question),
  solutionMd: sample.solution_md,
  solutionFigure: sample.solution_figure ? clientFigureSchema.parse(sample.solution_figure) : null,
}));

export function sampleFigure(kind: string) {
  const found = sampleFigures.find((sample) => sample.kind === kind);
  if (!found) throw new Error(`No sample of ${kind}`);
  return found;
}
