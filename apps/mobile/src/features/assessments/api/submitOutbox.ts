// Exam submissions queued on the phone (keychain and keystore) until the server confirms them,
// so a submission survives a lost connection and the app being closed (docs/adr/0031). The
// store cannot list its keys, so an index entry holds the queued attempt ids.
// The kid who queued each entry is kept in one more entry beside them (`examSubmitOwners`), not in
// the entry itself: the entry keeps the shape every build reads, so a build rolled back to before
// this still sends it, and the owners stay findable by the first-run check (docs/adr/0054).
import { keptKeys, readOwners } from '@/lib/keptKeys';
import { secureStorage } from '@/lib/secureStorage';
import { readIndex, readQueued, type QueuedSubmit } from '../model/submit';

const INDEX_KEY = keptKeys.examSubmitIndex;
const keyFor = keptKeys.examSubmit;
const OWNERS_KEY = keptKeys.examSubmitOwners;

// Index updates run one after another, so two at once never lose an id.
let chain: Promise<unknown> = Promise.resolve();
function serial<T>(work: () => Promise<T>): Promise<T> {
  const next = chain.then(work, work);
  chain = next.catch(() => undefined);
  return next;
}

async function updateIndex(change: (ids: string[]) => string[]): Promise<void> {
  const ids = readIndex(await secureStorage.getItem(INDEX_KEY));
  const next = change(ids);
  if (next.length === 0) await secureStorage.removeItem(INDEX_KEY);
  else await secureStorage.setItem(INDEX_KEY, JSON.stringify(next));
}

async function updateOwners(
  change: (owners: Record<string, string>) => Record<string, string>,
): Promise<void> {
  const next = change(readOwners(await secureStorage.getItem(OWNERS_KEY)));
  if (Object.keys(next).length === 0) await secureStorage.removeItem(OWNERS_KEY);
  else await secureStorage.setItem(OWNERS_KEY, JSON.stringify(next));
}

function without(owners: Record<string, string>, ids: (id: string) => boolean) {
  return Object.fromEntries(Object.entries(owners).filter(([id]) => !ids(id)));
}

/**
 * Stores a submission before it is sent, with the kid who queued it (null: anyone may send it, as
 * before); a newer one for the same attempt replaces it. The owner is written first.
 */
export function queueSubmit(queued: QueuedSubmit, owner: string | null = null): Promise<void> {
  const id = queued.attempt_id;
  return serial(async () => {
    await updateOwners((owners) => {
      const others = without(owners, (other) => other === id);
      return owner === null ? others : { ...others, [id]: owner };
    });
    await secureStorage.setItem(keyFor(queued.attempt_id), JSON.stringify(queued));
    await updateIndex((ids) => [
      ...ids.filter((id) => id !== queued.attempt_id),
      queued.attempt_id,
    ]);
  });
}

/** The queued submission of one attempt, if any. */
export async function queuedSubmit(attemptId: string): Promise<QueuedSubmit | null> {
  try {
    return readQueued(await secureStorage.getItem(keyFor(attemptId)));
  } catch {
    return null;
  }
}

/** Every queued submission, oldest first; ids whose entry is gone or damaged are dropped. */
export function queuedSubmits(): Promise<QueuedSubmit[]> {
  return serial(async () => {
    const ids = readIndex(await secureStorage.getItem(INDEX_KEY));
    const found = await Promise.all(ids.map((id) => queuedSubmit(id)));
    const queued = found.filter((q): q is QueuedSubmit => q !== null);
    const kept = new Set(queued.map((q) => q.attempt_id));
    if (queued.length !== ids.length) await updateIndex((all) => all.filter((id) => kept.has(id)));
    // Owners of entries that are gone, also those an older build sent or dropped, go with them.
    const owners = readOwners(await secureStorage.getItem(OWNERS_KEY));
    if (Object.keys(owners).some((id) => !kept.has(id)))
      await updateOwners((all) => without(all, (id) => !kept.has(id)));
    return queued;
  });
}

/** The kid who queued each entry, by attempt id; an entry missing here has no owner. */
export async function submitOwners(): Promise<Record<string, string>> {
  try {
    return readOwners(await secureStorage.getItem(OWNERS_KEY));
  } catch {
    return {};
  }
}

/** Removes a submission, and its owner, once the server has confirmed it (or never can). */
export function clearSubmit(attemptId: string): Promise<void> {
  return serial(async () => {
    await secureStorage.removeItem(keyFor(attemptId));
    await updateIndex((ids) => ids.filter((id) => id !== attemptId));
    await updateOwners((owners) => without(owners, (id) => id === attemptId));
  });
}
