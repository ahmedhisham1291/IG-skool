'use client';

import { ArrowDown, ArrowUp, ChevronsUpDown } from 'lucide-react';
import Link from 'next/link';

import { cn } from '@/lib/utils';
import { strings } from '@/strings';
import { Arc } from '@/ui/arc';
import { formatPct } from '../model/format';
import type { ClassGrid, GridCell, GridSort, GridSortKey } from '../model/grid';
import { CLASS_ROUTES } from '../model/routes';

// Kids by lessons (docs/DESIGN.md, "Layout": hairline rows 44 high, a sticky header). The
// student column stays in place while the lessons scroll sideways. Each lesson cell shows the
// lesson's progress as a small arc and the best quiz grade (a lesson has no exam, docs/adr/0112);
// the last row holds the class averages.

const t = strings.classes.grid;

const cellBase = 'h-11 border-b border-line px-4 whitespace-nowrap';
const stickyFirst = 'sticky left-0 z-10 bg-surface pl-6';

function cellProgress(cell: GridCell): number {
  return cell.status === 'completed' ? 1 : cell.watchedPct / 100;
}

interface ProgressGridProps {
  grid: ClassGrid;
  classId: string;
  sort: GridSort;
  onSort: (key: GridSortKey) => void;
}

function ProgressGrid({ grid, classId, sort, onSort }: ProgressGridProps) {
  const header = (key: GridSortKey, label: string, numeric = false) => {
    const active = sort.key === key;
    const Icon = !active ? ChevronsUpDown : sort.desc ? ArrowDown : ArrowUp;
    return (
      <th
        scope="col"
        aria-sort={active ? (sort.desc ? 'descending' : 'ascending') : undefined}
        className={cn(
          'sticky top-0 z-20 h-11 border-b border-line bg-surface px-4 font-medium whitespace-nowrap text-text-muted',
          numeric && 'text-right',
          key === 'name' && 'left-0 z-30 pl-6',
        )}
      >
        <button
          type="button"
          onClick={() => onSort(key)}
          className={cn(
            '-mx-2 inline-flex min-h-11 items-center gap-1 rounded-[10px] px-2 hover:text-ink',
            active && 'text-ink',
            numeric && 'flex-row-reverse',
          )}
        >
          {label}
          <Icon className={cn('size-4', !active && 'opacity-60')} strokeWidth={1.5} aria-hidden />
        </button>
      </th>
    );
  };

  return (
    <div className="relative max-h-[calc(100vh-260px)] overflow-auto rounded-card border border-line bg-surface">
      <table className="w-full border-separate border-spacing-0 text-left type-table">
        <caption className="sr-only">{t.caption}</caption>
        <thead>
          <tr>
            {header('name', t.colStudent)}
            {header('completed', t.colCompleted, true)}
            {header('grade', t.colGrade, true)}
            {grid.lessons.map((lesson) => (
              <th
                key={lesson.id}
                scope="col"
                title={lesson.title}
                className="sticky top-0 z-20 h-11 max-w-40 truncate border-b border-l border-line bg-surface px-4 font-medium text-text-muted"
              >
                {lesson.title}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {grid.kids.map((kid) => (
            <tr key={kid.id} className="group">
              <th
                scope="row"
                className={cn(cellBase, stickyFirst, 'font-normal group-hover:bg-paper')}
              >
                <Link
                  href={CLASS_ROUTES.kid(classId, kid.id)}
                  aria-label={t.open(kid.name)}
                  className="-my-2 block py-2 text-ink underline-offset-4 hover:underline"
                >
                  {kid.name}
                </Link>
              </th>
              <td className={cn(cellBase, 'text-right text-ink tabular-nums group-hover:bg-paper')}>
                {formatPct(kid.completedPct)}
              </td>
              <td className={cn(cellBase, 'text-right text-ink tabular-nums group-hover:bg-paper')}>
                {formatPct(kid.gradePct)}
              </td>
              {grid.lessons.map((lesson) => {
                const cell = kid.cells[lesson.id];
                const status = strings.classes.status[cell?.status ?? 'not_started'];
                const grade = cell?.bestQuizPct ?? null;
                return (
                  <td
                    key={lesson.id}
                    className={cn(cellBase, 'border-l group-hover:bg-paper')}
                    aria-label={t.cellLabel(
                      lesson.title,
                      status,
                      grade === null ? t.noQuiz : formatPct(grade),
                    )}
                  >
                    <span className="flex items-center gap-2.5">
                      {cell && cell.status !== 'not_started' ? (
                        <Arc value={cellProgress(cell)} size={20} decorative />
                      ) : (
                        <span className="size-5" aria-hidden />
                      )}
                      <span
                        className={cn(
                          'tabular-nums',
                          grade === null ? 'text-text-muted' : 'text-ink',
                        )}
                      >
                        {formatPct(grade)}
                      </span>
                    </span>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr>
            <th
              scope="row"
              className={cn(cellBase, stickyFirst, 'border-b-0 font-medium text-ink')}
            >
              {t.averageRow}
            </th>
            <td className={cn(cellBase, 'border-b-0 text-right font-medium text-ink tabular-nums')}>
              {formatPct(grid.averages.completedPct)}
            </td>
            <td className={cn(cellBase, 'border-b-0 text-right font-medium text-ink tabular-nums')}>
              {formatPct(grid.averages.gradePct)}
            </td>
            {grid.lessons.map((lesson) => {
              const avg = grid.averages.lessons[lesson.id];
              return (
                <td
                  key={lesson.id}
                  className={cn(cellBase, 'border-b-0 border-l font-medium text-ink tabular-nums')}
                >
                  <span className="flex items-center gap-2.5">
                    <Arc value={(avg?.completedPct ?? 0) / 100} size={20} decorative />
                    {formatPct(avg?.quizPct ?? null)}
                  </span>
                </td>
              );
            })}
          </tr>
        </tfoot>
      </table>
    </div>
  );
}

export { ProgressGrid };
