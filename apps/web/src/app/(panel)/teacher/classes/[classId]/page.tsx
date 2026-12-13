import type { Metadata } from 'next';

import { CLASS_ROUTES, ClassNotFound, ClassScreen, getClassProgress } from '@/features/classes';
import { featureOn } from '@/lib/feature-switches';
import { strings } from '@/strings';

export const metadata: Metadata = { title: strings.classes.title };

export default async function ClassPage({ params }: PageProps<'/teacher/classes/[classId]'>) {
  const { classId } = await params;
  const progress = await getClassProgress(classId);
  if (!progress) return <ClassNotFound what="class" backHref={CLASS_ROUTES.teacher} />;
  return <ClassScreen progress={progress} attachmentsOn={await featureOn('attachments')} />;
}
