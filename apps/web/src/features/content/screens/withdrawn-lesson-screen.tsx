'use client';

import Link from 'next/link';
import type * as React from 'react';

import { strings } from '@/strings';
import { Button } from '@/ui/button';
import { PageHeader } from '@/ui/page-header';
import { WithdrawnNotice } from '@/ui/withdrawn-notice';
import { LessonEyebrow } from '../components/lesson-eyebrow';
import { NotesPreview } from '../components/notes-preview';
import { StatusBadge } from '../components/status-badge';
import { useLessonPictures, type SignPictures } from '../hooks/use-lesson-pictures';
import { contentPaths } from '../model/paths';
import type { LessonDetail } from '../model/types';

const t = strings.content;

interface WithdrawnLessonScreenProps {
  lesson: LessonDetail;
  withdrawn: NonNullable<LessonDetail['withdrawn']>;
  signPictures: SignPictures;
  tabs: React.ReactNode;
}

/** A lesson its file in the repository withdrew (docs/adr/0129): the reason and its text, read only. */
function WithdrawnLessonScreen({
  lesson,
  withdrawn,
  signPictures,
  tabs,
}: WithdrawnLessonScreenProps) {
  const pictures = useLessonPictures(lesson.id, lesson.notesMd, signPictures);
  return (
    <>
      <PageHeader
        eyebrow={<LessonEyebrow lesson={lesson} />}
        title={lesson.title}
        description={<StatusBadge status="withdrawn" />}
        actions={
          <Button asChild variant="tertiary">
            <Link href={contentPaths.preview(lesson.id)}>{t.editor.preview_}</Link>
          </Button>
        }
      />
      {tabs}
      <WithdrawnNotice withdrawn={withdrawn} note={t.withdrawn.lessonNote} />
      <div className="flex max-w-[640px] flex-col gap-6">
        {lesson.summary ? <p className="text-ink type-body">{lesson.summary}</p> : null}
        <NotesPreview
          source={lesson.notesMd}
          kind={lesson.kind}
          links={pictures.links}
          missing={pictures.missing}
          onBroken={pictures.refresh}
        />
      </div>
    </>
  );
}

export { WithdrawnLessonScreen };
