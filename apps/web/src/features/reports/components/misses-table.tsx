'use client';

import { wholePercent } from '@ig-skool/shared';
import { strings } from '@/strings';
import { dataTableColumns, DataTable } from '@/ui/data-table';
import { MathMarkdown } from '@/ui/math-markdown';
import type { QuestionMiss } from '../model/types';

const t = strings.reports.usage;
const col = dataTableColumns<QuestionMiss>();

const columns = col.columns([
  col.accessor('stemMd', {
    header: t.question,
    enableSorting: false,
    cell: ({ row }) => (
      <span className="flex flex-col gap-1">
        <MathMarkdown source={row.original.stemMd} inline className="text-ink" />
        {row.original.whereUsed ? (
          <span className="text-text-muted type-caption">{row.original.whereUsed}</span>
        ) : null}
      </span>
    ),
  }),
  col.accessor('answers', { header: t.answersCol, meta: { numeric: true, shrink: true } }),
  col.accessor('wrong', { header: t.wrongCol, meta: { numeric: true, shrink: true } }),
  col.accessor('wrongPct', {
    header: t.wrongPctCol,
    meta: { numeric: true, shrink: true },
    cell: ({ getValue }) => `${wholePercent(getValue())}%`,
  }),
]);

function MissesTable({
  rows,
  loading = false,
  empty,
}: {
  rows: QuestionMiss[];
  loading?: boolean;
  empty?: React.ReactNode;
}) {
  return (
    <DataTable
      columns={columns}
      data={rows}
      caption={t.missesCaption}
      getRowId={(r) => r.questionId}
      loading={loading}
      empty={empty}
    />
  );
}

export { MissesTable };
