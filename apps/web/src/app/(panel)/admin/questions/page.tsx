import type { Metadata } from 'next';

import {
  QuestionBankScreen,
  listQuestions,
  parseFilters,
  type BankState,
} from '@/features/questions';
import { strings } from '@/strings';

export const metadata: Metadata = { title: strings.questions.title };

export default async function QuestionsPage({ searchParams }: PageProps<'/admin/questions'>) {
  const filters = parseFilters(await searchParams);
  const state: BankState = await listQuestions(filters).then(
    (page): BankState => ({ kind: 'ready', page }),
    (): BankState => ({ kind: 'error' }),
  );
  return <QuestionBankScreen state={state} filters={filters} />;
}
