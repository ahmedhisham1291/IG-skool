import type { Metadata } from 'next';

import { CLASS_ROUTES, ClassNotFound, KidScreen, getKidDetail } from '@/features/classes';
import { strings } from '@/strings';

export const metadata: Metadata = { title: strings.classes.title };

export default async function KidPage({
  params,
}: PageProps<'/teacher/classes/[classId]/kids/[kidId]'>) {
  const { classId, kidId } = await params;
  const detail = await getKidDetail(classId, kidId);
  if (!detail) return <ClassNotFound what="kid" backHref={CLASS_ROUTES.teacher} />;
  return <KidScreen detail={detail} />;
}
