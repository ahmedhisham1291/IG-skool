'use client';

import { wholePercent } from '@ig-skool/shared';
import { ChevronLeft, Download, Paperclip } from 'lucide-react';
import Link from 'next/link';
import * as React from 'react';

import { strings } from '@/strings';
import { Button } from '@/ui/button';
import { EmptyState } from '@/ui/empty-state';
import { Field, Input, controlClass } from '@/ui/field';
import { PageHeader } from '@/ui/page-header';
import { ProgressGrid } from '../components/progress-grid';
import { CountStat, Stat, StatRow } from '../components/stat';
import {
  buildClassGrid,
  filterGrid,
  sortKids,
  type GridSort,
  type GridSortKey,
} from '../model/grid';
import { CLASS_ROUTES } from '../model/routes';
import type { ClassProgress } from '../model/types';

const t = strings.classes;
const g = t.grid;

interface ClassScreenProps {
  progress: ClassProgress;
  /** Show the way to the class's attachments (feature.attachments). */
  attachmentsOn: boolean;
}

/** One class: a summary, then every kid by every lesson, with filters and the CSV export. */
function ClassScreen({ progress, attachmentsOn }: ClassScreenProps) {
  const grid = React.useMemo(() => buildClassGrid(progress), [progress]);
  const [sectionId, setSectionId] = React.useState('');
  const [query, setQuery] = React.useState('');
  const [sort, setSort] = React.useState<GridSort>({ key: 'name', desc: false });

  const shown = React.useMemo(() => {
    const filtered = filterGrid(grid, { sectionId, query });
    return { ...filtered, kids: sortKids(filtered.kids, sort) };
  }, [grid, sectionId, query, sort]);

  const onSort = (key: GridSortKey) =>
    setSort((s) => (s.key === key ? { key, desc: !s.desc } : { key, desc: key !== 'name' }));

  const { info } = progress;
  const hasKids = grid.kids.length > 0;

  return (
    <>
      <PageHeader
        eyebrow={
          <Link
            href={CLASS_ROUTES.teacher}
            className="inline-flex items-center gap-1 hover:text-ink"
          >
            <ChevronLeft className="size-4" strokeWidth={1.5} aria-hidden />
            {t.backToClasses}
          </Link>
        }
        title={info.name}
        description={info.subjectTitle}
        actions={
          <>
            {attachmentsOn ? (
              <Button asChild variant="secondary">
                <Link href={CLASS_ROUTES.attachments(info.id)}>
                  <Paperclip strokeWidth={1.5} aria-hidden />
                  {g.attachments}
                </Link>
              </Button>
            ) : null}
            {hasKids ? (
              <Button asChild variant="secondary">
                <a href={CLASS_ROUTES.exportCsv(info.id)} download>
                  <Download strokeWidth={1.5} aria-hidden />
                  {g.exportCsv}
                </a>
              </Button>
            ) : null}
          </>
        }
      />

      <StatRow>
        <CountStat label={t.summary.students} value={grid.kids.length} />
        <Stat
          label={t.summary.completed}
          value={grid.averages.completedPct}
          arcLabel={t.summary.completedLabel(wholePercent(grid.averages.completedPct ?? 0))}
        />
        <Stat
          label={t.summary.grade}
          value={grid.averages.gradePct}
          arcLabel={t.summary.gradeLabel(wholePercent(grid.averages.gradePct ?? 0))}
          emptyText={t.summary.noGrade}
        />
      </StatRow>

      {!hasKids ? (
        <EmptyState title={g.emptyTitle} body={g.emptyBody} />
      ) : (
        <>
          <div className="mb-4 flex flex-wrap items-end gap-4" role="search">
            {grid.sections.length > 1 ? (
              <Field label={g.section} className="w-64">
                {(control) => (
                  <select
                    className={controlClass}
                    {...control}
                    value={sectionId}
                    onChange={(e) => setSectionId(e.target.value)}
                  >
                    <option value="">{g.allSections}</option>
                    {grid.sections.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.title}
                      </option>
                    ))}
                  </select>
                )}
              </Field>
            ) : null}
            <Field label={g.search} className="w-72">
              {(control) => (
                <Input
                  {...control}
                  type="search"
                  autoComplete="off"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                />
              )}
            </Field>
          </div>
          {grid.lessons.length === 0 ? (
            <p className="mb-4 text-text-muted type-body">{g.noLessonsBody}</p>
          ) : null}
          {shown.kids.length === 0 ? (
            <EmptyState
              title={g.noMatchTitle}
              body={g.noMatchBody}
              action={
                <Button variant="secondary" onClick={() => setQuery('')}>
                  {g.clear}
                </Button>
              }
            />
          ) : (
            <ProgressGrid grid={shown} classId={info.id} sort={sort} onSort={onSort} />
          )}
        </>
      )}
    </>
  );
}

export { ClassScreen };
