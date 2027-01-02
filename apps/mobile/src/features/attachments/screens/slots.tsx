// What attachments puts in the slots of other features' screens (ADR 0043): the lesson's Files
// tab, a kid's files and a class's files, live and as gallery samples. "Add a file" opens the
// teacher's attach route from here, so the host screens know nothing of it.
import { useRouter } from 'expo-router';
import { strings } from '@/strings';
import type { SlotFills, SlotSample } from '@/ui';
import { useAttachments } from '../hooks/useAttachments';
import { attachmentRoutes } from '../model/routes';
import { sampleAttachments } from '../model/samples';
import {
  AttachmentsView,
  ClassFiles,
  KidFiles,
  LessonFiles,
  type EmptyCopy,
} from './AttachmentsView';

const noop = () => undefined;

/** The tab of a lesson is there for lessons with a file or a link only (docs/adr/0197). */
function useLessonHasFiles({ lessonId }: { lessonId: string }): boolean {
  const { data } = useAttachments({ lessonId }, lessonId !== '');
  return (data?.length ?? 0) > 0;
}

function SampleList(props: {
  state: SlotSample;
  showLesson: boolean;
  count?: number;
  empty: EmptyCopy;
}) {
  const data = props.state === 'empty' ? [] : sampleAttachments.slice(0, props.count);
  return (
    <AttachmentsView
      state={{ status: 'ready', data }}
      showLesson={props.showLesson}
      openingId={null}
      onOpen={noop}
      onRetry={noop}
      empty={props.empty}
    />
  );
}

function LiveKidFiles({ kidId, canAdd }: { kidId: string; canAdd: boolean }) {
  const router = useRouter();
  const onAdd = canAdd ? () => router.push(attachmentRoutes.add({ kidId })) : undefined;
  return <KidFiles kidId={kidId} onAdd={onAdd} />;
}

function LiveClassFiles({ classId }: { classId: string }) {
  const router = useRouter();
  return (
    <ClassFiles classId={classId} onAdd={() => router.push(attachmentRoutes.add({ classId }))} />
  );
}

export const attachmentSlots: SlotFills = {
  lessonFiles: {
    live: LessonFiles,
    useHasContent: useLessonHasFiles,
    sample: ({ state }) => (
      <SampleList state={state} showLesson={false} count={2} empty={strings.learn.files} />
    ),
  },
  kidFiles: {
    live: LiveKidFiles,
    sample: ({ state }) => (
      <SampleList state={state} showLesson empty={strings.attachments.empty.kid} />
    ),
    action: ({ kidId }) => attachmentRoutes.add({ kidId }),
  },
  classFiles: {
    live: LiveClassFiles,
    sample: ({ state }) => (
      <SampleList state={state} showLesson empty={strings.attachments.empty.class} />
    ),
    action: ({ classId }) => attachmentRoutes.add({ classId }),
  },
};
