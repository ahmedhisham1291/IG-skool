// The names of what the phone app keeps about a person in the keychain and keystore, in one
// place: the features build their keys from here, and the first-run check of a new install on an
// iPhone (firstRun.ts) finds every entry here to remove it (docs/adr/0095). The store cannot list
// its keys, so each family of entries per attempt has an index.
import { z } from 'zod';

/**
 * Where the session is kept: the key supabase-js would choose itself, written out so that
 * `keptSessionUserId` reads the same entry (a different key would sign everyone out).
 */
export function authStorageKey(url: string): string {
  return `sb-${new URL(url).hostname.split('.')[0]}-auth-token`;
}

/** The session and the entries supabase-js keeps next to it (the PKCE verifier, a user copy). */
export function authKeys(url: string): string[] {
  const key = authStorageKey(url);
  return [key, `${key}-code-verifier`, `${key}-user`];
}

export const keptKeys = {
  /** Exam submissions waiting for the server (docs/adr/0031), and their index. */
  examSubmitIndex: 'exam-submit.index',
  examSubmit: (attemptId: string) => `exam-submit.${attemptId}`,
  /** The kid who queued each of them, by attempt id (docs/adr/0054, addendum). */
  examSubmitOwners: 'exam-submit.owners',
  /** A kid's answers of an open exam, kept so that it resumes, and their index. */
  examAnswersIndex: 'exam-answers.index',
  examAnswers: (attemptId: string) => `exam-answers.${attemptId}`,
  /** Video progress waiting for the server (docs/adr/0071), under the kid's id. */
  videoProgress: (kidId: string) => `video-progress.${kidId}`,
  /**
   * The open books and chapters of a list (docs/adr/0112), per owner: a kid's id for the kid's
   * Learn page, `parent-<kid id>` for the parent's page of that kid; and their index.
   */
  openPartsIndex: 'learn-open.index',
  /** Which first-time tours each person on this phone has seen (docs/adr/0196), in one entry. */
  tours: 'tours.seen',
  openParts: (owner: string) => `learn-open-${owner}`,
};

/** The open parts' index keeps at most this many owners: ten kids, each on two pages, and more. */
export const OPEN_PARTS_OWNERS_MAX = 50;

const OWNER_PATTERN = /^(parent-)?[\w-]{1,64}$/;

/** The owners in the open parts' index, read back; anything unexpected is dropped. */
export function readOwnerIndex(text: string | null): string[] {
  if (!text) return [];
  try {
    const list: unknown = JSON.parse(text);
    if (!Array.isArray(list)) return [];
    return list
      .filter((owner): owner is string => typeof owner === 'string' && OWNER_PATTERN.test(owner))
      .slice(-OPEN_PARTS_OWNERS_MAX);
  } catch {
    return [];
  }
}

/** The ids in the exam outbox's index, read back; anything unexpected reads as empty. */
export function readIndex(text: string | null): string[] {
  if (!text) return [];
  try {
    const parsed = z.array(z.uuid()).max(50).safeParse(JSON.parse(text));
    return parsed.success ? parsed.data : [];
  } catch {
    return [];
  }
}

/** The owners of the exam outbox's entries (attempt id to kid id); anything unexpected is dropped. */
export function readOwners(text: string | null): Record<string, string> {
  if (!text) return {};
  try {
    const parsed = z.record(z.uuid(), z.uuid()).safeParse(JSON.parse(text));
    return parsed.success ? Object.fromEntries(Object.entries(parsed.data).slice(-50)) : {};
  } catch {
    return {};
  }
}

/** The saved exams' index keeps at most this many attempts (the outbox keeps 50 as well). */
export const SAVED_INDEX_MAX = 50;

const savedIndexEntry = z.strictObject({
  id: z.uuid(),
  /** When the answers were first kept, by the phone's clock. */
  at: z.iso.datetime({ offset: true }),
  /** The attempt's deadline, by the server's clock; null for an attempt without one. */
  deadline: z.iso.datetime({ offset: true }).nullable(),
});
export type SavedIndexEntry = z.infer<typeof savedIndexEntry>;

/**
 * The saved exams' index, read entry by entry: a damaged entry is dropped, the others are kept,
 * and only the newest `SAVED_INDEX_MAX` are read.
 */
export function readSavedIndex(text: string | null): SavedIndexEntry[] {
  if (!text) return [];
  let list: unknown;
  try {
    list = JSON.parse(text);
  } catch {
    return [];
  }
  if (!Array.isArray(list)) return [];
  return list.slice(-SAVED_INDEX_MAX).flatMap((item: unknown) => {
    const parsed = savedIndexEntry.safeParse(item);
    return parsed.success ? [parsed.data] : [];
  });
}

/** The user id of a kept session, or null when the value is not a session. */
export function sessionUserId(raw: string | null): string | null {
  try {
    const kept: unknown = raw ? JSON.parse(raw) : null;
    if (typeof kept !== 'object' || kept === null || !('refresh_token' in kept)) return null;
    const user = 'user' in kept ? kept.user : null;
    const id = typeof user === 'object' && user !== null && 'id' in user ? user.id : null;
    return typeof id === 'string' && id !== '' ? id : null;
  } catch {
    return null;
  }
}
