// Attachments for teachers on the web (W16): files and links on a lesson, for a whole class or
// one kid. Server-side exports (the page read, actions, the open link) are for route files; the
// screen takes data and actions as props, so the gallery can show it with mocks.

export { addFile, addLink, removeAttachment, requestUpload } from './api/actions';
export { openAttachment } from './api/open';
export { getAttachmentsPage } from './api/queries';
export { ATTACHMENT_ROUTES } from './model/routes';
export type { AttachmentActions, AttachmentItem, AttachmentsPage } from './model/types';
export { AttachmentsScreen } from './screens/attachments-screen';
