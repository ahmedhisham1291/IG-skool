// The progress feature: the kid's "My progress" screen with grades and attempts. The attempt
// rows and the history hook also serve the parent's and teacher's kid pages.
export { AttemptRow, type AttemptRowProps } from './components/AttemptRow';
export { useAttemptHistory } from './hooks/useProgress';
export { summarize, type Summary } from './model/summary';
export { BadgesScreen } from './screens/BadgesScreen';
export { KidReportsRoute } from './screens/ReportsRoute';
export { ReportsScreen } from './screens/ReportsScreen';
export { ProgressScreen } from './screens/ProgressScreen';
export { progressGallery } from './screens/gallery';
