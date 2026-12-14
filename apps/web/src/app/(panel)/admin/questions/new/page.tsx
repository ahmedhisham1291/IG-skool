import type { Metadata } from 'next';

import {
  QuestionEditorScreen,
  deleteQuestion,
  emptyQuestionValues,
  saveQuestion,
} from '@/features/questions';
import { strings } from '@/strings';

export const metadata: Metadata = { title: strings.questions.form.newTitle };

export default function NewQuestionPage() {
  return (
    <QuestionEditorScreen
      id={null}
      version={null}
      initial={emptyQuestionValues()}
      image={{ url: null, stored: false }}
      usedIn={0}
      save={saveQuestion}
      remove={deleteQuestion}
    />
  );
}
