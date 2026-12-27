import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import {
  QuestionEditorScreen,
  deleteQuestion,
  getQuestion,
  saveQuestion,
  toFormValues,
} from '@/features/questions';
import { strings } from '@/strings';

export const metadata: Metadata = { title: strings.questions.form.editTitle };

export default async function EditQuestionPage({ params }: PageProps<'/admin/questions/[id]'>) {
  const { id } = await params;
  const question = /^[0-9a-f-]{36}$/i.test(id) ? await getQuestion(id) : null;
  if (!question) notFound();
  return (
    <QuestionEditorScreen
      key={question.id}
      id={question.id}
      version={question.updatedAt}
      initial={toFormValues(question)}
      image={{ url: question.imageUrl, stored: question.hasImage }}
      figures={{ figure: question.figure, solutionFigure: question.solutionFigure }}
      usedIn={question.usedIn}
      save={saveQuestion}
      remove={deleteQuestion}
    />
  );
}
