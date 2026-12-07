// The attachments feature (W16 on the phone): files and links from teachers. Lists for a lesson,
// a class and a kid, opened in the in-app viewer or the browser; and "Add a file" for teachers.
// A parent's kid page shows <KidFiles kidId={...} />.
export { attachmentRoutes } from './model/routes';
export { AddAttachmentScreen } from './screens/AddAttachmentScreen';
export { AttachmentsView, ClassFiles, KidFiles, LessonFiles } from './screens/AttachmentsView';
export { attachmentsGallery } from './screens/gallery';
export * as attachmentSamples from './model/samples';
