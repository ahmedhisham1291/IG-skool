import { ChevronLeft } from 'lucide-react';
import Link from 'next/link';

import { pathText } from '@/lib/utils';
import { contentPaths } from '../model/paths';
import type { LessonDetail } from '../model/types';

/**
 * Back to the lesson's subject, or its book there, named by its path: "Mathematics › Mensuration", with the unit's
 * book when it has one: "Mathematics › Learner 9 › Fractions" (docs/adr/0108).
 */
function LessonEyebrow({ lesson }: { lesson: Pick<LessonDetail, 'subject' | 'section'> }) {
  return (
    <Link
      href={contentPaths.subject(lesson.subject.id, lesson.section.book)}
      className="inline-flex min-h-11 items-center gap-1 text-sky-deep hover:underline hover:underline-offset-4"
    >
      <ChevronLeft className="size-4" strokeWidth={1.5} aria-hidden />
      {pathText(lesson.subject.title, lesson.section.book ?? '', lesson.section.title)}
    </Link>
  );
}

export { LessonEyebrow };
