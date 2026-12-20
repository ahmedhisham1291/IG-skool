'use client';

import Link from 'next/link';

import { strings } from '@/strings';
import { DataTable, dataTableColumns } from '@/ui/data-table';
import { QUESTION_ROUTES } from '../model/routes';
import type { AssessmentListRow } from '../model/types';

const t = strings.questions.assessments;
const column = dataTableColumns<AssessmentListRow>();

const columns = column.columns([
  column.accessor('title', {
    header: t.colTitle,
    cell: (info) => (
      <Link
        href={QUESTION_ROUTES.assessment(info.row.original.id)}
        aria-label={t.edit(info.getValue())}
        className="-my-2 block py-2 text-ink underline-offset-4 hover:underline"
      >
        {info.getValue()}
      </Link>
    ),
  }),
  column.accessor('kind', {
    header: t.colKind,
    meta: { shrink: true },
    cell: (info) => t.kinds[info.getValue()],
  }),
  column.accessor((row) => (row.place ? t[row.place.kind](row.place.title) : t.notAttached), {
    id: 'place',
    header: t.colPlace,
    cell: (info) =>
      info.row.original.place ? (
        info.getValue()
      ) : (
        <span className="text-text-muted">{info.getValue()}</span>
      ),
  }),
  // One question per slot a try (docs/adr/0115); a pool says how many it draws from.
  column.accessor('questions', {
    header: t.colQuestions,
    meta: { numeric: true, shrink: true },
    cell: (info) =>
      info.row.original.alternatives > info.getValue()
        ? t.pooledQuestions(info.getValue(), info.row.original.alternatives)
        : info.getValue(),
  }),
  column.accessor('marks', { header: t.colMarks, meta: { numeric: true, shrink: true } }),
  column.accessor('published', {
    header: t.colStatus,
    meta: { shrink: true },
    cell: (info) =>
      info.getValue() ? (
        <span className="inline-flex items-center gap-2 text-success">
          <span className="size-2 rounded-full bg-success" aria-hidden />
          {t.published}
        </span>
      ) : (
        <span className="text-text-muted">{t.draft}</span>
      ),
  }),
]);

function AssessmentTable({
  rows,
  loading = false,
  empty,
}: {
  rows: AssessmentListRow[];
  loading?: boolean;
  empty?: React.ReactNode;
}) {
  return (
    <DataTable
      columns={columns}
      data={rows}
      caption={t.caption}
      getRowId={(row) => row.id}
      loading={loading}
      empty={empty}
    />
  );
}

export { AssessmentTable };
