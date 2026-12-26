import Link from 'next/link';
import type * as React from 'react';

import { strings } from '@/strings';
import { Button } from '@/ui/button';
import { PageHeader } from '@/ui/page-header';
import { WithdrawnNotice } from '@/ui/withdrawn-notice';
import { LessonEyebrow } from '../components/lesson-eyebrow';
import { LessonTabs } from '../components/lesson-tabs';
import { StatusBadge } from '../components/status-badge';
import type { LessonHubParts, LessonSection } from '../model/lesson-hub';
import { contentPaths } from '../model/paths';
import type { LessonDetail } from '../model/types';

const t = strings.content;

interface LessonHubScreenProps extends LessonHubParts {
  lesson: LessonDetail;
  /** The section shown; the overview is LessonEditorScreen, with LessonTabs of its own. */
  current: Exclude<LessonSection, 'overview'>;
  /** The section's panel, from the feature that owns it, composed by the route. */
  children: React.ReactNode;
}

/**
 * One section of the lesson page: the lesson's title and state, the section links, then the
 * panel of the feature that owns the section (docs/adr/0053).
 */
function LessonHubScreen({ lesson, current, files, exam, children }: LessonHubScreenProps) {
  return (
    <>
      <PageHeader
        eyebrow={<LessonEyebrow lesson={lesson} />}
        title={lesson.title}
        description={<StatusBadge status={lesson.withdrawn ? 'withdrawn' : lesson.status} />}
        actions={
          <Button asChild variant="tertiary">
            <Link href={contentPaths.preview(lesson.id)}>{t.editor.preview_}</Link>
          </Button>
        }
      />
      <LessonTabs lessonId={lesson.id} current={current} files={files} exam={exam} />
      {lesson.withdrawn ? (
        <WithdrawnNotice withdrawn={lesson.withdrawn} note={t.withdrawn.lessonNote} />
      ) : null}
      <section aria-label={t.hub.tabs[current]} className="flex max-w-[880px] flex-col gap-6">
        {children}
      </section>
    </>
  );
}

export { LessonHubScreen };
