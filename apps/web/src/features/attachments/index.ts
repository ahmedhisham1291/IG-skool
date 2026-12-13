// Attachments on the web: for teachers (W16), files and links on a lesson, for a whole class or
// one kid; for admins (W23), every attachment with filters and removal. Server-side exports (the page read, actions, the open link) are for route files; the
// screen takes data and actions as props, so the gallery can show it with mocks.

export { addFile, addLink, removeAttachment, requestUpload } from './api/actions';
export { adminRemoveAttachment } from './api/admin-actions';
export { getAdminAttachments } from './api/admin-queries';
export {
  parseAdminFilters,
  type AdminAttachmentsPage,
  type AdminAttachmentsState,
} from './model/admin';
export { openAttachment } from './api/open';
export { getAttachmentsPage } from './api/queries';
export { ATTACHMENT_ROUTES } from './model/routes';
export type { AttachmentActions, AttachmentItem, AttachmentsPage } from './model/types';
export { AdminAttachmentsScreen } from './screens/admin-attachments-screen';
export { AttachmentsScreen } from './screens/attachments-screen';
export { attachmentsGallery } from './screens/gallery';
