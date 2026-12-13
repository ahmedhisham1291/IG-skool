'use client';

import { ChevronLeft, Play, VideoOff } from 'lucide-react';
import { isBundledLab } from '@ig-skool/shared';
import Link from 'next/link';
import * as React from 'react';

import { cn, pathText } from '@/lib/utils';
import { strings } from '@/strings';
import { Notice } from '@/ui/notice';
import { PageHeader } from '@/ui/page-header';
import { NotesPreview } from '../components/notes-preview';
import { useLessonPictures, type SignPictures } from '../hooks/use-lesson-pictures';
import { contentPaths } from '../model/paths';
import type { LessonDetail } from '../model/types';

const t = strings.content.preview;
const TABS = ['notes', 'quiz', 'exam', 'files', 'lab'] as const;
type Tab = (typeof TABS)[number];

/**
 * A bundled lab in a sandboxed frame: scripts run, but with an opaque origin (no
 * allow-same-origin), so the lab cannot read the panel; its route adds a strict policy of its own.
 */
function LabFrame({ slug }: { slug: string }) {
  return (
    <div className="flex flex-col gap-3">
      <iframe
        src={contentPaths.lab(slug)}
        sandbox="allow-scripts"
        referrerPolicy="no-referrer"
        title={t.labFrame(slug)}
        className="h-[640px] w-full rounded-card border border-line bg-surface"
      />
      <p className="text-text-muted type-caption">{t.labNote}</p>
    </div>
  );
}

/**
 * The lesson as a student sees it in the phone app (docs/DESIGN.md, "Layout": the video edge to
 * edge at the top, the title, then one segmented control). Read only.
 */
function LessonPreviewScreen({
  lesson,
  signPictures,
}: {
  lesson: LessonDetail;
  signPictures: SignPictures;
}) {
  const [tab, setTab] = React.useState<Tab>('notes');
  const pictures = useLessonPictures(lesson.id, lesson.notesMd, signPictures);
  const videoReady = lesson.video?.status === 'ready';
  const live = lesson.status === 'published' && lesson.parentsPublished;
  const lab = isBundledLab(lesson.labSlug) ? lesson.labSlug : null;
  const tabs = TABS.filter((key) => key !== 'lab' || lab !== null);

  return (
    <>
      <PageHeader
        eyebrow={
          <Link
            href={contentPaths.lesson(lesson.id)}
            className="inline-flex min-h-11 items-center gap-1 text-sky-deep hover:underline hover:underline-offset-4"
          >
            <ChevronLeft className="size-4" strokeWidth={1.5} aria-hidden />
            {t.back}
          </Link>
        }
        title={t.title}
        description={t.description}
      />
      {live ? null : <Notice className="mb-8 max-w-[640px]">{t.draftBadge}</Notice>}

      <figure
        aria-label={t.frameLabel}
        className="mx-auto w-full max-w-[390px] overflow-hidden rounded-sheet border border-line bg-paper"
      >
        <div
          role="img"
          aria-label={`${t.videoLabel}: ${videoReady ? t.videoReady : t.videoMissing}`}
          className="flex aspect-video flex-col items-center justify-center gap-3 bg-ink px-8 text-center"
        >
          {videoReady ? (
            <span className="flex size-14 items-center justify-center rounded-full bg-on-ink">
              <Play className="ml-0.5 size-6 fill-ink text-ink" strokeWidth={1.5} aria-hidden />
            </span>
          ) : (
            <VideoOff className="size-7 text-on-ink-muted" strokeWidth={1.5} aria-hidden />
          )}
          <span className="text-on-ink-muted type-caption">
            {videoReady ? t.videoReady : t.videoMissing}
          </span>
        </div>

        <div className="flex flex-col gap-5 px-6 pt-6 pb-8">
          <div className="flex flex-col gap-2">
            <p className="text-text-muted type-caption">
              {pathText(lesson.subject.title, lesson.section.title)}
            </p>
            <h2 className="text-ink type-title">{lesson.title}</h2>
            {lesson.summary ? (
              <p className="text-text-muted type-body-lg">{lesson.summary}</p>
            ) : null}
          </div>

          <div
            role="tablist"
            aria-label={t.tabsLabel}
            className={cn(
              'grid gap-1 rounded-control bg-fill p-1',
              tabs.length === 5 ? 'grid-cols-5' : 'grid-cols-4',
            )}
          >
            {tabs.map((key) => (
              <button
                key={key}
                type="button"
                role="tab"
                id={`preview-tab-${key}`}
                aria-selected={tab === key}
                aria-controls="preview-panel"
                onClick={() => setTab(key)}
                className={cn(
                  'h-11 rounded-[10px] type-label transition-colors duration-(--duration-press)',
                  tab === key
                    ? 'bg-surface text-ink shadow-[0_0_0_1px_var(--line)]'
                    : 'text-text-muted hover:text-ink',
                )}
              >
                {t.tabs[key]}
              </button>
            ))}
          </div>

          <div id="preview-panel" role="tabpanel" aria-labelledby={`preview-tab-${tab}`}>
            {tab === 'lab' && lab !== null ? (
              <LabFrame slug={lab} />
            ) : tab !== 'notes' ? (
              <p className="text-text-muted type-body">{t.elsewhere}</p>
            ) : lesson.notesMd.trim() ? (
              <NotesPreview
                source={lesson.notesMd}
                links={pictures.links}
                missing={pictures.missing}
                onBroken={pictures.refresh}
              />
            ) : (
              <p className="text-text-muted type-body">{t.notesEmpty}</p>
            )}
          </div>
        </div>
      </figure>
    </>
  );
}

export { LessonPreviewScreen };
