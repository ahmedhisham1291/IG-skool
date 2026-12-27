import Link from 'next/link';

import { strings } from '@/strings';
import { Button } from '@/ui/button';
import { EmptyState } from '@/ui/empty-state';
import { PageHeader } from '@/ui/page-header';
import { FiltersBar } from '../components/filters-bar';
import { Pagination } from '../components/pagination';
import { QuestionTable } from '../components/question-table';
import { QuestionsTabs } from '../components/questions-tabs';
import { RetryError } from '../components/retry-error';
import { hasFilters, type QuestionFilters } from '../model/filters';
import { QUESTION_ROUTES } from '../model/routes';
import type { QuestionPage } from '../model/types';

export type BankState =
  { kind: 'ready'; page: QuestionPage } | { kind: 'loading' } | { kind: 'error'; code?: string };

function QuestionsHeader() {
  return (
    <PageHeader
      title={strings.questions.title}
      description={strings.questions.description}
      actions={
        <Button asChild>
          <Link href={QUESTION_ROUTES.newQuestion}>{strings.questions.list.add}</Link>
        </Button>
      }
    />
  );
}

/** The question bank: search, filters and the table, in each of its states. */
function QuestionBankScreen({ state, filters }: { state: BankState; filters: QuestionFilters }) {
  const t = strings.questions.list;
  const filtered = hasFilters(filters);
  const empty = filtered ? (
    <EmptyState
      title={t.noMatchTitle}
      body={t.noMatchBody}
      action={
        <Button asChild variant="secondary">
          <Link href={QUESTION_ROUTES.bank}>{t.clearFilters}</Link>
        </Button>
      }
    />
  ) : (
    <EmptyState
      title={t.emptyTitle}
      body={t.emptyBody}
      action={
        <Button asChild>
          <Link href={QUESTION_ROUTES.newQuestion}>{t.add}</Link>
        </Button>
      }
    />
  );

  return (
    <>
      <QuestionsHeader />
      <QuestionsTabs current="bank" />
      {state.kind === 'error' ? (
        <RetryError title={t.errorTitle} body={t.errorBody} code={state.code} />
      ) : (
        <>
          <FiltersBar filters={filters} />
          <QuestionTable
            rows={state.kind === 'ready' ? state.page.rows : []}
            loading={state.kind === 'loading'}
            empty={empty}
          />
          {state.kind === 'ready' && state.page.total > 0 ? (
            <Pagination filters={filters} shown={state.page.rows.length} total={state.page.total} />
          ) : null}
        </>
      )}
    </>
  );
}

export { QuestionBankScreen, QuestionsHeader };
