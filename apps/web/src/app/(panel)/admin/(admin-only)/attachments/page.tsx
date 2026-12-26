import type { Metadata } from 'next';

import {
  AdminAttachmentsScreen,
  adminRemoveAttachment,
  getAdminAttachments,
  parseAdminFilters,
  type AdminAttachmentsState,
} from '@/features/attachments';
import { featureOn } from '@/lib/feature-switches';
import { strings } from '@/strings';

export const metadata: Metadata = { title: strings.attachments.admin.title };

export default async function AdminAttachmentsPage({
  searchParams,
}: PageProps<'/admin/attachments'>) {
  const filters = parseAdminFilters(await searchParams);
  const [state, teachersOn] = await Promise.all([
    getAdminAttachments(filters).then(
      (page): AdminAttachmentsState => ({ kind: 'ready', page }),
      (): AdminAttachmentsState => ({ kind: 'error', filters }),
    ),
    featureOn('teachers'),
  ]);
  return (
    <AdminAttachmentsScreen state={state} teachersOn={teachersOn} remove={adminRemoveAttachment} />
  );
}
