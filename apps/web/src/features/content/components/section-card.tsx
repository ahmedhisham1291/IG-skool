'use client';

import { Video, VideoOff } from 'lucide-react';
import Link from 'next/link';
import type * as React from 'react';

import { cn } from '@/lib/utils';
import { strings } from '@/strings';
import { Button } from '@/ui/button';
import { contentPaths } from '../model/paths';
import type { LessonSummary, SectionUnitTest, SectionWithLessons } from '../model/types';
import { seenElsewhere, unitList, unitName, unitsShowing } from '../model/units';
import { AccessMenu } from './access-menu';
import { RowMenu } from './row-menu';
import { SortableList } from './sortable-list';
import { StatusBadge } from './status-badge';

const t = strings.content;

interface SectionCardProps {
  section: SectionWithLessons;
  /** Whether the subject is published: with this unit, it decides what kids see (adr 0108). */
  subjectPublished: boolean;
  handle: React.ReactNode;
  onAddLesson: () => void;
  onRename: () => void;
  onTogglePublished: () => void;
  onDelete: () => void;
  onReorderLessons: (ids: string[]) => Promise<boolean>;
  /** For an admin only (docs/adr/0127): one lesson, or the whole chapter, Free or Pro. */
  onSetLessonFree?: (lessonId: string, free: boolean) => void;
  onSetAllFree?: (free: boolean) => void;
}

/** A section with its lessons: the section's own actions on top, its lessons as rows. */
function SectionCard({
  section,
  subjectPublished,
  handle,
  onAddLesson,
  onRename,
  onTogglePublished,
  onDelete,
  onReorderLessons,
  onSetLessonFree,
  onSetAllFree,
}: SectionCardProps) {
  const headingId = `section-${section.id}`;
  const name = unitName(section);
  const count = t.counts.lessons(section.lessons.filter((l) => !l.withdrawn).length);
  // Hiding a unit hides its lessons everywhere, the other book's units included (adr 0108):
  // name only those kids see there today.
  const seen = seenElsewhere(section.lessons, section.published && subjectPublished);
  const hideHint =
    seen.length > 0
      ? t.section.hideAlsoHides(t.counts.lessons(seen.length), unitList(unitsShowing(seen)))
      : undefined;
  return (
    <section aria-labelledby={headingId} className="rounded-card border border-line bg-surface">
      <header className="flex min-h-16 items-center gap-3 py-3 pr-3 pl-2 sm:gap-4">
        {handle}
        <div className="flex min-w-0 flex-1 flex-col">
          <h2 id={headingId} className="truncate text-ink type-heading">
            {section.title}
          </h2>
          <span className="text-text-muted tabular-nums type-caption">
            {section.book ? t.section.bookLine(section.book, count) : count}
          </span>
        </div>
        <StatusBadge status={section.published ? 'published' : 'hidden'} />
        <Button variant="secondary" onClick={onAddLesson} className="hidden sm:inline-flex">
          {t.section.addLesson}
        </Button>
        <RowMenu
          label={t.section.actions(name)}
          items={[
            { label: t.section.addLesson, onSelect: onAddLesson },
            { label: t.section.rename, onSelect: onRename },
            {
              label: section.published ? t.section.hide : t.section.publish,
              onSelect: onTogglePublished,
              hint: hideHint,
            },
            ...(onSetAllFree && section.lessons.length > 0
              ? [true, false].map((free) => ({
                  label: t.access.chapterAction(free),
                  onSelect: () => onSetAllFree(free),
                }))
              : []),
            { label: t.section.delete, onSelect: onDelete, danger: true },
          ]}
        />
      </header>
      {section.lessons.length === 0 ? (
        <p className="border-t border-line px-6 py-5 text-text-muted type-body">
          {t.section.empty}
        </p>
      ) : (
        <SortableList
          items={section.lessons}
          getId={(l) => l.id}
          getLabel={(l) => l.title}
          label={t.section.lessonsLabel(name)}
          className="divide-y divide-line border-t border-line"
          onReorder={onReorderLessons}
          renderItem={(lesson, lessonHandle) => (
            <LessonRow lesson={lesson} handle={lessonHandle} onSetFree={onSetLessonFree} />
          )}
        />
      )}
      {section.unitTest ? <UnitTestRow test={section.unitTest} /> : null}
    </section>
  );
}

/** The section's end-of-unit test after its lessons (W66c): opens the exam in the builder. */
function UnitTestRow({ test }: { test: SectionUnitTest }) {
  return (
    <div className="flex min-h-14 items-center gap-3 border-t border-line py-1.5 pr-4 pl-6 sm:gap-4">
      <span className="text-text-muted type-caption">{t.section.unitTest}</span>
      <div className="flex min-w-0 flex-1 flex-col">
        {test.href ? (
          <Link
            href={test.href}
            aria-label={t.section.unitTestOpen(test.title)}
            className="truncate text-ink type-body hover:underline hover:underline-offset-4"
          >
            {test.title}
          </Link>
        ) : (
          <span className="truncate text-ink type-body">{test.title}</span>
        )}
        {test.hidden ? (
          <span className="text-text-muted type-caption">{t.section.unitTestHidden}</span>
        ) : null}
      </div>
      <span className="hidden text-text-muted tabular-nums type-caption sm:inline">
        {t.section.unitTestLine(test.questionCount)}
      </span>
      <StatusBadge
        status={test.withdrawn ? 'withdrawn' : test.published ? 'published' : 'draft'}
        className="w-[100px] justify-center"
      />
    </div>
  );
}

interface LessonRowProps {
  lesson: LessonSummary;
  handle: React.ReactNode;
  onSetFree?: (lessonId: string, free: boolean) => void;
}

function LessonRow({ lesson, handle, onSetFree }: LessonRowProps) {
  const video = lesson.videoStatus ?? 'none';
  const VideoIcon = video === 'none' || video === 'errored' ? VideoOff : Video;
  return (
    <div className="flex min-h-14 items-center gap-3 py-1.5 pr-4 pl-6 sm:gap-4">
      {handle}
      <div className="flex min-w-0 flex-1 flex-col">
        <Link
          href={contentPaths.lesson(lesson.id)}
          aria-label={t.lessonRow.edit(lesson.title)}
          className="truncate text-ink type-body hover:underline hover:underline-offset-4"
        >
          {lesson.title}
        </Link>
        {lesson.withdrawn ? (
          <span className="truncate text-text-muted type-caption">
            {t.withdrawn.row(lesson.withdrawn.reason)}
          </span>
        ) : lesson.hiddenFor?.length ? (
          <span className="truncate text-text-muted type-caption">
            {t.lessonRow.hiddenFromKids(lesson.hiddenFor)}
          </span>
        ) : lesson.comingSoon ? (
          <span className="truncate text-text-muted type-caption">{t.lessonRow.comingSoon}</span>
        ) : null}
        {lesson.alsoIn.length > 0 ? (
          <span className="truncate text-text-muted type-caption">
            {t.lessonRow.alsoIn(unitList(lesson.alsoIn))}
          </span>
        ) : null}
      </div>
      <span
        className={cn(
          'hidden items-center gap-1.5 type-caption sm:flex',
          video === 'errored' ? 'text-danger' : 'text-text-muted',
        )}
      >
        <VideoIcon className="size-4" strokeWidth={1.5} aria-hidden />
        {video === 'none' ? t.lessonRow.noVideo : t.video.statusLabel[video]}
      </span>
      <AccessMenu
        title={lesson.title}
        free={lesson.free === true}
        onChange={onSetFree && ((free) => onSetFree(lesson.id, free))}
      />
      <StatusBadge
        status={lesson.withdrawn ? 'withdrawn' : lesson.status}
        className="w-[100px] justify-center"
      />
    </div>
  );
}

export { SectionCard };
