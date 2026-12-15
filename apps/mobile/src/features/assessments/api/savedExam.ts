// Exam answers kept on the phone (keychain and keystore) until they are submitted, so an exam
// resumes after the app restarts. One entry per attempt, removed once its submission is delivered
// or dropped as final. An index holds each attempt id with the time its answers were first kept
// and the attempt's deadline, so the entries can be found again. When the kid's app opens, the
// answers of an attempt whose deadline and first save are both more than a week past are pruned:
// the deadline is the server's, so a phone clock that was wrong when the exam started cannot prune
// an open exam once it is corrected (docs/adr/0095).
import { keptKeys, readSavedIndex, SAVED_INDEX_MAX, type SavedIndexEntry } from '@/lib/keptKeys';
import { secureStorage } from '@/lib/secureStorage';
import { readSaved, type SavedExam } from '../model/exam';

export const SAVED_EXAM_KEEP_MS = 7 * 24 * 60 * 60 * 1000;

const keyFor = keptKeys.examAnswers;

// Index updates run one after another, so two at once never lose an id.
let chain: Promise<unknown> = Promise.resolve();
function serial<T>(work: () => Promise<T>): Promise<T> {
  const next = chain.then(work, work);
  chain = next.catch(() => undefined);
  return next;
}

async function updateIndex(change: (entries: SavedIndexEntry[]) => SavedIndexEntry[]) {
  const entries = readSavedIndex(await secureStorage.getItem(keptKeys.examAnswersIndex));
  const next = change(entries);
  if (next.length === 0) await secureStorage.removeItem(keptKeys.examAnswersIndex);
  else await secureStorage.setItem(keptKeys.examAnswersIndex, JSON.stringify(next));
}

/** Attempts already in the index during this run: answers are saved often, the index once. */
const indexed = new Set<string>();

function addToIndex(attemptId: string, deadline: string | null): Promise<void> {
  const ms = deadline === null ? NaN : Date.parse(deadline);
  const entry = {
    id: attemptId,
    at: new Date().toISOString(),
    deadline: Number.isNaN(ms) ? null : new Date(ms).toISOString(),
  };
  return serial(async () => {
    const entries = readSavedIndex(await secureStorage.getItem(keptKeys.examAnswersIndex));
    if (entries.some((e) => e.id === attemptId)) return;
    // A full index lets its oldest attempts go, with their answers, so it stays bounded.
    const evicted = entries.slice(0, Math.max(0, entries.length - SAVED_INDEX_MAX + 1));
    for (const old of evicted) {
      await secureStorage.removeItem(keyFor(old.id));
      indexed.delete(old.id);
    }
    const next = [...entries.slice(evicted.length), entry];
    await secureStorage.setItem(keptKeys.examAnswersIndex, JSON.stringify(next));
  }).then(() => {
    indexed.add(attemptId);
  });
}

export async function loadSavedExam(attemptId: string): Promise<SavedExam | null> {
  try {
    return readSaved(await secureStorage.getItem(keyFor(attemptId)));
  } catch {
    return null;
  }
}

export async function saveExam(
  attemptId: string,
  saved: SavedExam,
  deadline: string | null,
): Promise<void> {
  // The answers are written in the order of the calls, so the latest save is the one kept.
  await Promise.all([
    secureStorage.setItem(keyFor(attemptId), JSON.stringify(saved)),
    indexed.has(attemptId) ? Promise.resolve() : addToIndex(attemptId, deadline),
  ]);
}

export async function forgetSavedExam(attemptId: string): Promise<void> {
  await secureStorage.removeItem(keyFor(attemptId));
  await serial(() => updateIndex((entries) => entries.filter((entry) => entry.id !== attemptId)));
  indexed.delete(attemptId);
}

/** Whether an entry's attempt is long closed: deadline and first save a week past `now`. */
function longClosed(entry: SavedIndexEntry, now: number): boolean {
  const past = (iso: string) => now - Date.parse(iso) > SAVED_EXAM_KEEP_MS;
  return past(entry.at) && (entry.deadline === null || past(entry.deadline));
}

/** Removes the answers of attempts that are long closed (`longClosed`). */
export function pruneSavedExams(now = Date.now()): Promise<void> {
  return serial(async () => {
    const entries = readSavedIndex(await secureStorage.getItem(keptKeys.examAnswersIndex));
    const old = new Set(entries.filter((entry) => longClosed(entry, now)).map((entry) => entry.id));
    if (old.size === 0) return;
    for (const id of old) {
      await secureStorage.removeItem(keyFor(id));
      indexed.delete(id);
    }
    await updateIndex((all) => all.filter((entry) => !old.has(entry.id)));
  });
}
