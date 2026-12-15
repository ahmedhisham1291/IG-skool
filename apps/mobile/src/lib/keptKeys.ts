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
  /** A kid's answers of an open exam, kept so that it resumes, and their index. */
  examAnswersIndex: 'exam-answers.index',
  examAnswers: (attemptId: string) => `exam-answers.${attemptId}`,
  /** Video progress waiting for the server (docs/adr/0071), under the kid's id. */
  videoProgress: (kidId: string) => `video-progress.${kidId}`,
};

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

const savedIndexSchema = z.array(z.strictObject({ id: z.uuid(), at: z.iso.datetime() }));
export type SavedIndexEntry = z.infer<typeof savedIndexSchema>[number];

/** The saved exams' index: each attempt id with the time its answers were first kept. */
export function readSavedIndex(text: string | null): SavedIndexEntry[] {
  if (!text) return [];
  try {
    const parsed = savedIndexSchema.safeParse(JSON.parse(text));
    return parsed.success ? parsed.data : [];
  } catch {
    return [];
  }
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
