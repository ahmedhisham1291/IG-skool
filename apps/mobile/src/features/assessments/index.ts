// Quizzes and exams in the phone app (W12). The lesson screen opens them with the hrefs below:
//   router.push(assessmentRoutes.quiz(lesson.quizId))
//   router.push(assessmentRoutes.exam(lesson.examId))
export { assessmentRoutes } from './model/routes';
// Whether a quiz or exam draws new questions on each try: the lesson's quiz panel says so there.
export { useFreshQuestions } from './hooks/useFreshQuestions';
// Practice of earlier mistakes asks its questions with the quiz's own parts (docs/adr/0160).
export { QuizView, type QuizViewProps } from './screens/QuizScreen';
export { useAttemptReview } from './hooks/useAttempts';
export { useHelp } from './hooks/useHelp';
export { useQuestionRound } from './hooks/useQuestionRound';
export { QuestionImagesProvider } from './hooks/useQuestionImages';
export { PlayerError, PlayerLoading } from './components/PlayerStates';
export { PlayerHeader } from './components/PlayerHeader';
export * as assessmentSamples from './screens/samples';
export { ExamRoute, QuizRoute, ResultsRoute, ReviewRoute } from './screens/routes';
export { assessmentsGallery } from './screens/gallery';
// The kid's layout mounts it: exam submissions queued on the phone are sent when the app opens.
export { SubmitOutboxHost } from './screens/SubmitOutboxHost';
// The parent's and teacher's areas show a child's closed attempt with the same review.
export { ReviewScreen } from './screens/ReviewScreen';
