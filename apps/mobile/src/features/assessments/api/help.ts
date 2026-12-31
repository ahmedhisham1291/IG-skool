// question-help (docs/adr/0173).
import {
  AppError,
  questionHelpRequest,
  questionHelpResponse,
  type QuestionHelpAnswer,
} from '@ig-skool/shared';
import { callFunction } from '@/lib/functions';

export function askForHelp(
  attemptId: string,
  questionId: string,
  step: 1 | 2,
): Promise<QuestionHelpAnswer> {
  const body = questionHelpRequest.parse({ attempt_id: attemptId, question_id: questionId, step });
  return callFunction('question-help', body, {
    parse: (data) => {
      const parsed = questionHelpResponse.safeParse(data);
      if (!parsed.success) throw new AppError('internal', 'unexpected question-help answer');
      return parsed.data;
    },
  });
}
