// The lesson page's Files section in the gallery, with mock data and mock actions: the list, the
// add dialog (with a link that is not https, to show its error), empty and failed.
import { GalleryLessonHub, mockLesson } from '@/features/content';
import { mockDone } from '@/features/panel';
import { strings } from '@/strings';
import { galleryEntry, type GalleryEntry } from '@/ui/gallery/entry';
import { mockAttachmentChange, mockRequestUpload } from '../api/mock-actions';
import { lessonFilters, type AdminAttachmentsState } from '../model/admin';
import { mockAdminAttachments } from '../model/gallery-mocks';
import type { AddAttachmentValues } from '../components/add-attachment-dialog';
import { LessonFilesPanel } from './lesson-files-panel';

const filters = lessonFilters(mockLesson.id);
const rows = mockAdminAttachments.rows.map((row) => ({ ...row, lesson: '' }));
const add = {
  requestUpload: mockRequestUpload,
  addFile: mockAttachmentChange,
  addLink: mockAttachmentChange,
};

function Files({
  state,
  initialDialog,
}: {
  state: AdminAttachmentsState;
  initialDialog?: Partial<AddAttachmentValues> & { errors?: { url?: string } };
}) {
  return (
    <GalleryLessonHub current="files">
      <LessonFilesPanel
        lesson={{ id: mockLesson.id, title: mockLesson.title }}
        state={state}
        remove={mockDone}
        add={add}
        initialDialog={initialDialog}
      />
    </GalleryLessonHub>
  );
}

const ready: AdminAttachmentsState = {
  kind: 'ready',
  page: { ...mockAdminAttachments, filters, rows },
};

export const lessonFilesGallery: GalleryEntry[] = [
  galleryEntry('lesson-files', () => <Files state={ready} />),
  galleryEntry('lesson-files-add', () => (
    <Files
      state={ready}
      initialDialog={{
        kind: 'link',
        url: 'http://example.com/ratio-worksheet',
        note: 'Try questions 1 to 6 before the exam.',
        errors: { url: strings.attachments.form.urlInvalid },
      }}
    />
  )),
  galleryEntry('lesson-files-empty', () => (
    <Files state={{ kind: 'ready', page: { ...mockAdminAttachments, filters, rows: [] } }} />
  )),
  galleryEntry('lesson-files-error', () => <Files state={{ kind: 'error', filters }} />),
];
