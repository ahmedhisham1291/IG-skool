// The learn feature: the kid's home, sections, lesson pages and the video player.
export { useOutline } from './hooks/useLearn';
export type {
  Outline,
  OutlineBook,
  OutlineLesson,
  OutlineSection,
  OutlineSubject,
} from './model/outline';
export { learnRoutes } from './model/routes';
/** How a chapter's counts read, a chapter of recap videos only included (docs/adr/0137). */
export { countsText } from './components/OutlineRows';
/** The books a placement test can be taken of (docs/adr/0203). */
export { placementBooks, type PlacementBook } from './model/placementBooks';
export { sectionCounts } from './model/chapter';
/** The end-of-unit test of a section (W66c): its line for the progress and teaching screens. */
export { unitTestLine } from './components/UnitTestCard';
export type { OutlineUnitTest } from './model/unitTest';
export { ChapterLabScreen } from './screens/ChapterLabScreen';
export { KidExamRow } from './components/ExamRow';
export { ExamPlanScreen } from './screens/ExamPlanScreen';
export { GoalScreen } from './screens/GoalScreen';
export { LearnScreen } from './screens/LearnScreen';
export { LessonScreen } from './screens/LessonScreen';
/** Sends video progress the server has not confirmed yet (docs/adr/0071); kid area only. */
export { ProgressOutboxHost } from './screens/ProgressOutboxHost';
/** Asks for a kid's lesson list while the app opens (docs/adr/0153); at the root. */
export { OutlineAheadHost } from './screens/OutlineAheadHost';
export { SavedScreen } from './screens/SavedScreen';
export { SearchScreen } from './screens/SearchScreen';
export { SectionScreen } from './screens/SectionScreen';
export { learnGallery } from './screens/gallery';
/** Mock outline and lesson for other features' gallery entries and tests. */
export * as learnSamples from './model/samples';
