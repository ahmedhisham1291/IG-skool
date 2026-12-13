// The lesson editor with the video panel in the gallery, with mock data and mock actions.
import {
  LessonEditorScreen,
  mockContentChange,
  mockLesson,
  mockSaveLesson,
  mockSignLessonImages,
  mockUploadLessonImage,
} from '@/features/content';
import { PanelShell, allNavItems, mockSignOut, mockUsers, navFor } from '@/features/panel';
import { VideoPanel } from '../components/video-panel';
import { type UploadState } from '../hooks/use-upload';
import type { LessonVideoRow } from '@ig-skool/shared';
import { strings } from '@/strings';
import { galleryEntry, type GalleryEntry } from '@/ui/gallery/entry';
import { mockPlayback, mockStartUpload, mockVideoRow } from '../api/mock-actions';
import { MOCK_LESSON_ID, mockVideoReady } from '../model/gallery-mocks';

export type VideoState = 'none' | 'uploading' | 'ready' | 'not-configured';

const lessonActions = {
  saveLesson: mockSaveLesson,
  remove: mockContentChange,
  uploadLessonImage: mockUploadLessonImage,
  signLessonImages: mockSignLessonImages,
};
const videoActions = {
  refresh: mockVideoRow,
  startUpload: mockStartUpload,
  addCaptions: mockVideoRow,
  removeCaptions: mockVideoRow,
  playback: mockPlayback,
};

const SETUP: Record<VideoState, { row: LessonVideoRow | null; upload?: UploadState }> = {
  none: { row: null },
  uploading: {
    row: mockVideoReady,
    upload: {
      kind: 'sending',
      fileName: 'area-of-a-circle-v2.mp4',
      progress: 0.42,
      replacing: true,
    },
  },
  ready: { row: mockVideoReady },
  'not-configured': { row: null, upload: { kind: 'failed', code: 'not_configured' } },
};

/** The lesson editor with the video panel in one state, with mock data and mock actions. */
function GalleryVideo({ state }: { state: VideoState }) {
  const items = navFor(allNavItems(strings.panel.nav), (href) => href.startsWith('/admin/'));
  const { row, upload } = SETUP[state];
  return (
    <PanelShell
      items={items}
      user={mockUsers.admin}
      signOut={mockSignOut}
      activeHref="/admin/content"
    >
      <LessonEditorScreen
        lesson={{ ...mockLesson, id: MOCK_LESSON_ID }}
        actions={lessonActions}
        videoPanel={
          <VideoPanel
            lessonId={MOCK_LESSON_ID}
            initial={row}
            actions={videoActions}
            initialUpload={upload}
          />
        }
      />
    </PanelShell>
  );
}

export const videoGallery: GalleryEntry[] = [
  galleryEntry('video-none', () => <GalleryVideo state="none" />),
  galleryEntry('video-uploading', () => <GalleryVideo state="uploading" />),
  galleryEntry('video-ready', () => <GalleryVideo state="ready" />),
  galleryEntry('video-not-configured', () => <GalleryVideo state="not-configured" />),
];
