// "Show the app tour" in Me and in Settings: every tour of this person comes back, beginning on the home.
import { useRouter, type Href } from 'expo-router';
import { useCurrentUserId } from '@/lib/session';
import { strings } from '@/strings';
import { Row } from '@/ui';
import { Compass } from '@/ui/icons';
import { useSeenStore } from '../hooks/useSeen';
import type { TourRole } from '../model/tours';

const HOME: Record<TourRole, Href> = { kid: '/kid', parent: '/parent' };

export function ReplayTourRow({ role }: { role: TourRole }) {
  const router = useRouter();
  const userId = useCurrentUserId();
  const replay = useSeenStore((s) => s.replay);
  return (
    <Row
      icon={Compass}
      title={strings.tour.replay}
      subtitle={strings.tour.replayHint}
      onPress={() => {
        if (userId) replay(userId);
        router.navigate(HOME[role]);
      }}
      last
      testID="replay-tour"
    />
  );
}
