// The one place that opens the results of a delivered exam (docs/adr/0054, addendum of 28 December).
// An open exam screen gives way to them, whoever sent the answers: the screen itself or the outbox.
// Only an attempt with no open exam screen gets its results on top of what the kid is looking at.
import { router, useIsFocused } from 'expo-router';
import { useEffect, useState } from 'react';
import { currentUserId } from '@/lib/session';
import { onDelivered, tellPlayer, type DeliveredAttempt } from '../api/deliverSubmit';
import { assessmentRoutes } from '../model/routes';

/**
 * After a delivery that may have no exam screen left: opens the results on top, unless a screen
 * shows them. `kid` is who the send started with; nobody else ever sees the results.
 */
export function openResults({ attemptId, shown }: DeliveredAttempt, kid: string | null): void {
  // A screen opened for the attempt since the delivery takes the results over too.
  if (currentUserId() !== kid || shown || tellPlayer(attemptId)) return;
  router.push(assessmentRoutes.results(attemptId));
}

/**
 * For the exam screen: true once its attempt was delivered. It is then replaced by the results, at
 * once or, with another screen on top (a notification that was opened), when it shows again.
 */
export function useGiveWayToResults(attemptId: string): boolean {
  const [delivered, setDelivered] = useState(false);
  const [kid] = useState(currentUserId);
  const focused = useIsFocused();
  useEffect(() => onDelivered(attemptId, () => setDelivered(true)), [attemptId]);
  const open = delivered && focused;
  useEffect(() => {
    if (open && currentUserId() === kid) router.replace(assessmentRoutes.results(attemptId));
  }, [open, kid, attemptId]);
  return delivered;
}
