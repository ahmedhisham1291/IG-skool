'use client';

import Link from 'next/link';

import { strings } from '@/strings';
import { DataTable, dataTableColumns } from '@/ui/data-table';
import { MathMarkdown } from '@/ui/math-markdown';
import { QUESTION_ROUTES } from '../model/routes';
import type { QuestionListRow } from '../model/types';

const t = strings.questions.list;
const column = dataTableColumns<QuestionListRow>();

const columns = column.columns([
  column.accessor('stem', {
    header: t.colQuestion,
    cell: (info) => (
      <Link
        href={QUESTION_ROUTES.question(info.row.original.id)}
        aria-label={t.edit(info.getValue())}
        className="-my-2 block py-2 text-ink underline-offset-4 hover:underline"
      >
        <MathMarkdown source={info.getValue()} inline />
      </Link>
    ),
  }),
  column.accessor((row) => row.tags.join(', '), {
    id: 'tags',
    header: t.colTags,
    meta: { shrink: true },
    cell: (info) => info.getValue() || <span className="text-text-muted">{t.noTags}</span>,
  }),
  column.accessor('type', {
    header: t.colType,
    meta: { shrink: true },
    cell: (info) => strings.questions.types[info.getValue()],
  }),
  column.accessor('marks', { header: t.colMarks, meta: { numeric: true, shrink: true } }),
  column.accessor('usedIn', {
    header: t.colUsed,
    meta: { numeric: true, shrink: true },
    cell: (info) => t.used(info.getValue()),
  }),
]);

function QuestionTable({
  rows,
  loading = false,
  empty,
}: {
  rows: QuestionListRow[];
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

export { QuestionTable };
