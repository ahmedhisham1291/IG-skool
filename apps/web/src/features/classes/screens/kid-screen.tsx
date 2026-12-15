'use client';

import {
  wholePercent,
  type AttemptHistoryRow,
  type LessonProgressRow,
  type UnitTestProgressRow,
} from '@ig-skool/shared';
import { ChevronLeft } from 'lucide-react';
import Link from 'next/link';
import * as React from 'react';

import { cn } from '@/lib/utils';
import { strings } from '@/strings';
import { Arc } from '@/ui/arc';
import { DataTable, dataTableColumns } from '@/ui/data-table';
import { EmptyState } from '@/ui/empty-state';
import { LocalTime } from '@/ui/local-time';
import { PageHeader } from '@/ui/page-header';
import { Stat, StatRow } from '../components/stat';
import { formatPct, formatScore, formatWatchedPct } from '../model/format';
import { kidLabel } from '../model/names';
import { CLASS_ROUTES } from '../model/routes';
import type { KidDetail } from '../model/types';

const t = strings.classes;
const k = t.kid;

const lessonColumn = dataTableColumns<LessonProgressRow>();
const lessonColumns = lessonColumn.columns([
  lessonColumn.accessor('lesson_title', { header: k.colLesson }),
  lessonColumn.accessor('status', {
    header: k.colStatus,
    meta: { shrink: true },
    cell: (info) => (
      <span className="flex items-center gap-2.5">
        <Arc
          value={info.getValue() === 'completed' ? 1 : info.row.original.watched_pct / 100}
          size={20}
          decorative
        />
        <span className={cn(info.getValue() === 'completed' ? 'text-success' : 'text-ink')}>
          {t.status[info.getValue()]}
        </span>
      </span>
    ),
  }),
  lessonColumn.accessor('watched_pct', {
    header: k.colWatched,
    meta: { numeric: true, shrink: true },
    cell: (info) => formatWatchedPct(info.getValue()),
  }),
  lessonColumn.accessor('best_quiz_pct', {
    header: k.colQuiz,
    meta: { numeric: true, shrink: true },
    cell: (info) => formatPct(info.getValue()),
  }),
  lessonColumn.accessor('best_exam_pct', {
    header: k.colExam,
    meta: { numeric: true, shrink: true },
    cell: (info) => formatPct(info.getValue()),
  }),
  lessonColumn.accessor('exam_attempts_used', {
    header: k.colTries,
    meta: { numeric: true, shrink: true },
    cell: (info) => k.tries(info.getValue(), info.row.original.exam_max_attempts),
  }),
]);

const unitColumn = dataTableColumns<UnitTestProgressRow>();
const unitColumns = unitColumn.columns([
  unitColumn.accessor('title', { header: k.colUnitTest }),
  unitColumn.accessor('status', {
    header: k.colStatus,
    meta: { shrink: true },
    // The lock comes from the server's columns (adr 0070, 0078); an open attempt may still finish.
    cell: (info) => {
      const row = info.row.original;
      return row.locked && info.getValue() !== 'in_progress'
        ? k.unitLocked(row.lessons_done, row.lessons_total)
        : k.unitStatus[info.getValue()];
    },
  }),
  unitColumn.accessor('best_pct', {
    header: k.colBest,
    meta: { numeric: true, shrink: true },
    cell: (info) => formatPct(info.getValue()),
  }),
  unitColumn.accessor('attempts_used', {
    header: k.colUnitTries,
    meta: { numeric: true, shrink: true },
    cell: (info) => k.tries(info.getValue(), info.row.original.max_attempts),
  }),
]);

function attemptColumns(classId: string) {
  const column = dataTableColumns<AttemptHistoryRow>();
  return column.columns([
    column.accessor('assessment_title', {
      header: k.colAssessment,
      cell: (info) => (
        <span className="flex flex-col">
          <span className="text-ink">{info.getValue()}</span>
          {info.row.original.lesson_title ? (
            <span className="text-text-muted type-caption">{info.row.original.lesson_title}</span>
          ) : null}
        </span>
      ),
    }),
    column.accessor('kind', {
      header: k.colKind,
      meta: { shrink: true },
      cell: (info) => k.kinds[info.getValue()],
    }),
    column.accessor('attempt_number', {
      header: k.colAttempt,
      meta: { numeric: true, shrink: true },
    }),
    column.accessor('status', {
      header: k.colStatus,
      meta: { shrink: true },
      cell: (info) => (
        <span className={info.getValue() === 'submitted' ? 'text-ink' : 'text-text-muted'}>
          {k.attemptStatus[info.getValue()]}
        </span>
      ),
    }),
    column.accessor('percent', {
      header: k.colScore,
      meta: { numeric: true, shrink: true },
      cell: (info) => (
        <span className="flex flex-col items-end">
          <span>{formatPct(info.getValue())}</span>
          <span className="text-text-muted type-caption">
            {formatScore(info.row.original.score, info.row.original.max_score)}
          </span>
        </span>
      ),
    }),
    column.accessor('started_at', {
      header: k.colStarted,
      meta: { shrink: true },
      cell: (info) => <LocalTime iso={info.getValue()} />,
    }),
    column.display({
      id: 'review',
      header: () => <span className="sr-only">{k.review}</span>,
      meta: { shrink: true },
      cell: (info) => {
        const row = info.row.original;
        if (row.status === 'in_progress') return null;
        return (
          <Link
            href={CLASS_ROUTES.attempt(classId, row.kid_id, row.attempt_id)}
            aria-label={k.reviewLabel(row.assessment_title, row.attempt_number)}
            className="inline-flex min-h-11 items-center text-sky-deep underline-offset-4 hover:underline"
          >
            {k.review}
          </Link>
        );
      },
    }),
  ]);
}

/** One kid of a class: their numbers, every lesson, and every quiz and exam attempt. */
function KidScreen({ detail }: { detail: KidDetail }) {
  const { info, kid, summary } = detail;
  const columns = React.useMemo(() => attemptColumns(info.id), [info.id]);
  const name = kidLabel(kid);
  const completed = summary?.completed_pct ?? null;
  const grade = summary?.avg_best_exam_pct ?? null;

  return (
    <>
      <PageHeader
        eyebrow={
          <Link
            href={CLASS_ROUTES.teacherClass(info.id)}
            className="inline-flex items-center gap-1 hover:text-ink"
          >
            <ChevronLeft className="size-4" strokeWidth={1.5} aria-hidden />
            {info.name}
          </Link>
        }
        title={name}
        description={`${k.username(kid.username)}, ${info.subjectTitle}`}
      />
      <StatRow>
        <Stat
          label={t.summary.completed}
          value={completed}
          arcLabel={t.summary.completedLabel(wholePercent(completed ?? 0))}
        />
        <Stat
          label={t.summary.grade}
          value={grade}
          arcLabel={t.summary.gradeLabel(wholePercent(grade ?? 0))}
          emptyText={t.summary.noGrade}
        />
      </StatRow>

      <section aria-labelledby="kid-lessons" className="mb-8 flex flex-col gap-4">
        <h2 id="kid-lessons" className="text-ink type-heading">
          {k.lessonsHeading}
        </h2>
        <DataTable
          columns={lessonColumns}
          data={detail.lessons}
          caption={k.lessonsCaption}
          getRowId={(row) => row.lesson_id}
          empty={<p className="text-text-muted type-body">{t.grid.noLessonsBody}</p>}
          className="max-h-none"
        />
      </section>

      {detail.unitTests.length > 0 ? (
        <section aria-labelledby="kid-unit-tests" className="mb-8 flex flex-col gap-4">
          <h2 id="kid-unit-tests" className="text-ink type-heading">
            {k.unitTestsHeading}
          </h2>
          <DataTable columns={unitColumns} data={detail.unitTests} caption={k.unitTestsCaption} />
        </section>
      ) : null}
      <section aria-labelledby="kid-attempts" className="flex flex-col gap-4">
        <h2 id="kid-attempts" className="text-ink type-heading">
          {k.attemptsHeading}
        </h2>
        <DataTable
          columns={columns}
          data={detail.attempts}
          caption={k.attemptsCaption}
          getRowId={(row) => row.attempt_id}
          empty={<EmptyState title={k.attemptsEmptyTitle} body={k.attemptsEmptyBody} />}
          className="max-h-none"
        />
      </section>
    </>
  );
}

export { KidScreen };
