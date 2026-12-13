// The content tools in the gallery, inside the panel shell, with mock data and mock actions.
import { VideoStatus } from '../components/video-status';
import { ContentSkeleton } from './content-states';
import { LessonEditorScreen } from './lesson-editor-screen';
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
  mockSignLessonImages,
  mockUploadLessonImage,
} from '../api/mock-actions';
import { mockLesson, mockSubjects, mockSubjectTree } from '../model/gallery-mocks';

export type ContentState = 'subjects' | 'empty' | 'loading' | 'subject' | 'lesson' | 'preview';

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

function Body({ state }: { state: ContentState }) {
  switch (state) {
    case 'subjects':
      return <SubjectsScreen subjects={mockSubjects} actions={actions} />;
    case 'empty':
      return <SubjectsScreen subjects={[]} actions={actions} />;
    case 'loading':
      return <ContentSkeleton />;
    case 'subject':
      return <SubjectScreen subject={mockSubjectTree} actions={actions} />;
    case 'lesson':
      return (
        <LessonEditorScreen
          lesson={mockLesson}
          actions={actions}
          videoPanel={<VideoStatus video={mockLesson.video} />}
        />
      );
    case 'preview':
      return <LessonPreviewScreen lesson={mockLesson} signPictures={mockSignLessonImages} />;
  }
}

/** The content tools inside the panel shell, with mock data and mock actions. */
function GalleryContent({ state }: { state: ContentState }) {
  const items = navFor(allNavItems(strings.panel.nav), (href) => href.startsWith('/admin/'));
  return (
    <PanelShell
      items={items}
      user={mockUsers.admin}
      signOut={mockSignOut}
      activeHref="/admin/content"
    >
      <Body state={state} />
    </PanelShell>
  );
}

export const contentGallery: GalleryEntry[] = [
  galleryEntry('content-subjects', () => <GalleryContent state="subjects" />),
  galleryEntry('content-empty', () => <GalleryContent state="empty" />),
  galleryEntry('content-loading', () => <GalleryContent state="loading" />),
  galleryEntry('content-subject', () => <GalleryContent state="subject" />),
  galleryEntry('content-lesson', () => <GalleryContent state="lesson" />),
  galleryEntry('content-preview', () => <GalleryContent state="preview" />),
  // The panel's first page for an admin.
  galleryEntry('panel-admin', () => <GalleryContent state="subjects" />),
];
