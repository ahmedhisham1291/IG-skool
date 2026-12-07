import type { Metadata } from 'next';

import {
  AttemptReviewScreen,
  CLASS_ROUTES,
  ClassNotFound,
  getAttemptReview,
} from '@/features/classes';
import { strings } from '@/strings';

export const metadata: Metadata = { title: strings.classes.title };

export default async function AttemptPage({
  params,
}: PageProps<'/teacher/classes/[classId]/kids/[kidId]/attempts/[attemptId]'>) {
  const { classId, kidId, attemptId } = await params;
  const data = await getAttemptReview(classId, kidId, attemptId);
  if (!data) return <ClassNotFound what="attempt" backHref={CLASS_ROUTES.teacher} />;
  return <AttemptReviewScreen data={data} />;
}
