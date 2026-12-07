'use client';

import Link from 'next/link';

import { strings } from '@/strings';
import { dataTableColumns, DataTable } from '@/ui/data-table';
import { personHref } from '../model/filters';
import { personName } from '../model/person';
import type { Person } from '../model/types';
import { PersonStatus } from './person-status';

const t = strings.people;
type Member = Person & { current: boolean };
const col = dataTableColumns<Member>();

const columns = col.columns([
  col.accessor((p) => personName(p), {
    id: 'name',
    header: t.table.name,
    enableSorting: false,
    cell: ({ row }) =>
      row.original.current ? (
        <span className="font-medium text-ink">
          {personName(row.original)}{' '}
          <span className="font-normal text-text-muted">· {t.family.you}</span>
        </span>
      ) : (
        <Link
          href={personHref(row.original.id)}
          className="inline-flex min-h-11 items-center font-medium text-ink hover:underline hover:underline-offset-4"
        >
          {personName(row.original)}
        </Link>
      ),
  }),
  col.accessor((p) => strings.panel.roles[p.role], {
    id: 'role',
    header: t.table.role,
    enableSorting: false,
  }),
  col.accessor((p) => p.email ?? (p.username ? `@${p.username}` : ''), {
    id: 'contact',
    header: t.table.contact,
    enableSorting: false,
    cell: ({ getValue }) => <span className="text-text-muted">{getValue()}</span>,
  }),
  col.display({
    id: 'status',
    header: t.table.status,
    cell: ({ row }) => <PersonStatus person={row.original} />,
  }),
]);

/** The parent first, then their kids; the person whose page this is is not a link. */
function FamilyTable({ members, currentId }: { members: Person[]; currentId: string }) {
  const data = members.map((m) => ({ ...m, current: m.id === currentId }));
  return (
    <DataTable columns={columns} data={data} caption={t.family.caption} getRowId={(p) => p.id} />
  );
}

export { FamilyTable };
