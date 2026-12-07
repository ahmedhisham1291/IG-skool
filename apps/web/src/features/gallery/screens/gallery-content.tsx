import {
  ContentSkeleton,
  LessonEditorScreen,
  LessonPreviewScreen,
  SubjectScreen,
  SubjectsScreen,
  VideoStatus,
} from '@/features/content';
import { PanelShell, allNavItems, navFor } from '@/features/panel';
import { strings } from '@/strings';
import {
  mockContentChange,
  mockContentCreate,
  mockSaveLesson,
  mockSignLessonImages,
  mockSignOut,
  mockUploadLessonImage,
} from '../api/mock-actions';
import { mockLesson, mockSubjects, mockSubjectTree } from '../model/mock-content';
import { mockUsers } from '../model/mock-data';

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

export { GalleryContent };
