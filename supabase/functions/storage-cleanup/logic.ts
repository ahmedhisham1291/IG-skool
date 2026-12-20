// storage-cleanup: scheduled by pg_cron (housekeeping_if_due) when files wait. Removes the files
// of deleted attachments, questions, caption tracks, kids and families, and uploads that were
// never attached, in batches of 100. Only the cron secret may call it. A group Storage refuses is
// logged, counted in `failed`, kept queued and listed after every other file (adr 0094).
// It also settles the video uploads nobody finished with Mux (E-13, _shared/video_leftovers.ts).
import type { z } from 'zod';
import type { FileCleanupStore, StoredFile } from '../_shared/file_cleanup.ts';
import type { Logger } from '../_shared/handler.ts';
import { safeFailure } from '../_shared/log_safe.ts';
import type { Store } from '../_shared/ports.ts';
import type { ScheduledSpec } from '../_shared/scheduled.ts';
import { settleWaitingUploads } from '../_shared/video_leftovers.ts';
import type { VideoDeps } from '../_shared/video_ports.ts';
import { input, type output } from './schema.ts';

export const BATCH = 100;
const DEFAULT_BATCHES = 5;

export interface CleanupDeps {
  files: FileCleanupStore;
  cronSecret: string | null;
  log: Logger;
  /** The lesson videos and Mux (null while Mux is not set up: no upload is asked about). */
  video: Pick<VideoDeps, 'videos' | 'mux'>;
  store: Pick<Store, 'audit'>;
  now: () => Date;
}

function byBucket(files: StoredFile[]): Map<string, string[]> {
  const groups = new Map<string, string[]>();
  for (const f of files) groups.set(f.bucket, [...(groups.get(f.bucket) ?? []), f.path]);
  return groups;
}

function fileKey(f: StoredFile): string {
  return `${f.bucket}:${f.path}`;
}

/** Removes one batch group by group; a group Storage refused stays queued and goes to the back. */
async function removeBatch(deps: CleanupDeps, files: StoredFile[]): Promise<number> {
  const failed: StoredFile[] = [];
  for (const [bucket, paths] of byBucket(files)) {
    try {
      await deps.files.remove(bucket, paths);
    } catch (error) {
      deps.log.error('storage-cleanup.remove_failed', { ...safeFailure(error), bucket });
      failed.push(...paths.map((path) => ({ bucket, path })));
    }
  }
  const removed = files.filter(
    (f) => !failed.some((x) => x.bucket === f.bucket && x.path === f.path),
  );
  if (removed.length > 0) await deps.files.done(removed);
  if (failed.length > 0) await deps.files.failed(failed);
  return failed.length;
}

type Removed = Omit<z.infer<typeof output>, 'uploads'>;

async function removeFiles(deps: CleanupDeps, body: z.infer<typeof input>): Promise<Removed> {
  // A refused file goes to the back of the queue, so a later batch of this run may hand it out
  // again: each file is tried once per run, and a batch with nothing new ends the run.
  const tried = new Set<string>();
  let removed = 0;
  let failed = 0;
  for (let i = 0; i < (body.max_batches ?? DEFAULT_BATCHES); i++) {
    const files = await deps.files.batch(BATCH);
    const fresh = files.filter((f) => !tried.has(fileKey(f)));
    if (fresh.length === 0) return { removed, failed, more: files.length > 0 };
    for (const f of fresh) tried.add(fileKey(f));
    const refused = await removeBatch(deps, fresh);
    failed += refused;
    removed += fresh.length - refused;
    const waiting = files.length - (fresh.length - refused);
    if (files.length < BATCH) return { removed, failed, more: waiting > 0 };
  }
  return { removed, failed, more: true };
}

export const spec: ScheduledSpec<typeof input, z.infer<typeof output>, CleanupDeps> = {
  name: 'storage-cleanup',
  input,
  async run(deps, body) {
    const files = await removeFiles(deps, body);
    const uploads = await settleWaitingUploads(
      { store: deps.store, log: deps.log, now: deps.now, actorId: null, name: 'storage-cleanup' },
      deps.video,
    );
    return { ...files, uploads };
  },
};
