'use client';

import Link from 'next/link';

import { strings } from '@/strings';
import { dataTableColumns, DataTable } from '@/ui/data-table';
import { LocalTime } from '@/ui/local-time';
import { personHref } from '../model/filters';
import { personName } from '../model/person';
import type { Person } from '../model/types';
import { PersonStatus } from './person-status';

const t = strings.people.table;
const col = dataTableColumns<Person>();

const columns = col.columns([
  col.accessor((p) => personName(p), {
    id: 'name',
    header: t.name,
    cell: ({ row }) => (
      <Link
        href={personHref(row.original.id)}
        aria-label={t.open(personName(row.original))}
        className="inline-flex min-h-11 items-center font-medium text-ink hover:underline hover:underline-offset-4"
      >
        {personName(row.original)}
      </Link>
    ),
  }),
  col.accessor((p) => strings.panel.roles[p.role], { id: 'role', header: t.role }),
  col.accessor((p) => p.email ?? (p.username ? `@${p.username}` : ''), {
    id: 'contact',
    header: t.contact,
    cell: ({ getValue }) => <span className="text-text-muted">{getValue()}</span>,
  }),
  col.display({
    id: 'status',
    header: t.status,
    cell: ({ row }) => <PersonStatus person={row.original} />,
  }),
  col.accessor((p) => p.lastSignInAt ?? '', {
    id: 'lastSignIn',
    header: t.lastSignIn,
    meta: { shrink: true },
    cell: ({ row }) =>
      row.original.lastSignInAt ? (
        <span className="text-text-muted tabular-nums">
          <LocalTime iso={row.original.lastSignInAt} />
        </span>
      ) : (
        <span className="text-text-muted">{t.never}</span>
      ),
  }),
]);

function PeopleTable({
  rows,
  loading = false,
  empty,
}: {
  rows: Person[];
  loading?: boolean;
  empty?: React.ReactNode;
}) {
  return (
    <DataTable
      columns={columns}
      data={rows}
      caption={t.caption}
      getRowId={(p) => p.id}
      loading={loading}
      empty={empty}
    />
  );
}

export { PeopleTable };
