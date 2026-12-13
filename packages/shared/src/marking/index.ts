export {
  answerSchemaFor,
  exactAnswerSchema,
  exactKeySchema,
  exactQuestionSchema,
  keySchemaFor,
  markingQuestionSchema,
  MAX_ANSWER_LENGTH,
  mcqAnswerSchema,
  mcqKeySchema,
  mcqOptionSchema,
  mcqQuestionSchema,
  numericAnswerSchema,
  numericKeySchema,
  numericQuestionSchema,
  QUESTION_TYPES,
  questionTypeSchema,
} from './schemas.ts';
export type {
  Answer,
  AnswerKey,
  ExactAnswer,
  ExactKey,
  ExactQuestion,
  MarkingQuestion,
  McqAnswer,
  McqKey,
  McqOption,
  McqQuestion,
  NumericAnswer,
  NumericKey,
  NumericQuestion,
  QuestionType,
} from './schemas.ts';
export { mark, MarkingError } from './mark.ts';
export type { MarkResult } from './mark.ts';
export { MARK_FEEDBACK } from './verdict.ts';
export type { MarkFeedback } from './verdict.ts';
export { normaliseExact } from './exact.ts';
export { looksRounded, roundedKeyNeedsTolerance } from './numeric.ts';
export { normaliseUnit } from './text.ts';
export { parseDecimal, roundToDecimalPlaces, roundToSigFigs } from './numbers.ts';
export type { ParsedNumber } from './numbers.ts';
