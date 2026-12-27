import { wholePercent } from '@ig-skool/shared';
import { ChevronRight } from 'lucide-react';
import Link from 'next/link';

import { strings } from '@/strings';
import { Arc } from '@/ui/arc';
import { EmptyState } from '@/ui/empty-state';
import { PageHeader } from '@/ui/page-header';
import { Skeleton } from '@/ui/skeleton';
import { RetryError } from '@/ui/retry-error';
import { formatPct, toFraction } from '../model/format';
import { CLASS_ROUTES } from '../model/routes';
import type { TeacherClassCard } from '../model/types';

const t = strings.classes;

export type TeacherClassesState =
  | { kind: 'ready'; classes: TeacherClassCard[] }
  | { kind: 'loading' }
  | { kind: 'error'; code?: string };

/** The teacher's home: each class with its size, average completion and average grade. */
function TeacherClassesScreen({ state }: { state: TeacherClassesState }) {
  return (
    <>
      <PageHeader title={t.title} description={t.teacherDescription} />
      {state.kind === 'error' ? (
        <RetryError title={t.errorTitle} body={t.errorBody} code={state.code} />
      ) : null}
      {state.kind === 'loading' ? <ClassRowsSkeleton /> : null}
      {state.kind === 'ready' && state.classes.length === 0 ? (
        <EmptyState title={t.teacherEmptyTitle} body={t.teacherEmptyBody} />
      ) : null}
      {state.kind === 'ready' && state.classes.length > 0 ? (
        <ul className="divide-y divide-line rounded-card border border-line bg-surface">
          {state.classes.map((c) => (
            <li key={c.id}>
              <Link
                href={CLASS_ROUTES.teacherClass(c.id)}
                className="group flex min-h-22 items-center gap-6 px-6 py-4 transition-colors hover:bg-paper"
              >
                <div className="flex min-w-0 flex-1 flex-col gap-1">
                  <span className="truncate font-display text-ink type-heading group-hover:underline group-hover:underline-offset-4">
                    {c.name}
                  </span>
                  <span className="truncate text-text-muted type-body">
                    {c.subjectTitle}, {t.students(c.kidCount)}
                  </span>
                </div>
                <Figure
                  value={c.avgCompletedPct}
                  label={t.summary.completed}
                  arcLabel={t.summary.completedLabel(wholePercent(c.avgCompletedPct ?? 0))}
                  arc
                />
                <Figure
                  value={c.avgGradePct}
                  label={t.summary.grade}
                  arcLabel={t.summary.gradeLabel(wholePercent(c.avgGradePct ?? 0))}
                />
                <ChevronRight
                  className="size-5 shrink-0 text-text-muted"
                  strokeWidth={1.5}
                  aria-hidden
                />
              </Link>
            </li>
          ))}
        </ul>
      ) : null}
    </>
  );
}

function Figure({
  value,
  label,
  arcLabel,
  arc = false,
}: {
  value: number | null;
  label: string;
  arcLabel: string;
  arc?: boolean;
}) {
  return (
    <div className="hidden w-44 items-center gap-3 sm:flex">
      {arc ? <Arc value={toFraction(value)} size={36} label={arcLabel} /> : null}
      <div className="flex flex-col">
        <span className="font-display text-ink tabular-nums text-[20px] leading-7 font-medium">
          {formatPct(value)}
        </span>
        <span className="text-text-muted type-caption">{label}</span>
      </div>
    </div>
  );
}

function ClassRowsSkeleton() {
  return (
    <div
      role="status"
      aria-label={t.loading}
      className="divide-y divide-line rounded-card border border-line bg-surface"
    >
      {Array.from({ length: 3 }, (_, i) => (
        <div key={i} className="flex min-h-22 items-center gap-6 px-6 py-4">
          <div className="flex flex-1 flex-col gap-2">
            <Skeleton className="h-5 w-48" />
            <Skeleton className="h-4 w-32" />
          </div>
          <Skeleton className="hidden size-9 rounded-full sm:block" />
          <Skeleton className="hidden h-8 w-24 sm:block" />
        </div>
      ))}
    </div>
  );
}

export { TeacherClassesScreen };
