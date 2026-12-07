import { strings } from '@/strings';
import { LinkTabs } from '@/ui/link-tabs';
import { QUESTION_ROUTES } from '../model/routes';

export type QuestionsTab = 'bank' | 'assessments' | 'packs';

/** The three parts of the Questions page, as links under its title. */
function QuestionsTabs({ current }: { current: QuestionsTab }) {
  const t = strings.questions.tabs;
  const tabs = [
    { id: 'bank', href: QUESTION_ROUTES.bank, label: t.bank },
    { id: 'assessments', href: QUESTION_ROUTES.assessments, label: t.assessments },
    { id: 'packs', href: QUESTION_ROUTES.packs, label: t.packs },
  ];
  return <LinkTabs tabs={tabs} current={current} label={t.label} />;
}

export { QuestionsTabs };
