import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import {
  AttachmentsScreen,
  addFile,
  addLink,
  getAttachmentsPage,
  removeAttachment,
  requestUpload,
} from '@/features/attachments';
import { CLASS_ROUTES, ClassNotFound } from '@/features/classes';
import { featureOn } from '@/lib/feature-switches';
import { strings } from '@/strings';

export const metadata: Metadata = { title: strings.attachments.title };

const actions = { requestUpload, addFile, addLink, remove: removeAttachment };

export default async function AttachmentsPage({
  params,
  searchParams,
}: PageProps<'/teacher/classes/[classId]/attachments'>) {
  // A feature that is off shows no entry point, and its page does not exist.
  if (!(await featureOn('attachments'))) notFound();
  const { classId } = await params;
  const { lesson } = await searchParams;
  const page = await getAttachmentsPage(classId, typeof lesson === 'string' ? lesson : undefined);
  if (!page) return <ClassNotFound what="class" backHref={CLASS_ROUTES.teacher} />;
  return (
    <AttachmentsScreen
      page={page}
      classHref={CLASS_ROUTES.teacherClass(page.info.id)}
      actions={actions}
    />
  );
}
