import type { Metadata } from 'next';

import {
  AdminAttachmentsScreen,
  adminRemoveAttachment,
  getAdminAttachments,
  parseAdminFilters,
  type AdminAttachmentsState,
} from '@/features/attachments';
import { strings } from '@/strings';

export const metadata: Metadata = { title: strings.attachments.admin.title };

export default async function AdminAttachmentsPage({
  searchParams,
}: PageProps<'/admin/attachments'>) {
  const filters = parseAdminFilters(await searchParams);
  const state = await getAdminAttachments(filters).then(
    (page): AdminAttachmentsState => ({ kind: 'ready', page }),
    (): AdminAttachmentsState => ({ kind: 'error', filters }),
  );
  return <AdminAttachmentsScreen state={state} remove={adminRemoveAttachment} />;
}
