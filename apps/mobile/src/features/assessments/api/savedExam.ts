// Exam answers kept on the phone (keychain and keystore) until they are submitted, so an exam
// resumes after the app restarts. One entry per attempt, removed once it is submitted.
import { secureStorage } from '@/lib/secureStorage';
import { readSaved, type SavedExam } from '../model/exam';

const keyFor = (attemptId: string) => `exam-answers.${attemptId}`;

export async function loadSavedExam(attemptId: string): Promise<SavedExam | null> {
  try {
    return readSaved(await secureStorage.getItem(keyFor(attemptId)));
  } catch {
    return null;
  }
}

export async function saveExam(attemptId: string, saved: SavedExam): Promise<void> {
  await secureStorage.setItem(keyFor(attemptId), JSON.stringify(saved));
}

export async function forgetSavedExam(attemptId: string): Promise<void> {
  await secureStorage.removeItem(keyFor(attemptId));
}
