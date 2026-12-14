// The lesson page's Files section in the gallery, with mock data and the mock removal.
import { GalleryLessonHub, mockLesson } from '@/features/content';
import { mockDone } from '@/features/panel';
import { galleryEntry, type GalleryEntry } from '@/ui/gallery/entry';
import { lessonFilters, type AdminAttachmentsState } from '../model/admin';
import { mockAdminAttachments } from '../model/gallery-mocks';
import { LessonFilesPanel } from './lesson-files-panel';

const filters = lessonFilters(mockLesson.id);
const rows = mockAdminAttachments.rows.map((row) => ({ ...row, lesson: '' }));

function Files({ state }: { state: AdminAttachmentsState }) {
  return (
    <GalleryLessonHub current="files">
      <LessonFilesPanel lessonId={mockLesson.id} state={state} remove={mockDone} />
    </GalleryLessonHub>
  );
}

export const lessonFilesGallery: GalleryEntry[] = [
  galleryEntry('lesson-files', () => (
    <Files state={{ kind: 'ready', page: { ...mockAdminAttachments, filters, rows } }} />
  )),
  galleryEntry('lesson-files-empty', () => (
    <Files state={{ kind: 'ready', page: { ...mockAdminAttachments, filters, rows: [] } }} />
  )),
  galleryEntry('lesson-files-error', () => <Files state={{ kind: 'error', filters }} />),
];
