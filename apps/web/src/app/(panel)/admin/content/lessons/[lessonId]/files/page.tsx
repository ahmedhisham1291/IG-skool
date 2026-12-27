import type { Metadata } from 'next';

import {
  LessonFilesPanel,
  addLessonFile,
  addLessonLink,
  adminRemoveAttachment,
  getAdminAttachments,
  lessonFilters,
  requestLessonUpload,
  type AdminAttachmentsState,
} from '@/features/attachments';
import { ContentNotFound, LessonHubScreen } from '@/features/content';
import { requireRole } from '@/lib/access';
import { shownCode } from '@/lib/errors';
import { strings } from '@/strings';
import { lessonHub } from '../_hub';

export const metadata: Metadata = { title: strings.content.hub.tabs.files };

/** Admins only, like the attachments area: the same reads and removal, and adding for everyone. */
export default async function LessonFilesPage({
  params,
}: PageProps<'/admin/content/lessons/[lessonId]/files'>) {
  await requireRole(['admin']);
  const hub = await lessonHub((await params).lessonId);
  if (!hub) return <ContentNotFound />;
  const filters = lessonFilters(hub.lesson.id);
  const state = await getAdminAttachments(filters).then(
    (page): AdminAttachmentsState => ({ kind: 'ready', page }),
    (error): AdminAttachmentsState => ({ kind: 'error', code: shownCode(error), filters }),
  );
  return (
    <LessonHubScreen lesson={hub.lesson} current="files" files={hub.files} exam={hub.exam}>
      <LessonFilesPanel
        lesson={{ id: hub.lesson.id, title: hub.lesson.title }}
        state={state}
        remove={adminRemoveAttachment}
        add={{
          requestUpload: requestLessonUpload,
          addFile: addLessonFile,
          addLink: addLessonLink,
        }}
      />
    </LessonHubScreen>
  );
}
