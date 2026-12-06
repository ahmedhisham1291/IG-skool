'use client';

import { strings } from '@/strings';
import { DataTable } from '@/ui/data-table';
import { ErrorState } from '@/ui/empty-state';
import { mockQuestions } from '../model/mock-data';
import { questionColumns } from './kit-interactive';

function QuestionsTable({ loading = false }: { loading?: boolean }) {
  return (
    <DataTable
      columns={questionColumns}
      data={loading ? [] : mockQuestions}
      caption={strings.gallery.demo.tableCaption}
      getRowId={(row) => row.id}
      loading={loading}
    />
  );
}

function QuestionsError() {
  const d = strings.gallery.demo;
  return <ErrorState title={d.errorTitle} body={d.errorBody} onRetry={() => undefined} />;
}

export { QuestionsError, QuestionsTable };
