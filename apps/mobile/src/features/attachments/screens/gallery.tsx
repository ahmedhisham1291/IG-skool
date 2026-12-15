// Attachments in the development gallery, with mock data only. The picker is a stand-in.
import type { ViewState } from '@/lib/viewState';
import { strings } from '@/strings';
import { Screen, samplePictureUri, type GalleryEntry } from '@/ui';
import type { ListedAttachment } from '../model/listed';
import type { AttachValues } from '../model/form';
import {
  CLASS,
  LESSON,
  sampleAttachments,
  sampleClasses,
  sampleLessons,
  sampleOpenedPdf,
  samplePdf,
} from '../model/samples';
import type { OpenedFile } from '../model/viewer';
import { AddAttachmentView } from './AddAttachmentView';
import { AttachmentsView, type RemoveProps } from './AttachmentsView';
import { FileViewerView } from './FileViewerView';

const noop = () => undefined;
const g = 'Attachments';

/** The teacher's own rows (the first two samples) can be removed. */
function removal(asking: ListedAttachment | null): RemoveProps {
  const own = new Set(sampleAttachments.slice(0, 2).map((a) => a.id));
  return {
    canRemove: (a) => own.has(a.id),
    onAsk: noop,
    asking,
    onCancel: noop,
    onConfirm: noop,
    pending: false,
    error: null,
  };
}

function list(state: ViewState<ListedAttachment[]>, remove?: RemoveProps) {
  return (
    <Screen title={strings.teaching.kid.tabs.files} onBack={noop}>
      <AttachmentsView
        state={state}
        showLesson
        openingId={null}
        onOpen={noop}
        onRetry={noop}
        remove={remove}
        empty={{
          ...strings.attachments.empty.class,
          actionLabel: strings.attachments.add,
          onAction: noop,
        }}
      />
    </Screen>
  );
}

function form(
  initial: Partial<AttachValues>,
  extra: Partial<Parameters<typeof AddAttachmentView>[0]> = {},
) {
  return (
    <AddAttachmentView
      lessons={{ status: 'ready', data: sampleLessons }}
      classes={{ status: 'ready', data: sampleClasses }}
      initial={initial}
      onPick={() => Promise.resolve(samplePdf)}
      onSubmit={noop}
      sending={false}
      serverError={null}
      onRetry={noop}
      onBack={noop}
      {...extra}
    />
  );
}

function viewer(title: string, state: ViewState<OpenedFile>) {
  return <FileViewerView title={title} state={state} onClose={noop} onRetry={noop} />;
}

export const attachmentsGallery: GalleryEntry[] = [
  {
    id: 'files-list',
    title: 'Files, list',
    group: g,
    render: () => list({ status: 'ready', data: sampleAttachments }),
  },
  {
    id: 'files-teacher',
    title: 'Files, the teacher can remove their own',
    group: g,
    render: () => list({ status: 'ready', data: sampleAttachments }, removal(null)),
  },
  {
    id: 'files-remove',
    title: 'Files, remove one',
    group: g,
    render: () =>
      list({ status: 'ready', data: sampleAttachments }, removal(sampleAttachments[0] ?? null)),
  },
  {
    id: 'files-empty',
    title: 'Files, empty',
    group: g,
    render: () => list({ status: 'ready', data: [] }),
  },
  {
    id: 'files-loading',
    title: 'Files, loading',
    group: g,
    render: () => list({ status: 'loading' }),
  },
  {
    id: 'files-error',
    title: 'Files, failed',
    group: g,
    render: () =>
      list({ status: 'error', message: strings.errors.internal, offline: false, retrying: false }),
  },
  { id: 'add-file', title: 'Add a file, start', group: g, render: () => form({}) },
  {
    id: 'add-file-ready',
    title: 'Add a file, filled in',
    group: g,
    render: () =>
      form({
        file: samplePdf,
        lessonId: LESSON,
        target: { kind: 'class', id: CLASS },
        note: 'Questions 1 to 8 before Thursday.',
      }),
  },
  {
    id: 'add-link-errors',
    title: 'Add a link, errors',
    group: g,
    render: () =>
      form(
        { mode: 'link', url: 'http://example' },
        { validateOnMount: true, serverError: strings.attachments.form.errors.limit },
      ),
  },
  {
    id: 'add-file-who',
    title: 'Add a file, choose who',
    group: g,
    render: () => form({ file: samplePdf, lessonId: LESSON }, { initialSheet: 'target' }),
  },
  {
    id: 'add-file-loading',
    title: 'Add a file, loading',
    group: g,
    render: () => form({}, { lessons: { status: 'loading' } }),
  },
  {
    id: 'add-file-no-classes',
    title: 'Add a file, no classes',
    group: g,
    render: () => form({}, { classes: { status: 'ready', data: [] } }),
  },
  {
    id: 'file-viewer-pdf',
    title: 'File viewer, a PDF',
    group: g,
    render: () => viewer('Percentages worksheet', { status: 'ready', data: sampleOpenedPdf }),
  },
  {
    id: 'file-viewer-image',
    title: 'File viewer, an image',
    group: g,
    render: () =>
      viewer('Board notes', { status: 'ready', data: { kind: 'image', uri: samplePictureUri } }),
  },
  {
    id: 'file-viewer-loading',
    title: 'File viewer, loading',
    group: g,
    render: () => viewer('Percentages worksheet', { status: 'loading' }),
  },
  {
    id: 'file-viewer-error',
    title: 'File viewer, failed',
    group: g,
    render: () =>
      viewer('Percentages worksheet', {
        status: 'error',
        message: strings.attachments.openFailed,
        offline: false,
        retrying: false,
      }),
  },
];
