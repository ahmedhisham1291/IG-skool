// Content tools: subjects, sections and lessons, their order, the lesson editor and the student
// preview. Server-side exports (queries, actions) are for route files; screens get data and
// actions as props, so the gallery can show them with mocks.

export {
  createContent,
  removeContent,
  renameContent,
  reorderContent,
  saveLesson,
  setPublished,
} from './api/actions';
export { signLessonImages, uploadLessonImage } from './api/images';
export { getLesson, getSubjectTree, listSubjects } from './api/queries';
export { VideoStatus } from './components/video-status';
export { contentPaths } from './model/paths';
export type { ContentResult } from './model/result';
export type { ContentActions, LessonDetail, SubjectSummary, SubjectTree } from './model/types';
export { ContentNotFound, ContentSkeleton } from './screens/content-states';
export { LessonEditorScreen } from './screens/lesson-editor-screen';
export { LessonPreviewScreen } from './screens/lesson-preview-screen';
export { SubjectScreen } from './screens/subject-screen';
export { SubjectsScreen } from './screens/subjects-screen';
export { contentGallery } from './screens/gallery';
// For the video panel's gallery, which shows the lesson editor.
export { mockLesson } from './model/gallery-mocks';
export {
  mockContentChange,
  mockSaveLesson,
  mockSignLessonImages,
  mockUploadLessonImage,
} from './api/mock-actions';
