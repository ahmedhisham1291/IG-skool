// The files storage-cleanup removes: listed by storage_cleanup_batch() (supabase/migrations/
// *_storage_cleanup.sql), deleted through the Storage API, then cleared from the queue.
import type { SupabaseClient } from '@supabase/supabase-js';

export interface StoredFile {
  bucket: string;
  path: string;
}

export interface FileCleanupStore {
  /** Up to `limit` files that no row uses any more. */
  batch(limit: number): Promise<StoredFile[]>;
  /** Deletes the files of one bucket through the Storage API. */
  remove(bucket: string, paths: string[]): Promise<void>;
  /** Clears the queue rows of removed files. */
  done(files: StoredFile[]): Promise<void>;
  /** Keeps the files Storage did not remove queued, listed after every other file. */
  failed(files: StoredFile[]): Promise<void>;
}

export class SupabaseFileCleanup implements FileCleanupStore {
  constructor(private readonly db: SupabaseClient) {}

  async batch(limit: number): Promise<StoredFile[]> {
    const res = await this.db.rpc('storage_cleanup_batch', { p_limit: limit });
    if (res.error) throw new Error(`storage_cleanup_batch: ${res.error.code ?? 'error'}`);
    return (res.data ?? []) as StoredFile[];
  }

  async remove(bucket: string, paths: string[]): Promise<void> {
    const res = await this.db.storage.from(bucket).remove(paths);
    if (res.error) throw new Error(`storage.remove: ${res.error.name}`);
  }

  async done(files: StoredFile[]): Promise<void> {
    const res = await this.db.rpc('storage_cleanup_done', {
      p_buckets: files.map((f) => f.bucket),
      p_paths: files.map((f) => f.path),
    });
    if (res.error) throw new Error(`storage_cleanup_done: ${res.error.code ?? 'error'}`);
  }

  async failed(files: StoredFile[]): Promise<void> {
    const res = await this.db.rpc('storage_cleanup_failed', {
      p_buckets: files.map((f) => f.bucket),
      p_paths: files.map((f) => f.path),
    });
    if (res.error) throw new Error(`storage_cleanup_failed: ${res.error.code ?? 'error'}`);
  }
}
