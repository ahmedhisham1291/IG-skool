// Quizzes and exams in the phone app (W12). The lesson screen opens them with the hrefs below:
//   router.push(assessmentRoutes.quiz(lesson.quizId))
//   router.push(assessmentRoutes.exam(lesson.examId))
export { assessmentRoutes } from './model/routes';
export { ExamRoute, QuizRoute, ResultsRoute, ReviewRoute } from './screens/routes';
export { assessmentsGallery } from './screens/gallery';
// The kid's layout mounts it: exam submissions queued on the phone are sent when the app opens.
export { SubmitOutboxHost } from './screens/SubmitOutboxHost';
// The parent's and teacher's areas show a child's closed attempt with the same review.
export { ReviewScreen } from './screens/ReviewScreen';
