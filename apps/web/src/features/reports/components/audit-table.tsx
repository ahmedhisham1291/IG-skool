'use client';

import Link from 'next/link';

import { strings } from '@/strings';
import { dataTableColumns, DataTable } from '@/ui/data-table';
import { LocalTime } from '@/ui/local-time';
import { auditHref, summarizeData } from '../model/audit-filters';
import type { AuditEntry } from '../model/types';

const t = strings.reports.audit;
const UUID = /^[0-9a-f]{8}-[0-9a-f-]{27}$/i;
/** A record id as the table shows it: the start of a uuid, or a settings key in full. */
const shortId = (id: string) => (UUID.test(id) ? id.slice(0, 8) : id);
const col = dataTableColumns<AuditEntry>();

function actorLabel(entry: AuditEntry): string {
  if (entry.actorName === null) return t.system;
  return entry.actorName || t.unknownActor;
}

const columns = col.columns([
  col.accessor('createdAt', {
    header: t.when,
    enableSorting: false,
    meta: { shrink: true },
    cell: ({ getValue }) => (
      <span className="text-text-muted tabular-nums">
        <LocalTime iso={getValue()} />
      </span>
    ),
  }),
  col.accessor((e) => actorLabel(e), {
    id: 'who',
    header: t.who,
    enableSorting: false,
    meta: { shrink: true },
    cell: ({ row }) =>
      row.original.actorId ? (
        <Link
          href={auditHref({ actor: row.original.actorId })}
          aria-label={t.onlyThisPerson(actorLabel(row.original))}
          className="inline-flex min-h-11 items-center text-ink hover:underline hover:underline-offset-4"
        >
          {actorLabel(row.original)}
        </Link>
      ) : (
        <span className="text-text-muted">{t.system}</span>
      ),
  }),
  col.accessor('action', {
    header: t.what,
    enableSorting: false,
    meta: { shrink: true },
    cell: ({ getValue }) => <span className="font-medium text-ink">{getValue()}</span>,
  }),
  col.accessor((e) => `${e.entity}${e.entityId ? ` ${e.entityId}` : ''}`, {
    id: 'on',
    header: t.onWhat,
    enableSorting: false,
    meta: { shrink: true },
    cell: ({ row }) => (
      <span className="text-text-muted">
        {row.original.entity}
        {row.original.entityId ? (
          <>
            {' · '}
            <Link
              href={auditHref({ entity: row.original.entityId })}
              title={row.original.entityId}
              className="text-sky-deep hover:underline hover:underline-offset-4"
            >
              {shortId(row.original.entityId)}
            </Link>
          </>
        ) : null}
      </span>
    ),
  }),
  col.accessor((e) => summarizeData(e.data), {
    id: 'details',
    header: t.details,
    enableSorting: false,
    cell: ({ row, getValue }) => (
      <span
        className="block max-w-[360px] truncate text-text-muted"
        title={JSON.stringify(row.original.data)}
      >
        {getValue()}
      </span>
    ),
  }),
]);

function AuditTable({
  rows,
  loading = false,
  empty,
}: {
  rows: AuditEntry[];
  loading?: boolean;
  empty?: React.ReactNode;
}) {
  return (
    <DataTable
      columns={columns}
      data={rows}
      caption={t.caption}
      getRowId={(e) => e.id}
      loading={loading}
      empty={empty}
    />
  );
}

export { AuditTable };
