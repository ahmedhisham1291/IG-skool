// What labs puts in the slots of other features' screens (ADR 0043): the Lab tab of a lesson and the
// rows of a chapter's labs, live and as gallery samples. The tab shows only for a lab this app carries, and opening it
// goes to the lab screen from here, so the lesson screen knows nothing of labs.
import { useRouter } from 'expo-router';
import { strings } from '@/strings';
import type { SlotFills, SlotProps, SlotSample } from '@/ui';
import { LabPanel, LabPanelView } from '../components/LabPanel';
import { LabRow, LabRowView } from '../components/LabRow';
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
      progress={state === 'ready' ? { done: 2, total: 6 } : null}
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
      progress={number === 1 ? { done: 3, total: 8 } : null}
      onOpen={noop}
    />
  );
}

export const labSlots: SlotFills = {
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
