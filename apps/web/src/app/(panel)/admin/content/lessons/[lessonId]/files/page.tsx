import type { Metadata } from 'next';

import {
  LessonFilesPanel,
  adminRemoveAttachment,
  getAdminAttachments,
  lessonFilters,
  type AdminAttachmentsState,
} from '@/features/attachments';
import { ContentNotFound, LessonHubScreen } from '@/features/content';
import { requireRole } from '@/lib/access';
import { strings } from '@/strings';
import { lessonHub } from '../_hub';

export const metadata: Metadata = { title: strings.content.hub.tabs.files };

/** Admins only, like the attachments area: the same reads and the same removal. */
export default async function LessonFilesPage({
  params,
}: PageProps<'/admin/content/lessons/[lessonId]/files'>) {
  await requireRole(['admin']);
  const hub = await lessonHub((await params).lessonId);
  if (!hub) return <ContentNotFound />;
  const filters = lessonFilters(hub.lesson.id);
  const state = await getAdminAttachments(filters).then(
    (page): AdminAttachmentsState => ({ kind: 'ready', page }),
    (): AdminAttachmentsState => ({ kind: 'error', filters }),
  );
  return (
    <LessonHubScreen lesson={hub.lesson} current="files" files={hub.files}>
      <LessonFilesPanel lessonId={hub.lesson.id} state={state} remove={adminRemoveAttachment} />
    </LessonHubScreen>
  );
}
