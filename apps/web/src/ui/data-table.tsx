'use client';

import * as React from 'react';
import {
  createColumnHelper,
  createSortedRowModel,
  metaHelper,
  rowSortingFeature,
  sortFn_alphanumeric,
  sortFn_text,
  tableFeatures,
  useTable,
  type ColumnDef,
  type RowData,
} from '@tanstack/react-table';
import { ArrowDown, ArrowUp, ChevronsUpDown } from 'lucide-react';

import { cn } from '@/lib/utils';
import { strings } from '@/strings';
import { Skeleton } from './skeleton';

// Tables of the web panel (docs/DESIGN.md, "Layout"): hairline rows 44 high, a sticky header,
// table text 13/20, tabular figures in number columns. Sorting is on for every column that has
// an accessor; turn it off per column with `enableSorting: false`.

export interface DataTableColumnMeta {
  /** Right-align and use tabular figures: for grades, counts, durations. */
  numeric?: boolean;
  /** Keep this column narrow and unwrapped. */
  shrink?: boolean;
}

export const dataTableFeatures = tableFeatures({
  rowSortingFeature,
  sortedRowModel: createSortedRowModel(),
  sortFns: { alphanumeric: sortFn_alphanumeric, text: sortFn_text },
  columnMeta: metaHelper<DataTableColumnMeta>(),
});

export type DataTableFeatures = typeof dataTableFeatures;

/** The column helper for a DataTable of rows of type `T`. Call once at module scope. */
export function dataTableColumns<T extends RowData>() {
  return createColumnHelper<DataTableFeatures, T>();
}

interface DataTableProps<T extends RowData> {
  /** Build with `dataTableColumns<T>().columns([...])` at module scope. */
  columns: ReadonlyArray<ColumnDef<DataTableFeatures, T, unknown>>;
  data: readonly T[];
  /** Describes the table for screen readers. */
  caption: string;
  getRowId?: (row: T) => string;
  loading?: boolean;
  /** Shown in place of the rows when there are none: an EmptyState with its one action. */
  empty?: React.ReactNode;
  /** Rows of skeleton while loading. */
  skeletonRows?: number;
  className?: string;
}

function DataTable<T extends RowData>({
  columns,
  data,
  caption,
  getRowId,
  loading = false,
  empty,
  skeletonRows = 6,
  className,
}: DataTableProps<T>) {
  const table = useTable({
    features: dataTableFeatures,
    columns: columns as ColumnDef<DataTableFeatures, T, unknown>[],
    data: data as T[],
    getRowId,
    enableSortingRemoval: false,
  });
  const rows = table.getRowModel().rows;

  if (!loading && rows.length === 0 && empty) return <>{empty}</>;

  return (
    <div
      className={cn(
        'relative max-h-[calc(100vh-220px)] overflow-auto rounded-card border border-line bg-surface',
        className,
      )}
    >
      <table
        className="w-full border-separate border-spacing-0 text-left type-table"
        aria-busy={loading || undefined}
      >
        <caption className="sr-only">{caption}</caption>
        <thead>
          {table.getHeaderGroups().map((group) => (
            <tr key={group.id}>
              {group.headers.map((header) => {
                const meta = header.column.columnDef.meta;
                const sorted = header.column.getIsSorted();
                const canSort = header.column.getCanSort();
                return (
                  <th
                    key={header.id}
                    scope="col"
                    aria-sort={
                      sorted === 'asc' ? 'ascending' : sorted === 'desc' ? 'descending' : undefined
                    }
                    className={cn(
                      'sticky top-0 z-10 h-11 border-b border-line bg-surface px-4 font-medium whitespace-nowrap text-text-muted first:pl-6 last:pr-6',
                      meta?.numeric && 'text-right',
                      meta?.shrink && 'w-px',
                    )}
                  >
                    {header.isPlaceholder ? null : canSort ? (
                      <button
                        type="button"
                        onClick={header.column.getToggleSortingHandler()}
                        className={cn(
                          '-mx-2 inline-flex min-h-11 items-center gap-1 rounded-[10px] px-2 hover:text-ink',
                          sorted && 'text-ink',
                          meta?.numeric && 'flex-row-reverse',
                        )}
                      >
                        <table.FlexRender header={header} />
                        <SortIcon sorted={sorted} />
                      </button>
                    ) : (
                      <table.FlexRender header={header} />
                    )}
                  </th>
                );
              })}
            </tr>
          ))}
        </thead>
        <tbody>
          {loading
            ? Array.from({ length: skeletonRows }, (_, index) => (
                <tr key={index} aria-hidden>
                  {table.getAllLeafColumns().map((column, cell) => (
                    <td
                      key={column.id}
                      className="h-11 border-b border-line px-4 first:pl-6 last:pr-6"
                    >
                      <Skeleton
                        className={cn(
                          'h-3',
                          cell === 0 ? 'w-40' : 'w-16',
                          column.columnDef.meta?.numeric && 'ml-auto w-8',
                        )}
                      />
                    </td>
                  ))}
                </tr>
              ))
            : rows.map((row) => (
                <tr key={row.id} className="transition-colors hover:bg-paper">
                  {row.getAllCells().map((cell) => {
                    const meta = cell.column.columnDef.meta;
                    return (
                      <td
                        key={cell.id}
                        className={cn(
                          'h-11 border-b border-line px-4 text-ink first:pl-6 last:pr-6 [tr:last-child>&]:border-b-0',
                          meta?.numeric && 'text-right tabular-nums',
                          meta?.shrink && 'whitespace-nowrap',
                        )}
                      >
                        <table.FlexRender cell={cell} />
                      </td>
                    );
                  })}
                </tr>
              ))}
        </tbody>
      </table>
      {loading ? <span className="sr-only">{strings.ui.table.loading}</span> : null}
    </div>
  );
}

function SortIcon({ sorted }: { sorted: false | 'asc' | 'desc' }) {
  if (sorted === 'asc') {
    return (
      <>
        <ArrowUp className="size-4" strokeWidth={1.5} aria-hidden />
        <span className="sr-only">{strings.ui.table.sortAscending}</span>
      </>
    );
  }
  if (sorted === 'desc') {
    return (
      <>
        <ArrowDown className="size-4" strokeWidth={1.5} aria-hidden />
        <span className="sr-only">{strings.ui.table.sortDescending}</span>
      </>
    );
  }
  return <ChevronsUpDown className="size-4 opacity-60" strokeWidth={1.5} aria-hidden />;
}

export { DataTable };
