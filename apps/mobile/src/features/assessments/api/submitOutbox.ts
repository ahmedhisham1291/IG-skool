// Exam submissions queued on the phone (keychain and keystore) until the server confirms them,
// so a submission survives a lost connection and the app being closed (docs/adr/0031). The
// store cannot list its keys, so an index entry holds the queued attempt ids.
import { keptKeys } from '@/lib/keptKeys';
import { secureStorage } from '@/lib/secureStorage';
import { readIndex, readQueued, type QueuedSubmit } from '../model/submit';

const INDEX_KEY = keptKeys.examSubmitIndex;
const keyFor = keptKeys.examSubmit;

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

/** Stores a submission before it is sent; a newer one for the same attempt replaces it. */
export function queueSubmit(queued: QueuedSubmit): Promise<void> {
  return serial(async () => {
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
    if (queued.length !== ids.length) {
      const kept = new Set(queued.map((q) => q.attempt_id));
      await updateIndex((all) => all.filter((id) => kept.has(id)));
    }
    return queued;
  });
}

/** Removes a submission once the server has confirmed it (or can never accept it). */
export function clearSubmit(attemptId: string): Promise<void> {
  return serial(async () => {
    await secureStorage.removeItem(keyFor(attemptId));
    await updateIndex((ids) => ids.filter((id) => id !== attemptId));
  });
}
