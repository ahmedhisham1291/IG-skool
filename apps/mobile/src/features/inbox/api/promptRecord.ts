// What the phone remembers about the push offer (model/prompt.ts), in secure storage: a day
// and a count, nothing personal.
import { z } from 'zod';
import { secureStorage } from '@/lib/secureStorage';
import type { PromptRecord } from '../model/prompt';

const KEY = 'push.offer';

const schema = z.object({
  firstSeenDay: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  dismissedAt: z.string().nullable(),
  dismissals: z.number().int().min(0),
});

export async function readPromptRecord(): Promise<PromptRecord | null> {
  const text = await secureStorage.getItem(KEY);
  if (!text) return null;
  try {
    const parsed = schema.safeParse(JSON.parse(text));
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}

export async function writePromptRecord(record: PromptRecord): Promise<void> {
  await secureStorage.setItem(KEY, JSON.stringify(record));
}
