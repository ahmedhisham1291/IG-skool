'use client';

import { wholePercent } from '@ig-skool/shared';
import { PATH_SEPARATOR, pathText } from '@/lib/utils';
import { strings } from '@/strings';
import { Arc } from '@/ui/arc';
import { dataTableColumns, DataTable } from '@/ui/data-table';
import type { SectionUsage } from '../model/types';

const t = strings.reports.usage;
const col = dataTableColumns<SectionUsage>();

const columns = col.columns([
  col.accessor((r) => pathText(r.subjectTitle, r.sectionTitle), {
    id: 'section',
    header: t.section,
    cell: ({ row }) => (
      <span>
        <span className="text-text-muted">
          {row.original.subjectTitle}
          {PATH_SEPARATOR}
        </span>
        <span className="text-ink">{row.original.sectionTitle}</span>
      </span>
    ),
  }),
  col.accessor('lessonsLive', { header: t.lessons, meta: { numeric: true, shrink: true } }),
  col.accessor('kidsStarted', { header: t.started, meta: { numeric: true, shrink: true } }),
  col.accessor('lessonsCompleted', {
    header: t.completedCol,
    meta: { numeric: true, shrink: true },
  }),
  col.accessor((r) => r.avgExamPct ?? -1, {
    id: 'grade',
    header: t.gradeCol,
    meta: { numeric: true, shrink: true },
    cell: ({ row }) => {
      const pct = row.original.avgExamPct;
      if (pct === null) return <span className="text-text-muted">–</span>;
      return (
        <span className="inline-flex items-center justify-end gap-3">
          {wholePercent(pct)}%
          <Arc value={pct / 100} size={24} decorative />
        </span>
      );
    },
  }),
]);

function SectionsTable({
  rows,
  loading = false,
  empty,
}: {
  rows: SectionUsage[];
  loading?: boolean;
  empty?: React.ReactNode;
}) {
  return (
    <DataTable
      columns={columns}
      data={rows}
      caption={t.caption}
      getRowId={(r) => r.sectionId}
      loading={loading}
      empty={empty}
    />
  );
}

export { SectionsTable };
