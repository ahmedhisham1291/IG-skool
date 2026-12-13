// What labs puts in the slots of other features' screens (ADR 0043): the Lab tab of a lesson,
// live and as a gallery sample. The tab shows only for a lab this app carries, and opening it
// goes to the lab screen from here, so the lesson screen knows nothing of labs.
import { useRouter } from 'expo-router';
import { strings } from '@/strings';
import type { SlotFills, SlotSample } from '@/ui';
import { LabPanel, LabPanelView } from '../components/LabPanel';
import { hasLab, labPage, labTitle } from '../model/page';
import { labRoutes } from '../model/routes';

const noop = () => undefined;

function LiveLessonLab({ slug }: { slug: string }) {
  const router = useRouter();
  return <LabPanel slug={slug} onOpen={() => router.push(labRoutes.lab(slug))} />;
}

function SampleLessonLab({ slug, state }: { slug: string; state: SlotSample }) {
  const html = labPage(slug);
  return (
    <LabPanelView
      title={(html && labTitle(html)) ?? strings.labs.title}
      progress={state === 'ready' ? { done: 2, total: 6 } : null}
      onOpen={noop}
    />
  );
}

export const labSlots: SlotFills = {
  lessonLab: {
    live: LiveLessonLab,
    sample: SampleLessonLab,
    action: ({ slug }) => labRoutes.lab(slug),
    shows: ({ slug }) => hasLab(slug),
  },
};
