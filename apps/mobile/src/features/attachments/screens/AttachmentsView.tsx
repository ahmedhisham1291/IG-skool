// A list of attachments in its loading, error, empty and ready states. Takes plain props, so the
// gallery shows every state; the connected lists below wire the hooks to it.
import { Paperclip } from 'lucide-react-native';
import { useState, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { useCurrentUserId } from '@/features/auth';
import { showError } from '@/lib/errors';
import { toViewState, type ViewState } from '@/lib/viewState';
import { strings } from '@/strings';
import {
  Button,
  EmptyState,
  ErrorState,
  Notice,
  Sheet,
  SkeletonGroup,
  SkeletonRow,
  space,
  type ErrorWords,
} from '@/ui';
import { attachmentTitle } from '../model/files';
import type { ListedAttachment } from '../model/listed';
import { AttachmentRow } from '../components/AttachmentRow';
import { useAttachments, useOpenAttachment, useRemoveAttachment } from '../hooks/useAttachments';
import { FileViewer } from './FileViewer';

export interface EmptyCopy {
  title: string;
  body: string;
  actionLabel?: string;
  onAction?: () => void;
}

export interface AttachmentsViewProps {
  state: ViewState<ListedAttachment[]>;
  showLesson: boolean;
  openingId: string | null;
  onOpen: (attachment: ListedAttachment) => void;
  onRetry: () => void;
  empty: EmptyCopy;
  /** Removal, for teachers: which rows may be removed, and the confirmation. */
  remove?: RemoveProps;
  /** The in-app viewer of the file being opened, over the list. */
  viewer?: ReactNode;
}

export interface RemoveProps {
  canRemove: (attachment: ListedAttachment) => boolean;
  onAsk: (attachment: ListedAttachment) => void;
  /** The attachment waiting for confirmation, if any. */
  asking: ListedAttachment | null;
  onCancel: () => void;
  onConfirm: () => void;
  pending: boolean;
  error: ErrorWords | null;
}

function RemoveSheet({ remove }: { remove: RemoveProps }) {
  const words = strings.attachments.remove;
  const name = remove.asking ? attachmentTitle(remove.asking) : '';
  return (
    <Sheet
      visible={remove.asking !== null}
      onClose={remove.onCancel}
      title={words.title(name)}
      description={words.body}
    >
      <View style={styles.actions}>
        {remove.error ? <Notice tone="danger" message={remove.error} /> : null}
        <Button
          label={words.confirm}
          destructive
          onPress={remove.onConfirm}
          loading={remove.pending}
        />
        <Button label={words.keep} variant="secondary" onPress={remove.onCancel} />
      </View>
    </Sheet>
  );
}

export function AttachmentsView(props: AttachmentsViewProps) {
  const { state, showLesson, openingId, onOpen, onRetry, empty, remove } = props;
  if (state.status === 'loading') {
    return (
      <SkeletonGroup>
        <SkeletonRow />
        <SkeletonRow last />
      </SkeletonGroup>
    );
  }
  if (state.status === 'error') {
    return (
      <ErrorState
        message={state.offline ? undefined : state.message}
        offline={state.offline}
        onRetry={onRetry}
        retrying={state.retrying}
      />
    );
  }
  if (state.data.length === 0) {
    return <EmptyState icon={Paperclip} {...empty} />;
  }
  return (
    <View testID="attachments-list">
      {state.data.map((a, i) => (
        <AttachmentRow
          key={a.id}
          attachment={a}
          showLesson={showLesson}
          opening={openingId === a.id}
          onOpen={onOpen}
          onRemove={remove?.canRemove(a) ? remove.onAsk : undefined}
          last={i === state.data.length - 1}
        />
      ))}
      {remove ? <RemoveSheet remove={remove} /> : null}
      {props.viewer}
    </View>
  );
}

function useList(filter: Parameters<typeof useAttachments>[0]) {
  const query = useAttachments(filter);
  const { open, openingId, viewing, close } = useOpenAttachment();
  return {
    state: toViewState(query),
    openingId,
    onOpen: open,
    onRetry: () => void query.refetch(),
    viewer: <FileViewer attachment={viewing} onClose={close} />,
  };
}

/** A teacher removes their own attachments (the server lets authors and admins remove). */
function useRemoval(): RemoveProps {
  const userId = useCurrentUserId();
  const [asking, setAsking] = useState<ListedAttachment | null>(null);
  const mutation = useRemoveAttachment(() => setAsking(null));
  return {
    canRemove: (a) => userId !== null && a.created_by === userId,
    onAsk: (a) => {
      mutation.reset();
      setAsking(a);
    },
    asking,
    onCancel: () => setAsking(null),
    onConfirm: () => {
      if (asking) mutation.mutate(asking);
    },
    pending: mutation.isPending,
    error: mutation.error ? showError(mutation.error) : null,
  };
}

/** The Files tab of a lesson: what the signed-in kid (or parent) may read for it. */
export function LessonFiles({ lessonId }: { lessonId: string }) {
  const list = useList({ lessonId });
  return <AttachmentsView {...list} showLesson={false} empty={strings.learn.files} />;
}

/** Files sent to one kid or to a class they are in; for the parent's and teacher's kid pages. */
export function KidFiles({ kidId, onAdd }: { kidId: string; onAdd?: () => void }) {
  const list = useList({ kidId });
  const remove = useRemoval();
  const words = strings.attachments.empty.kid;
  return (
    <AttachmentsView
      {...list}
      showLesson
      remove={onAdd ? remove : undefined}
      empty={{
        ...words,
        actionLabel: onAdd ? strings.attachments.add : undefined,
        onAction: onAdd,
      }}
    />
  );
}

/** Files sent to one class; for the teacher's class page. */
export function ClassFiles({ classId, onAdd }: { classId: string; onAdd?: () => void }) {
  const list = useList({ classId });
  const remove = useRemoval();
  const words = strings.attachments.empty.class;
  return (
    <AttachmentsView
      {...list}
      showLesson
      remove={onAdd ? remove : undefined}
      empty={{
        ...words,
        actionLabel: onAdd ? strings.attachments.add : undefined,
        onAction: onAdd,
      }}
    />
  );
}

const styles = StyleSheet.create({ actions: { gap: space(3) } });
