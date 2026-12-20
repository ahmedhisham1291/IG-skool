// The open books and chapters of a list, per kid and per screen, kept on this device only
// (docs/adr/0112).
// Small client state: read once per kid from the device store, written back on every change.
import { useEffect } from 'react';
import { create } from 'zustand';
import { logger } from './logger';
import { type OpenState, parseOpenState, serializeOpenState, toggled } from './openParts';
import { secureStorage } from './secureStorage';

const keyFor = (owner: string) => `learn-open-${owner}`;

interface OpenStore {
  byKid: Readonly<Record<string, OpenState>>;
  load: (kidId: string) => Promise<void>;
  toggle: (kidId: string, key: string) => void;
}

export const useOpenStore = create<OpenStore>((set, get) => ({
  byKid: {},
  load: async (kidId) => {
    if (get().byKid[kidId]) return;
    let text: string | null = null;
    try {
      text = await secureStorage.getItem(keyFor(kidId));
    } catch {
      logger.error('open_parts.unread');
    }
    if (!get().byKid[kidId]) set((s) => ({ byKid: { ...s.byKid, [kidId]: parseOpenState(text) } }));
  },
  toggle: (kidId, key) => {
    const next = toggled(get().byKid[kidId] ?? {}, key);
    set((s) => ({ byKid: { ...s.byKid, [kidId]: next } }));
    secureStorage.setItem(keyFor(kidId), serializeOpenState(next)).catch(() => {
      logger.error('open_parts.unsaved');
    });
  },
}));

const CLOSED: OpenState = {};

/** The kid's open parts (all closed until read) and a toggle. */
export function useOpenParts(kidId: string | null): {
  open: OpenState;
  toggle: (key: string) => void;
} {
  const load = useOpenStore((s) => s.load);
  const open = useOpenStore((s) => (kidId ? s.byKid[kidId] : undefined)) ?? CLOSED;
  const toggle = useOpenStore((s) => s.toggle);
  useEffect(() => {
    if (kidId) void load(kidId);
  }, [kidId, load]);
  return { open, toggle: (key) => (kidId ? toggle(kidId, key) : undefined) };
}
