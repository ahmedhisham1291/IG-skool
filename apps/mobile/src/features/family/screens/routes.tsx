// Route entries of the parent's child pages: read and check the ids in the address, then show
// the screen. A malformed id goes back to the family home.
import { Redirect, useLocalSearchParams, useRouter } from 'expo-router';
import { ReviewScreen, useAttemptReview } from '@/features/assessments';
import { ReportsScreen } from '@/features/progress';
import { useRatingAfter } from '@/features/rating';
import { idParam } from '@/lib/routeParams';
import { useBack } from '../hooks/useBack';
import { useKid } from '../hooks/useFamily';
import { familyRoutes } from '../model/routes';
import { kidName } from '../model/summary';
import { DeviceCodeScreen } from './DeviceCodeScreen';
import { EditKidScreen } from './EditKidScreen';
import { KidMistakesScreen } from './KidMistakesScreen';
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

export function KidMistakesRoute() {
  const { kidId } = useIds();
  return kidId ? <KidMistakesScreen key={kidId} kidId={kidId} /> : home;
}

function KidReports({ kidId }: { kidId: string }) {
  const router = useRouter();
  const back = useBack(familyRoutes.kid(kidId));
  const { kid } = useKid(kidId);
  return (
    <ReportsScreen
      kidId={kidId}
      name={kid ? kidName(kid) : undefined}
      onOpen={(attemptId) => router.push(familyRoutes.review(kidId, attemptId))}
      onBack={back}
    />
  );
}

export function KidReportsRoute() {
  const { kidId } = useIds();
  return kidId ? <KidReports key={kidId} kidId={kidId} /> : home;
}

function KidReview({ kidId, attemptId }: { kidId: string; attemptId: string }) {
  const back = useBack(familyRoutes.kid(kidId));
  // A good result is the moment to ask for a rating, once the parent has read it (docs/adr/0167).
  useRatingAfter(useAttemptReview(attemptId).data?.attempt);
  const { kid } = useKid(kidId);
  return (
    <ReviewScreen attemptId={attemptId} onBack={back} student={kid ? kidName(kid) : undefined} />
  );
}

export function KidReviewRoute() {
  const { kidId, attemptId } = useIds();
  return kidId && attemptId ? <KidReview kidId={kidId} attemptId={attemptId} /> : home;
}
