// The learn feature: the kid's home, sections, lesson pages and the video player.
export { useOutline } from './hooks/useLearn';
export type { Outline, OutlineLesson, OutlineSection, OutlineSubject } from './model/outline';
export { learnRoutes } from './model/routes';
export { LearnScreen } from './screens/LearnScreen';
export { LessonScreen } from './screens/LessonScreen';
export { SectionScreen } from './screens/SectionScreen';
export { learnGallery } from './screens/gallery';
/** Mock outline and lesson for other features' gallery entries and tests. */
export * as learnSamples from './model/samples';
