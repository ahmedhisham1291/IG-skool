// The lesson page's Quiz and Exam sections in the gallery, with mock data.
import { GalleryLessonHub, mockLesson } from '@/features/content';
import { galleryEntry, type GalleryEntry } from '@/ui/gallery/entry';
import { mockExamValues, mockPooledItems } from '../model/gallery-mocks';
import type { LessonAssessmentState } from '../model/types';
import { LessonAssessmentPanel } from './lesson-assessment-panel';

const quiz: LessonAssessmentState = {
  kind: 'ready',
  assessment: {
    id: '40000000-0000-4000-8000-000000000091',
    values: {
      ...mockExamValues,
      kind: 'quiz',
      title: 'Area of a circle: quiz',
      published: false,
      items: mockPooledItems,
    },
    updatedAt: '2026-12-07T10:00:00.000000+00:00',
  },
};
const exam: LessonAssessmentState = {
  kind: 'ready',
  assessment: {
    id: '40000000-0000-4000-8000-000000000092',
    values: mockExamValues,
    updatedAt: '2026-12-07T10:00:00.000000+00:00',
  },
};

function Section({ kind, state }: { kind: 'quiz' | 'exam'; state: LessonAssessmentState }) {
  return (
    <GalleryLessonHub current={kind}>
      <LessonAssessmentPanel lessonId={mockLesson.id} kind={kind} state={state} />
    </GalleryLessonHub>
  );
}

export const lessonAssessmentGallery: GalleryEntry[] = [
  galleryEntry('lesson-quiz', () => <Section kind="quiz" state={quiz} />),
  galleryEntry('lesson-exam', () => <Section kind="exam" state={exam} />),
  galleryEntry('lesson-exam-empty', () => (
    <Section kind="exam" state={{ kind: 'ready', assessment: null }} />
  )),
  galleryEntry('lesson-quiz-error', () => <Section kind="quiz" state={{ kind: 'error' }} />),
];
