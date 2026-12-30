// The store's own rating sheet, and when it was last asked for, kept in a file on this phone.
import { File, Paths } from 'expo-file-system';
import * as StoreReview from 'expo-store-review';
import { Platform } from 'react-native';

const file = () => new File(Paths.document, 'igskool.rating');

export function lastAskedAt(): number | null {
  const kept = file();
  if (!kept.exists) return null;
  const at = Number(kept.textSync());
  // Unreadable counts as just asked: never to ask is better than to ask too often.
  return Number.isFinite(at) && at > 0 ? at : Date.now();
}

export function keepAskedAt(at: number): void {
  const kept = file();
  kept.create({ overwrite: true });
  kept.writeSync(String(at));
}

/** Asks the system for its sheet. It does not say whether the sheet came or what was chosen. */
export async function requestRating(): Promise<void> {
  if (Platform.OS === 'web' || !(await StoreReview.isAvailableAsync())) return;
  await StoreReview.requestReview();
}
