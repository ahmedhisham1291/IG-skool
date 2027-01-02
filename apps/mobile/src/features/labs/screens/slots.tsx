// What labs puts in the slots of other features' screens (ADR 0043): the Lab tab of a lesson and the
// rows of a chapter's labs, live and as gallery samples. The tab shows only for a lab this app carries, and opening it
// goes to the lab screen from here, so the lesson screen knows nothing of labs.
import { useRouter } from 'expo-router';
import { strings } from '@/strings';
import type { SlotFills, SlotProps, SlotSample } from '@/ui';
import { KidLabs, KidLabsView } from '../components/KidLabs';
import { LabCardView, LabNudgeView } from '../components/LabCard';
import { LabPanel, LabPanelView } from '../components/LabPanel';
import { LabRow, LabRowView } from '../components/LabRow';
import { useLabState, useQuizLab } from '../hooks/useLabs';
import { hasLab, labName } from '../model/page';
import { labRoutes } from '../model/routes';

const noop = () => undefined;

function LiveLessonLab({ slug }: { slug: string }) {
  const router = useRouter();
  return <LabPanel slug={slug} onOpen={() => router.push(labRoutes.lab(slug))} />;
}

function SampleLessonLab({ slug, state }: { slug: string; state: SlotSample }) {
  return (
    <LabPanelView
      title={labName(slug) ?? strings.labs.title}
      progress={state === 'ready' ? { done: 2, total: 6, finished: false } : null}
      onOpen={noop}
    />
  );
}

function LiveLabRow({ slug, ...row }: SlotProps['labRow']) {
  const router = useRouter();
  return <LabRow {...row} slug={slug} onOpen={() => router.push(labRoutes.lab(slug))} />;
}

/** The first lab of a sample list is started, the others are not. */
function SampleLabRow({ title, number, last }: SlotProps['labRow'] & { state: SlotSample }) {
  return (
    <LabRowView
      title={title}
      number={number}
      last={last}
      progress={number === 1 ? { done: 3, total: 8, finished: false } : null}
      onOpen={noop}
    />
  );
}

function LiveLabCard({ slug }: { slug: string }) {
  const router = useRouter();
  return <LabCardView state={useLabState(slug)} onOpen={() => router.push(labRoutes.lab(slug))} />;
}

function LiveLabBeforeQuiz({ slug }: { slug: string }) {
  const router = useRouter();
  if (useLabState(slug)?.finished) return null;
  return <LabNudgeView when="before" onOpen={() => router.push(labRoutes.lab(slug))} />;
}

function LiveLabAfterQuiz({ assessmentId }: { assessmentId: string }) {
  const router = useRouter();
  const { data: slug } = useQuizLab(assessmentId);
  if (!hasLab(slug)) return null;
  return <LabNudgeView when="after" onOpen={() => router.push(labRoutes.lab(slug))} />;
}

const sampleState = (state: SlotSample) =>
  state === 'ready' ? { done: 4, total: 12, finished: false } : null;

export const labSlots: SlotFills = {
  labCard: {
    live: LiveLabCard,
    sample: ({ state }) => <LabCardView state={sampleState(state)} onOpen={noop} />,
    shows: ({ slug }) => hasLab(slug),
  },
  labBeforeQuiz: {
    live: LiveLabBeforeQuiz,
    sample: () => <LabNudgeView when="before" onOpen={noop} />,
    shows: ({ slug }) => hasLab(slug),
  },
  labAfterQuiz: {
    live: LiveLabAfterQuiz,
    sample: () => <LabNudgeView when="after" onOpen={noop} />,
  },
  kidLabs: {
    live: KidLabs,
    sample: ({ lessons }) => (
      <KidLabsView
        labs={lessons.map((lesson, i) => ({
          lesson,
          state:
            i === 0
              ? { done: 12, total: 12, finished: true }
              : sampleState(i === 1 ? 'ready' : 'empty'),
        }))}
      />
    ),
  },
  labRow: {
    live: LiveLabRow,
    sample: SampleLabRow,
    action: ({ slug }) => labRoutes.lab(slug),
    shows: ({ slug }) => hasLab(slug),
  },
  lessonLab: {
    live: LiveLessonLab,
    sample: SampleLessonLab,
    action: ({ slug }) => labRoutes.lab(slug),
    shows: ({ slug }) => hasLab(slug),
  },
};
