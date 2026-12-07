import { QuestionBankScreen, parseFilters } from '@/features/questions';

export default function Loading() {
  return <QuestionBankScreen state={{ kind: 'loading' }} filters={parseFilters({})} />;
}
