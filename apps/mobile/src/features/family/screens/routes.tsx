// Route entries of the parent's child pages: read and check the ids in the address, then show
// the screen. A malformed id goes back to the family home.
import { Redirect, useLocalSearchParams } from 'expo-router';
import { ReviewScreen, useAttemptReview } from '@/features/assessments';
import { useRatingAfter } from '@/features/rating';
import { idParam } from '@/lib/routeParams';
import { useBack } from '../hooks/useBack';
import { familyRoutes } from '../model/routes';
import { DeviceCodeScreen } from './DeviceCodeScreen';
import { EditKidScreen } from './EditKidScreen';
import { KidScreen } from './KidScreen';
import { SectionScreen } from './SectionScreen';

function useIds() {
  const params = useLocalSearchParams<Record<string, string>>();
  return {
    kidId: idParam(params.kidId),
    sectionId: idParam(params.sectionId),
    attemptId: idParam(params.attemptId),
  };
}

const home = <Redirect href={familyRoutes.home} />;

export function KidRoute() {
  const { kidId } = useIds();
  return kidId ? <KidScreen key={kidId} kidId={kidId} /> : home;
}

export function EditKidRoute() {
  const { kidId } = useIds();
  return kidId ? <EditKidScreen key={kidId} kidId={kidId} /> : home;
}

export function DeviceCodeRoute() {
  const { kidId } = useIds();
  return kidId ? <DeviceCodeScreen key={kidId} kidId={kidId} /> : home;
}

export function SectionRoute() {
  const { kidId, sectionId } = useIds();
  return kidId && sectionId ? <SectionScreen kidId={kidId} sectionId={sectionId} /> : home;
}

function KidReview({ kidId, attemptId }: { kidId: string; attemptId: string }) {
  const back = useBack(familyRoutes.kid(kidId));
  // A good result is the moment to ask for a rating, once the parent has read it (docs/adr/0167).
  useRatingAfter(useAttemptReview(attemptId).data?.attempt);
  return <ReviewScreen attemptId={attemptId} onBack={back} />;
}

export function KidReviewRoute() {
  const { kidId, attemptId } = useIds();
  return kidId && attemptId ? <KidReview kidId={kidId} attemptId={attemptId} /> : home;
}
