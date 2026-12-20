// The open books and chapters of a list, per owner (a kid's Learn page, or a parent's page of one
// kid), kept on this device only (docs/adr/0112). Small client state: read once per owner from the
// device store, written back on every change. The entries are named in keptKeys with an index, so
// the first-run check of a new iPhone install removes them (docs/adr/0095, addendum of 20 Dec).
import { useEffect } from 'react';
import { create } from 'zustand';
import { keptKeys, OPEN_PARTS_OWNERS_MAX, readOwnerIndex } from './keptKeys';
import { logger } from './logger';
import { type OpenState, parseOpenState, serializeOpenState, toggled } from './openParts';
import { secureStorage } from './secureStorage';

interface OpenStore {
  byKid: Readonly<Record<string, OpenState>>;
  /** The owners whose stored state has been read. */
  ready: Readonly<Record<string, true>>;
  /** Keys toggled before the stored state was read, applied to it in order once it is. */
  early: Readonly<Record<string, readonly string[]>>;
  load: (owner: string) => Promise<void>;
  toggle: (owner: string, key: string) => void;
}

// Every write runs after the one before it, so the index is never read and written twice at once.
let writes: Promise<unknown> = Promise.resolve();
function queue(work: () => Promise<void>): void {
  const next = writes.then(work);
  writes = next.catch(() => {
    logger.error('open_parts.unsaved');
  });
}

/** Names the owner in the index; an owner pushed out of it loses its entry. */
async function register(owner: string): Promise<void> {
  const owners = readOwnerIndex(await secureStorage.getItem(keptKeys.openPartsIndex));
  if (owners.includes(owner)) return;
  const next = [...owners, owner];
  const kept = next.slice(-OPEN_PARTS_OWNERS_MAX);
  await secureStorage.setItem(keptKeys.openPartsIndex, JSON.stringify(kept));
  for (const old of next.slice(0, next.length - kept.length))
    await secureStorage.removeItem(keptKeys.openParts(old));
}

/** The index first, then the entry: no entry is kept where the first-run check would miss it. */
function save(owner: string, state: OpenState): void {
  queue(async () => {
    await register(owner);
    await secureStorage.setItem(keptKeys.openParts(owner), serializeOpenState(state));
  });
}

function without<T>(record: Readonly<Record<string, T>>, key: string): Record<string, T> {
  const next = { ...record };
  delete next[key];
  return next;
}

export const useOpenStore = create<OpenStore>((set, get) => ({
  byKid: {},
  ready: {},
  early: {},
  load: async (owner) => {
    if (get().ready[owner]) return;
    let text: string | null = null;
    try {
      text = await secureStorage.getItem(keptKeys.openParts(owner));
    } catch {
      logger.error('open_parts.unread');
    }
    if (get().ready[owner]) return;
    const early = get().early[owner] ?? [];
    const state = early.reduce(toggled, parseOpenState(text));
    set((s) => ({
      byKid: { ...s.byKid, [owner]: state },
      ready: { ...s.ready, [owner]: true },
      early: without(s.early, owner),
    }));
    if (early.length > 0) save(owner, state);
    // An entry that an earlier version kept without an index is named in it now.
    else if (text !== null) queue(() => register(owner));
  },
  toggle: (owner, key) => {
    const next = toggled(get().byKid[owner] ?? {}, key);
    if (!get().ready[owner]) {
      set((s) => ({
        byKid: { ...s.byKid, [owner]: next },
        early: { ...s.early, [owner]: [...(s.early[owner] ?? []), key] },
      }));
      return;
    }
    set((s) => ({ byKid: { ...s.byKid, [owner]: next } }));
    save(owner, next);
  },
}));

const CLOSED: OpenState = {};

/** The owner's open parts (all closed until read) and a toggle. */
export function useOpenParts(owner: string | null): {
  open: OpenState;
  toggle: (key: string) => void;
} {
  const load = useOpenStore((s) => s.load);
  const open = useOpenStore((s) => (owner ? s.byKid[owner] : undefined)) ?? CLOSED;
  const toggle = useOpenStore((s) => s.toggle);
  useEffect(() => {
    if (owner) void load(owner);
  }, [owner, load]);
  return { open, toggle: (key) => (owner ? toggle(owner, key) : undefined) };
}
