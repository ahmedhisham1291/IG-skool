// The places a first-time tour can point at (docs/adr/0196). A screen names a place with TourTarget and
// knows nothing of the tour; the tour feature finds the place here. Only what is mounted is listed.
import { useSyncExternalStore } from 'react';
import type { ViewInstance } from 'react-native';

export type TourTargetId =
  | 'learn.continue'
  | 'learn.mistakes'
  | 'learn.figures'
  | 'learn.placement'
  | 'learn.challenge'
  | 'learn.exam'
  | 'learn.search'
  | 'learn.books'
  | 'lesson.steps'
  | 'lesson.lab'
  | 'lesson.parts'
  | 'lesson.save'
  | 'family.figures'
  | 'family.kid'
  | 'family.add'
  | 'kid.code'
  | 'kid.reports'
  | 'kid.rewards'
  | 'kid.weak'
  | 'kid.views'
  | 'kid.reminder'
  | 'tab.progress'
  | 'tab.inbox'
  | 'tab.me'
  | 'tab.settings';

export interface MountedTarget {
  node: () => ViewInstance | null;
  /** Scrolls its screen: to the place, back to the top, or leaves the scroll to the user again. */
  scroll: (to: 'here' | 'top' | 'free') => void;
  /** Room to light up around the place, in points. */
  grow: { x: number; bottom: number };
}

// The last one mounted wins: a lesson opened from a lesson stands over the first.
const mounted = new Map<TourTargetId, MountedTarget[]>();
const listeners = new Set<() => void>();
let ids: ReadonlySet<TourTargetId> = new Set();

function changed() {
  ids = new Set(mounted.keys());
  for (const listener of listeners) listener();
}

export function addTourTarget(id: TourTargetId, target: MountedTarget): () => void {
  mounted.set(id, [...(mounted.get(id) ?? []), target]);
  changed();
  return () => {
    const left = (mounted.get(id) ?? []).filter((t) => t !== target);
    if (left.length > 0) mounted.set(id, left);
    else mounted.delete(id);
    changed();
  };
}

export function findTourTarget(id: TourTargetId): MountedTarget | undefined {
  return mounted.get(id)?.at(-1);
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** The ids of the places on screens that are mounted now. */
export function useTourTargets(): ReadonlySet<TourTargetId> {
  return useSyncExternalStore(
    subscribe,
    () => ids,
    () => ids,
  );
}
