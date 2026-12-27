// Question figures at the door of the publishing function (docs/adr/0135).
import { AppError, carriesFigure, type PackQuestion } from '@ig-skool/shared';
import type { PublishDeps } from './deps.ts';

/**
 * Refuses a pack or unit test with a figure while `feature.question_figures` is off: kids would be
 * asked about a picture that their app cannot draw yet. Called before anything is written.
 */
export async function requireFiguresOn(
  deps: PublishDeps,
  questions: readonly PackQuestion[] | undefined,
): Promise<void> {
  if (!carriesFigure(questions) || (await deps.content.featureOn('question_figures'))) return;
  throw new AppError(
    'feature_off',
    'A question has a figure and the switch feature.question_figures is off; nothing was imported.',
  );
}
