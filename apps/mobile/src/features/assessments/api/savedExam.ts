// Exam answers kept on the phone (keychain and keystore) until they are submitted, so an exam
// resumes after the app restarts. One entry per attempt, removed once its submission is delivered
// or dropped as final. An index holds each attempt id with the time its answers were first kept,
// so the entries can be found again: an attempt is open for its time limit (at most a few hours)
// and the grace, so answers first kept more than a week before (or after, on a clock that was
// wrong) are of no further use and are pruned when the kid's app opens (docs/adr/0095).
import { keptKeys, readSavedIndex, type SavedIndexEntry } from '@/lib/keptKeys';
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

function addToIndex(attemptId: string): Promise<void> {
  const at = new Date().toISOString();
  return serial(() =>
    updateIndex((entries) =>
      entries.some((entry) => entry.id === attemptId)
        ? entries
        : [...entries, { id: attemptId, at }],
    ),
  ).then(() => {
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

export async function saveExam(attemptId: string, saved: SavedExam): Promise<void> {
  // The answers are written in the order of the calls, so the latest save is the one kept.
  await Promise.all([
    secureStorage.setItem(keyFor(attemptId), JSON.stringify(saved)),
    indexed.has(attemptId) ? Promise.resolve() : addToIndex(attemptId),
  ]);
}

export async function forgetSavedExam(attemptId: string): Promise<void> {
  await secureStorage.removeItem(keyFor(attemptId));
  await serial(() => updateIndex((entries) => entries.filter((entry) => entry.id !== attemptId)));
  indexed.delete(attemptId);
}

/** Removes the answers of attempts first kept more than `SAVED_EXAM_KEEP_MS` from `now`. */
export function pruneSavedExams(now = Date.now()): Promise<void> {
  return serial(async () => {
    const entries = readSavedIndex(await secureStorage.getItem(keptKeys.examAnswersIndex));
    const old = new Set(
      entries
        .filter((entry) => Math.abs(now - Date.parse(entry.at)) > SAVED_EXAM_KEEP_MS)
        .map((entry) => entry.id),
    );
    if (old.size === 0) return;
    for (const id of old) {
      await secureStorage.removeItem(keyFor(id));
      indexed.delete(id);
    }
    await updateIndex((all) => all.filter((entry) => !old.has(entry.id)));
  });
}
