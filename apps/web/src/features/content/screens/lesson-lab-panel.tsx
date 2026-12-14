import Link from 'next/link';
import { isBundledLab } from '@ig-skool/shared';

import { strings } from '@/strings';
import { Button } from '@/ui/button';
import { EmptyState } from '@/ui/empty-state';
import { Notice } from '@/ui/notice';
import { LabFrame } from '../components/lab-frame';
import { contentPaths } from '../model/paths';
import type { LessonDetail } from '../model/types';

const t = strings.content.hub.lab;

/**
 * The lesson's lab: read only, since labs come from the repository. It is chosen in the
 * overview; a bundled one runs here in its sandbox.
 */
function LessonLabPanel({ lesson }: { lesson: Pick<LessonDetail, 'id' | 'labSlug'> }) {
  const choose = (
    <Button asChild variant="secondary">
      <Link href={contentPaths.lesson(lesson.id)}>{t.choose}</Link>
    </Button>
  );
  if (!lesson.labSlug)
    return <EmptyState title={t.emptyTitle} body={t.emptyBody} action={choose} />;
  if (!isBundledLab(lesson.labSlug)) {
    return (
      <div className="flex flex-col items-start gap-4">
        <Notice tone="error">{t.missing(lesson.labSlug)}</Notice>
        {choose}
      </div>
    );
  }
  return (
    <div className="flex flex-col gap-4">
      <p className="text-text-muted type-body">{t.chosen(lesson.labSlug)}</p>
      <LabFrame slug={lesson.labSlug} />
    </div>
  );
}

export { LessonLabPanel };
