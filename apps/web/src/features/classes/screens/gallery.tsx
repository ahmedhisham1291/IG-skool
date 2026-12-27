// The class pages in the gallery, inside the panel shell, with mock data and mock actions.
import { AdminClassScreen } from './admin-class-screen';
import { AdminClassesScreen } from './admin-classes-screen';
import type { ReviewQuestion } from '@ig-skool/shared';

import { sampleFigure } from '@/ui/gallery/figures';
import { AttemptReviewScreen } from './attempt-review-screen';
import { ClassScreen } from './class-screen';
import { ClassNotFound, ClassSkeleton } from './class-states';
import { KidScreen } from './kid-screen';
import { TeacherClassesScreen } from './teacher-classes-screen';
import {
  PanelShell,
  TEACHERS_ON,
  allNavItems,
  mockSignOut,
  mockUsers,
  navFor,
} from '@/features/panel';
import { strings } from '@/strings';
import { galleryEntry, type GalleryEntry } from '@/ui/gallery/entry';
import { mockClassChange, mockClassCreate, mockFindKids } from '../api/mock-actions';
import {
  mockAdminClass,
  mockAttemptReview,
  mockClassList,
  mockClassProgress,
  mockEmptyClassProgress,
  mockKidDetail,
  mockKidMatches,
  mockSubjectOptions,
  mockTeacherClasses,
  mockTeacherOptions,
} from '../model/gallery-mocks';

export type ClassesGalleryId =
  | 'classes-admin'
  | 'class-admin'
  | 'classes-teacher'
  | 'classes-teacher-empty'
  | 'class-progress'
  | 'class-progress-empty'
  | 'class-loading'
  | 'class-not-found'
  | 'kid-detail'
  | 'attempt-review'
  | 'attempt-review-figure';

const adminActions = {
  create: mockClassCreate,
  update: mockClassChange,
  remove: mockClassChange,
  findKids: mockFindKids,
  addMember: mockClassChange,
  removeMember: mockClassChange,
};

/** A question with a figure and a solution with one, answered wrongly. */
function reviewedFigure(): ReviewQuestion {
  const { question, solutionMd, solutionFigure } = sampleFigure('grid');
  return {
    ...question,
    answer: { text: '(2, 1)' },
    is_correct: false,
    feedback: 'incorrect',
    marks_awarded: 0,
    correct_choice: null,
    solution_md: solutionMd,
    ...(solutionFigure ? { solution_figure: solutionFigure } : {}),
  };
}

function Body({ id }: { id: ClassesGalleryId }) {
  switch (id) {
    case 'classes-admin':
      return (
        <AdminClassesScreen
          state={{
            kind: 'ready',
            classes: mockClassList,
            subjects: mockSubjectOptions,
            teachers: mockTeacherOptions,
          }}
          actions={adminActions}
        />
      );
    case 'class-admin':
      return (
        <AdminClassScreen
          detail={mockAdminClass}
          teachers={mockTeacherOptions}
          actions={adminActions}
          initialSearch={{ query: 'rania.samir@family.example', matches: mockKidMatches }}
        />
      );
    case 'classes-teacher':
      return <TeacherClassesScreen state={{ kind: 'ready', classes: mockTeacherClasses }} />;
    case 'classes-teacher-empty':
      return <TeacherClassesScreen state={{ kind: 'ready', classes: [] }} />;
    case 'class-progress':
      return <ClassScreen progress={mockClassProgress} attachmentsOn />;
    case 'class-progress-empty':
      return <ClassScreen progress={mockEmptyClassProgress} attachmentsOn />;
    case 'class-loading':
      return <ClassSkeleton />;
    case 'class-not-found':
      return <ClassNotFound what="class" backHref="/teacher/classes" />;
    case 'kid-detail':
      return <KidScreen detail={mockKidDetail} />;
    case 'attempt-review':
      return (
        <AttemptReviewScreen
          data={{ info: mockKidDetail.info, kid: mockKidDetail.kid, review: mockAttemptReview }}
        />
      );
    case 'attempt-review-figure':
      return (
        <AttemptReviewScreen
          data={{
            info: mockKidDetail.info,
            kid: mockKidDetail.kid,
            review: { ...mockAttemptReview, questions: [reviewedFigure()] },
          }}
        />
      );
  }
}

const ADMIN_IDS: ReadonlySet<ClassesGalleryId> = new Set(['classes-admin', 'class-admin']);

/** The class pages inside the panel shell, with mock data and mock actions. */
function GalleryClasses({ id }: { id: ClassesGalleryId }) {
  const admin = ADMIN_IDS.has(id);
  const area = admin ? '/admin/' : '/teacher/';
  const items = navFor(
    allNavItems(strings.panel.nav),
    (href) => href.startsWith(area),
    TEACHERS_ON,
  );
  return (
    <PanelShell
      items={items}
      user={admin ? mockUsers.admin : mockUsers.teacher}
      signOut={mockSignOut}
      activeHref={admin ? '/admin/classes' : '/teacher/classes'}
    >
      <Body id={id} />
    </PanelShell>
  );
}

export const classesGallery: GalleryEntry[] = [
  galleryEntry('classes-admin', () => <GalleryClasses id="classes-admin" />),
  galleryEntry('class-admin', () => <GalleryClasses id="class-admin" />),
  galleryEntry('classes-teacher', () => <GalleryClasses id="classes-teacher" />),
  galleryEntry('classes-teacher-empty', () => <GalleryClasses id="classes-teacher-empty" />),
  galleryEntry('class-progress', () => <GalleryClasses id="class-progress" />),
  galleryEntry('class-progress-empty', () => <GalleryClasses id="class-progress-empty" />),
  galleryEntry('class-loading', () => <GalleryClasses id="class-loading" />),
  galleryEntry('class-not-found', () => <GalleryClasses id="class-not-found" />),
  galleryEntry('kid-detail', () => <GalleryClasses id="kid-detail" />),
  galleryEntry('attempt-review', () => <GalleryClasses id="attempt-review" />),
  galleryEntry('attempt-review-figure', () => <GalleryClasses id="attempt-review-figure" />),
  // The panel's first page for a teacher.
  galleryEntry('panel-teacher', () => <GalleryClasses id="classes-teacher" />),
];
