// The tours each person has seen, kept on this phone only, and those put aside until the app opens again.
import { useEffect } from 'react';
import { create } from 'zustand';
import { keptKeys } from '@/lib/keptKeys';
import { logger } from '@/lib/logger';
import { secureStorage } from '@/lib/secureStorage';
import { NOTHING_SEEN, afterTour, readSeen, withSeen, type SeenFile } from '../model/seen';
import type { TourId } from '../model/tours';

interface SeenStore {
  /** Null until read; when it cannot be read no tour shows, so none comes back at every start. */
  file: SeenFile | null;
  /** Skipped without the checkbox, as `<user>:<tour>`: back when the app is opened again. */
  aside: ReadonlySet<string>;
  load: () => Promise<void>;
  end: (userId: string, tour: TourId, end: { finished: boolean; never: boolean }) => void;
  replay: (userId: string) => void;
}

function save(file: SeenFile): void {
  secureStorage.setItem(keptKeys.tours, JSON.stringify(file)).catch(() => {
    logger.error('tours.unsaved');
  });
}

export const useSeenStore = create<SeenStore>((set, get) => ({
  file: null,
  aside: new Set(),
  load: async () => {
    if (get().file) return;
    try {
      const file = readSeen(await secureStorage.getItem(keptKeys.tours));
      if (!get().file) set({ file });
    } catch {
      logger.error('tours.unread');
    }
  },
  end: (userId, tour, end) => {
    const file = get().file ?? {};
    const next = withSeen(file, userId, afterTour(file[userId] ?? NOTHING_SEEN, tour, end));
    set({ file: next, aside: new Set([...get().aside, `${userId}:${tour}`]) });
    save(next);
  },
  replay: (userId) => {
    const next = withSeen(get().file ?? {}, userId, NOTHING_SEEN);
    const aside = [...get().aside].filter((key) => !key.startsWith(`${userId}:`));
    set({ file: next, aside: new Set(aside) });
    save(next);
  },
}));

/** Whether this person is still to be shown the tour. */
export function useTourDue(userId: string | null, tour: TourId | undefined): boolean {
  const { file, aside, load } = useSeenStore();
  useEffect(() => void load(), [load]);
  if (!file || !userId || !tour) return false;
  const seen = file[userId] ?? NOTHING_SEEN;
  return !seen.never && !seen.done.includes(tour) && !aside.has(`${userId}:${tour}`);
}
