// The content tools in the gallery, inside the panel shell, with mock data and mock actions.
import type * as React from 'react';

import { LessonTabs } from '../components/lesson-tabs';
import type { LessonSection } from '../model/lesson-hub';
import type { LessonDetail } from '../model/types';
import { ContentSkeleton, LessonHubSkeleton } from './content-states';
import { LessonEditorScreen } from './lesson-editor-screen';
import { LessonHubScreen } from './lesson-hub-screen';
import { LessonLabPanel } from './lesson-lab-panel';
import { LessonPreviewScreen } from './lesson-preview-screen';
import { SubjectScreen } from './subject-screen';
import { SubjectsScreen } from './subjects-screen';
import { PanelShell, allNavItems, mockSignOut, mockUsers, navFor } from '@/features/panel';
import { strings } from '@/strings';
import { galleryEntry, type GalleryEntry } from '@/ui/gallery/entry';
import {
  mockContentChange,
  mockContentCreate,
  mockSaveLesson,
  mockSetLessonsFree,
  mockSignLessonImages,
  mockUploadLessonImage,
} from '../api/mock-actions';
import {
  mockBooksTree,
  mockLesson,
  mockCardLesson,
  mockRecapCardLesson,
  mockIncompleteLesson,
  mockPlacedLesson,
  mockWithdrawnLesson,
  mockSubjects,
  mockSubjectTree,
} from '../model/gallery-mocks';

export type ContentState =
  | 'subjects'
  | 'empty'
  | 'loading'
  | 'subject'
  | 'subject-books'
  | 'subject-book'
  | 'lesson'
  | 'lesson-placed'
  | 'lesson-incomplete'
  | 'lesson-withdrawn'
  | 'lesson-loading'
  | 'preview'
  | 'preview-incomplete'
  | 'preview-card'
  | 'preview-recap-card';

const actions = {
  create: mockContentCreate,
  rename: mockContentChange,
  setPublished: mockContentChange,
  reorder: mockContentChange,
  remove: mockContentChange,
  saveLesson: mockSaveLesson,
  uploadLessonImage: mockUploadLessonImage,
  signLessonImages: mockSignLessonImages,
};

const access = { openToAll: true, setFree: mockSetLessonsFree };

function Body({ state }: { state: ContentState }) {
  switch (state) {
    case 'subjects':
      return <SubjectsScreen subjects={mockSubjects} actions={actions} />;
    case 'empty':
      return <SubjectsScreen subjects={[]} actions={actions} />;
    case 'loading':
      return <ContentSkeleton />;
    case 'subject':
      return <SubjectScreen subject={mockSubjectTree} actions={actions} access={access} />;
    case 'subject-books':
      return <SubjectScreen subject={mockBooksTree} actions={actions} access={access} />;
    case 'subject-book':
      // As an editor sees it once payments are on: the labels only.
      return (
        <SubjectScreen
          subject={mockBooksTree}
          book="Learner 9"
          actions={actions}
          access={{ openToAll: false, setFree: null }}
        />
      );
    case 'lesson':
      return (
        <LessonEditorScreen
          lesson={mockLesson}
          actions={actions}
          access={access}
          tabs={<LessonTabs lessonId={mockLesson.id} current="overview" files exam={false} />}
        />
      );
    case 'lesson-placed':
      return (
        <LessonEditorScreen
          lesson={mockPlacedLesson}
          actions={actions}
          access={access}
          tabs={<LessonTabs lessonId={mockPlacedLesson.id} current="overview" files exam={false} />}
        />
      );
    case 'lesson-incomplete':
      return (
        <LessonEditorScreen
          lesson={mockIncompleteLesson}
          actions={actions}
          access={access}
          tabs={
            <LessonTabs lessonId={mockIncompleteLesson.id} current="overview" files exam={false} />
          }
        />
      );
    case 'lesson-withdrawn':
      return (
        <LessonEditorScreen
          lesson={mockWithdrawnLesson}
          actions={actions}
          access={access}
          tabs={
            <LessonTabs lessonId={mockWithdrawnLesson.id} current="overview" files exam={false} />
          }
        />
      );
    case 'lesson-loading':
      return <LessonHubSkeleton />;
    case 'preview':
      return <LessonPreviewScreen lesson={mockLesson} signPictures={mockSignLessonImages} />;
    case 'preview-incomplete':
      return (
        <LessonPreviewScreen lesson={mockIncompleteLesson} signPictures={mockSignLessonImages} />
      );
    case 'preview-card':
      return <LessonPreviewScreen lesson={mockCardLesson} signPictures={mockSignLessonImages} />;
    case 'preview-recap-card':
      return (
        <LessonPreviewScreen lesson={mockRecapCardLesson} signPictures={mockSignLessonImages} />
      );
  }
}

function AdminFrame({ children }: { children: React.ReactNode }) {
  const items = navFor(allNavItems(strings.panel.nav), (href) => href.startsWith('/admin/'));
  return (
    <PanelShell
      items={items}
      user={mockUsers.admin}
      signOut={mockSignOut}
      activeHref="/admin/content"
    >
      {children}
    </PanelShell>
  );
}

/** The content tools inside the panel shell, with mock data and mock actions. */
function GalleryContent({ state }: { state: ContentState }) {
  return (
    <AdminFrame>
      <Body state={state} />
    </AdminFrame>
  );
}

/**
 * One section of the lesson page in the panel shell, for the galleries of the features that own
 * the sections (questions, attachments, video), with the mock lesson.
 */
function GalleryLessonHub({
  current,
  lesson = mockLesson,
  children,
}: {
  current: Exclude<LessonSection, 'overview'>;
  lesson?: LessonDetail;
  children: React.ReactNode;
}) {
  return (
    <AdminFrame>
      <LessonHubScreen lesson={lesson} current={current} files exam={current === 'exam'}>
        {children}
      </LessonHubScreen>
    </AdminFrame>
  );
}

const lab = (labSlug: string | null) => (
  <GalleryLessonHub current="lab" lesson={{ ...mockLesson, labSlug }}>
    <LessonLabPanel lesson={{ id: mockLesson.id, labSlug }} />
  </GalleryLessonHub>
);

export const contentGallery: GalleryEntry[] = [
  galleryEntry('content-subjects', () => <GalleryContent state="subjects" />),
  galleryEntry('content-empty', () => <GalleryContent state="empty" />),
  galleryEntry('content-loading', () => <GalleryContent state="loading" />),
  galleryEntry('content-subject', () => <GalleryContent state="subject" />),
  galleryEntry('content-subject-books', () => <GalleryContent state="subject-books" />),
  galleryEntry('content-subject-book', () => <GalleryContent state="subject-book" />),
  galleryEntry('content-lesson', () => <GalleryContent state="lesson" />),
  galleryEntry('content-lesson-placed', () => <GalleryContent state="lesson-placed" />),
  galleryEntry('content-lesson-incomplete', () => <GalleryContent state="lesson-incomplete" />),
  galleryEntry('content-lesson-withdrawn', () => <GalleryContent state="lesson-withdrawn" />),
  galleryEntry('content-preview', () => <GalleryContent state="preview" />),
  galleryEntry('content-preview-incomplete', () => <GalleryContent state="preview-incomplete" />),
  galleryEntry('content-preview-card', () => <GalleryContent state="preview-card" />),
  galleryEntry('content-preview-recap-card', () => <GalleryContent state="preview-recap-card" />),
  galleryEntry('lesson-loading', () => <GalleryContent state="lesson-loading" />),
  // The bundled lab runs in a frame from the lab route, which needs a signed-in session.
  galleryEntry('lesson-lab', () => lab(mockLesson.labSlug)),
  galleryEntry('lesson-lab-none', () => lab(null)),
  galleryEntry('lesson-lab-missing', () => lab('y8-9-9-retired-lab')),
  // The panel's first page for an admin.
  galleryEntry('panel-admin', () => <GalleryContent state="subjects" />),
];

export { GalleryLessonHub };
