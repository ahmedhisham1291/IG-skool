// A list of attachments in its loading, error, empty and ready states. Takes plain props, so the
// gallery shows every state; the connected lists below wire the hooks to it.
import { Paperclip } from 'lucide-react-native';
import { View } from 'react-native';
import { toViewState, type ViewState } from '@/lib/viewState';
import { strings } from '@/strings';
import { EmptyState, ErrorState, SkeletonGroup, SkeletonRow } from '@/ui';
import type { ListedAttachment } from '../model/listed';
import { AttachmentRow } from '../components/AttachmentRow';
import { useAttachments, useOpenAttachment } from '../hooks/useAttachments';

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
}

export function AttachmentsView(props: AttachmentsViewProps) {
  const { state, showLesson, openingId, onOpen, onRetry, empty } = props;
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
          last={i === state.data.length - 1}
        />
      ))}
    </View>
  );
}

function useList(filter: Parameters<typeof useAttachments>[0]) {
  const query = useAttachments(filter);
  const { open, openingId } = useOpenAttachment();
  return {
    state: toViewState(query),
    openingId,
    onOpen: open,
    onRetry: () => void query.refetch(),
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
  const words = strings.attachments.empty.kid;
  return (
    <AttachmentsView
      {...list}
      showLesson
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
  const words = strings.attachments.empty.class;
  return (
    <AttachmentsView
      {...list}
      showLesson
      empty={{
        ...words,
        actionLabel: onAdd ? strings.attachments.add : undefined,
        onAction: onAdd,
      }}
    />
  );
}
