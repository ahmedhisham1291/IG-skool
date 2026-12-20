// The open books and chapters of the Learn page, per kid, kept on this device only (docs/adr/0112).
// Small client state: read once per kid from the device store, written back on every change.
import { useEffect } from 'react';
import { create } from 'zustand';
import { logger } from '@/lib/logger';
import { secureStorage } from '@/lib/secureStorage';
import { type OpenState, parseOpenState, serializeOpenState, toggled } from '../model/collapse';

const keyFor = (kidId: string) => `learn-open-${kidId}`;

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
      logger.error('learn.open_state_unread');
    }
    if (!get().byKid[kidId]) set((s) => ({ byKid: { ...s.byKid, [kidId]: parseOpenState(text) } }));
  },
  toggle: (kidId, key) => {
    const next = toggled(get().byKid[kidId] ?? {}, key);
    set((s) => ({ byKid: { ...s.byKid, [kidId]: next } }));
    secureStorage.setItem(keyFor(kidId), serializeOpenState(next)).catch(() => {
      logger.error('learn.open_state_unsaved');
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
