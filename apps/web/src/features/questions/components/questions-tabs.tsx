import Link from 'next/link';

import { cn } from '@/lib/utils';
import { strings } from '@/strings';
import { QUESTION_ROUTES } from '../model/routes';

export type QuestionsTab = 'bank' | 'assessments' | 'packs';

const TABS: ReadonlyArray<{ id: QuestionsTab; href: string }> = [
  { id: 'bank', href: QUESTION_ROUTES.bank },
  { id: 'assessments', href: QUESTION_ROUTES.assessments },
  { id: 'packs', href: QUESTION_ROUTES.packs },
];

/** The three parts of the Questions page, as links under its title. */
function QuestionsTabs({ current }: { current: QuestionsTab }) {
  const t = strings.questions.tabs;
  return (
    <nav aria-label={t.label} className="mb-8 border-b border-line">
      <ul className="-mb-px flex gap-6 overflow-x-auto">
        {TABS.map((tab) => (
          <li key={tab.id}>
            <Link
              href={tab.href}
              aria-current={tab.id === current ? 'page' : undefined}
              className={cn(
                'inline-flex min-h-11 items-center border-b-2 pb-1 whitespace-nowrap type-body transition-colors',
                tab.id === current
                  ? 'border-ink font-medium text-ink'
                  : 'border-transparent text-text-muted hover:text-ink',
              )}
            >
              {t[tab.id]}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export { QuestionsTabs };
