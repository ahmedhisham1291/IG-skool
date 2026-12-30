// The kid's last lesson list, kept on this phone so that the app opens with it while the fresh one is
// on its way (docs/adr/0153). It holds what the list shows: titles, grades and how far the kid got; no
// video, question or answer. One file in the app's cache directory, which no backup takes and the
// system may clear; it names its kid, is read for that kid only, and is deleted at sign-out.
// It is never proof of anything: the server decides what opens.
import { kidOutlineAnswer, type KidOutlineAnswer } from '@ig-skool/shared';
import { File, Paths } from 'expo-file-system';
import { Platform } from 'react-native';
import { z } from 'zod';
import { logger } from '@/lib/logger';
import { currentUserId, onUserChange } from '@/lib/session';

/** An older list is not shown: too much may have changed since. */
export const KEPT_OUTLINE_MAX_AGE_MS = 14 * 24 * 60 * 60_000;

const keptFile = z.object({
  kid: z.string(),
  at: z.number(),
  open: z.boolean(),
  answer: kidOutlineAnswer,
});
export type KeptOutline = Pick<z.infer<typeof keptFile>, 'at' | 'open' | 'answer'>;

const file = () => new File(Paths.cache, 'lesson-list.json');

/** Keeps the list. An empty one is not kept: a session that has just ended reads nothing. */
export function keepOutline(kidId: string, answer: KidOutlineAnswer, open: boolean): void {
  // Another person may have signed in while the answer travelled.
  if (Platform.OS === 'web' || answer.lessons.length === 0 || currentUserId() !== kidId) return;
  try {
    const kept = file();
    kept.create({ overwrite: true });
    kept.writeSync(JSON.stringify({ kid: kidId, at: Date.now(), open, answer }));
  } catch {
    logger.error('lesson_list.unsaved');
  }
}

/** This kid's kept list, or null: none, somebody else's, too old, or not readable. */
export function readKeptOutline(kidId: string): KeptOutline | null {
  if (Platform.OS === 'web') return null;
  try {
    const kept = file();
    if (!kept.exists) return null;
    const parsed = keptFile.safeParse(JSON.parse(kept.textSync()));
    if (!parsed.success || parsed.data.kid !== kidId) return null;
    const age = Date.now() - parsed.data.at;
    return age >= 0 && age <= KEPT_OUTLINE_MAX_AGE_MS ? parsed.data : null;
  } catch {
    return null;
  }
}

export function forgetOutline(): void {
  if (Platform.OS === 'web') return;
  try {
    const kept = file();
    if (kept.exists) kept.delete();
  } catch {
    logger.error('lesson_list.not_deleted');
  }
}

// At the start of the app the session goes from none to the person's: that is no sign-out.
onUserChange(() => {
  if (currentUserId() === null) forgetOutline();
});
