// Holds the pages of one role and lays the tour of a page over them each time the app is opened,
// until the checkbox is ticked
// (docs/adr/0196). Mounted once in each role's layout.
import { usePathname } from 'expo-router';
import { useEffect, useState, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { useCurrentUserId } from '@/lib/session';
import { findTourTarget, useTourTargets } from '@/ui';
import { useSeenStore, useTourDue } from '../hooks/useSeen';
import { stepsHere, tourAt, type Tour, type TourRole, type TourStep } from '../model/tours';
import { TourLayer } from './TourLayer';

/** The cards of a page come in one after another: the steps are counted once they are there. */
export const START_MS = 900;

export function TourHost({ role, children }: { role: TourRole; children: ReactNode }) {
  const userId = useCurrentUserId();
  const tour = tourAt(role, usePathname());
  const mounted = useTourTargets();
  const due = useTourDue(userId, tour?.id) && !!tour && mounted.has(tour.anchor);
  const [running, setRunning] = useState<{ tour: Tour; steps: TourStep[] } | null>(null);
  const end = useSeenStore((s) => s.end);
  const shown = due && running?.tour.id === tour.id ? running : null;

  const waits = due && !shown;
  useEffect(() => {
    if (!waits || !tour) return undefined;
    const timer = setTimeout(() => setRunning({ tour, steps: stepsHere(tour, mounted) }), START_MS);
    return () => clearTimeout(timer);
  }, [waits, tour, mounted]);

  return (
    <View style={styles.flex}>
      <View
        style={styles.flex}
        importantForAccessibility={shown ? 'no-hide-descendants' : 'auto'}
        accessibilityElementsHidden={!!shown}
      >
        {children}
      </View>
      {shown && userId ? (
        <TourLayer
          key={shown.tour.id}
          steps={shown.steps}
          onEnd={(never) => {
            findTourTarget(shown.tour.anchor)?.scroll('top');
            setRunning(null);
            end(userId, shown.tour.id, never);
          }}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({ flex: { flex: 1 } });
