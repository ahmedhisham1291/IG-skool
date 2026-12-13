// The attachments feature (W16 on the phone): files and links from teachers. Lists for a lesson,
// a class and a kid, opened in the in-app viewer or the browser; and "Add a file" for teachers.
// Other features show these lists through the slots of src/ui/slots.tsx, filled in src/slots.ts.
export { attachmentRoutes } from './model/routes';
export { AddAttachmentScreen } from './screens/AddAttachmentScreen';
export { AttachmentsView, ClassFiles, KidFiles, LessonFiles } from './screens/AttachmentsView';
export { attachmentsGallery } from './screens/gallery';
export { attachmentSlots } from './screens/slots';
export * as attachmentSamples from './model/samples';
