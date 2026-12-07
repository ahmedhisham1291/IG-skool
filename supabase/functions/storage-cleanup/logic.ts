// storage-cleanup: scheduled by pg_cron (housekeeping_if_due) when files wait. Removes the files
// of deleted attachments, questions, caption tracks, kids and families, and uploads that were
// never attached, in batches of 100. Only the cron secret may call it.
import type { z } from 'zod';
import type { FileCleanupStore, StoredFile } from '../_shared/file_cleanup.ts';
import type { Logger } from '../_shared/handler.ts';
import type { ScheduledSpec } from '../_shared/scheduled.ts';
import { input, type output } from './schema.ts';

export const BATCH = 100;
const DEFAULT_BATCHES = 5;

export interface CleanupDeps {
  files: FileCleanupStore;
  cronSecret: string | null;
  log: Logger;
}

function byBucket(files: StoredFile[]): Map<string, string[]> {
  const groups = new Map<string, string[]>();
  for (const f of files) groups.set(f.bucket, [...(groups.get(f.bucket) ?? []), f.path]);
  return groups;
}

export const spec: ScheduledSpec<typeof input, z.infer<typeof output>, CleanupDeps> = {
  name: 'storage-cleanup',
  input,
  async run(deps, body) {
    let removed = 0;
    for (let i = 0; i < (body.max_batches ?? DEFAULT_BATCHES); i++) {
      const files = await deps.files.batch(BATCH);
      if (files.length === 0) return { removed, more: false };
      for (const [bucket, paths] of byBucket(files)) await deps.files.remove(bucket, paths);
      await deps.files.done(files);
      removed += files.length;
      if (files.length < BATCH) return { removed, more: false };
    }
    return { removed, more: true };
  },
};
