// One more question for each slot of the training exams, which no quiz holds (docs/adr/0191): a kid
// who has practised every question of the quizzes still meets new numbers. Where a template has sets
// for the chapter exams (tooling/chapter-exams/more-sets.mjs), the training exams ask those: the draw
// leaves a question for last that the kid has met in another exam. The others have sets of their own.
import { MORE_SETS } from '../chapter-exams/more-sets.mjs';
import { LEVEL_8 } from './training/level-8.mjs';
import { LEVEL_9 } from './training/level-9.mjs';
import { PAPERS } from './training/papers.mjs';

const TRAINING_SETS = { ...LEVEL_8, ...LEVEL_9, ...PAPERS };

/** The set for the first (0) or second (1) training exam that uses a template, if there is one. */
export const trainingSet = (id, half) => (TRAINING_SETS[id] ?? MORE_SETS[id])?.[half];
