// Video progress kept on the phone (keychain and keystore) until the server confirms it, so a
// save that fails after the kid left the lesson, put the app away or signed out is sent again
// (docs/adr/0071). The list sits under the kid's id: it is only ever read and sent while that same
// kid is signed in, so nothing of one kid reaches another.
import { toAppError, type SaveProgressRequest, type SaveProgressResponse } from '@ig-skool/shared';
import { keptKeys } from '@/lib/keptKeys';
import { logger } from '@/lib/logger';
import { secureStorage } from '@/lib/secureStorage';
import { currentUserId } from '@/lib/session';
import {
  isFinalSaveError,
  readPending,
  withoutSent,
  withPending,
  writePending,
} from '../model/pendingProgress';
import { saveProgress } from './video';

const keyFor = keptKeys.videoProgress;

// Changes to the list run one after another, so two at once never lose an entry.
let chain: Promise<unknown> = Promise.resolve();
function serial<T>(work: () => Promise<T>): Promise<T> {
  const next = chain.then(work, work);
  chain = next.catch(() => undefined);
  return next;
}

async function change(
  kidId: string,
  edit: (items: SaveProgressRequest[]) => SaveProgressRequest[],
): Promise<void> {
  await serial(async () => {
    const items = edit(readPending(await secureStorage.getItem(keyFor(kidId))));
    if (items.length === 0) await secureStorage.removeItem(keyFor(kidId));
    else await secureStorage.setItem(keyFor(kidId), writePending(items));
  });
}

/** The kid's unconfirmed saves, oldest first. */
export function pendingProgress(kidId: string): Promise<SaveProgressRequest[]> {
  return serial(async () => readPending(await secureStorage.getItem(keyFor(kidId))));
}

/** Keeps a save before it is sent, joined with what is already kept for the lesson. */
export function keepProgress(kidId: string, body: SaveProgressRequest): Promise<void> {
  return change(kidId, (items) => withPending(items, body));
}

/** Forgets a save once the server took it or refused it for good. */
export function forgetProgress(kidId: string, sent: SaveProgressRequest): Promise<void> {
  return change(kidId, (items) => withoutSent(items, sent));
}

/** After a failed save: forgets it when it can never be accepted; true when it was forgotten. */
export async function settleFailedSave(
  kidId: string,
  body: SaveProgressRequest,
  error: unknown,
): Promise<boolean> {
  const final = isFinalSaveError(error);
  if (final) await forgetProgress(kidId, body);
  const reason = toAppError(error).code;
  if (reason !== 'network') logger.error('progress save failed', { reason });
  return final;
}

const sending = new Set<string>();

/**
 * Sends the kid's kept saves, oldest first, while that kid is signed in. Stops at the first save
 * that may work later (no connection, a busy server), which stays kept. Answers whether the
 * server took any.
 */
export async function sendPendingProgress(
  kidId: string,
  save: (body: SaveProgressRequest) => Promise<SaveProgressResponse> = saveProgress,
): Promise<boolean> {
  if (sending.has(kidId)) return false;
  sending.add(kidId);
  let took = false;
  try {
    for (const body of await pendingProgress(kidId)) {
      if (currentUserId() !== kidId) break;
      try {
        await save(body);
        took = true;
        await forgetProgress(kidId, body);
      } catch (error) {
        if (!(await settleFailedSave(kidId, body, error))) break;
      }
    }
  } finally {
    sending.delete(kidId);
  }
  return took;
}
