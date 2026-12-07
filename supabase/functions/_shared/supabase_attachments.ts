// The real AttachmentStore and AttachmentFiles on supabase-js with the service role.
import type { SupabaseClient } from '@supabase/supabase-js';
import { AppError, ATTACHMENTS_BUCKET, ATTACHMENT_COLUMNS } from '@ig-skool/shared';
import type {
  AttachmentFiles,
  AttachmentRecord,
  AttachmentScope,
  AttachmentStore,
  NewAttachment,
  StoredFile,
} from './attachment_ports.ts';

const COLUMNS = `${ATTACHMENT_COLUMNS}, storage_path`;

type DbError = { message: string; code?: string };

function check<T>(result: { data: T; error: DbError | null }, what: string): T {
  if (result.error) throw new Error(`${what}: ${result.error.code ?? 'error'}`);
  return result.data;
}

function isNotFound(error: { message: string }): boolean {
  const status =
    (error as { statusCode?: string | number; status?: number }).statusCode ??
    (error as { status?: number }).status;
  return String(status) === '404' || /not found/i.test(error.message);
}

export class SupabaseAttachmentStore implements AttachmentStore {
  constructor(private readonly db: SupabaseClient) {}

  async #rule(name: string, args: Record<string, string | null>): Promise<boolean> {
    return check(await this.db.rpc(name, args), name) === true;
  }

  mayAdd(userId: string, scope: AttachmentScope): Promise<boolean> {
    return this.#rule('attachment_may_add', {
      p_user: userId,
      p_lesson: scope.lesson_id,
      p_class: scope.class_id,
      p_kid: scope.kid_id,
    });
  }

  mayRead(userId: string, row: AttachmentRecord): Promise<boolean> {
    return this.#rule('attachment_may_read', {
      p_user: userId,
      p_lesson: row.lesson_id,
      p_class: row.class_id,
      p_kid: row.kid_id,
      p_created_by: row.created_by,
    });
  }

  mayRemove(userId: string, row: AttachmentRecord): Promise<boolean> {
    return this.#rule('attachment_may_remove', { p_user: userId, p_created_by: row.created_by });
  }

  async get(id: string): Promise<AttachmentRecord | null> {
    const res = await this.db.from('attachments').select(COLUMNS).eq('id', id).maybeSingle();
    return check(res, 'attachments.select') as AttachmentRecord | null;
  }

  async insert(row: NewAttachment): Promise<AttachmentRecord> {
    const values: Record<string, unknown> = { ...row };
    const res = await this.db.from('attachments').insert(values).select(COLUMNS).single();
    if (res.error?.code === 'PT429') throw new AppError('rate_limited');
    if (res.error?.code === '23505')
      throw new AppError('conflict', 'The file is attached already.');
    return check(res, 'attachments.insert') as unknown as AttachmentRecord;
  }

  async delete(id: string): Promise<boolean> {
    const res = await this.db.from('attachments').delete().eq('id', id).select('id');
    return (check(res, 'attachments.delete') ?? []).length > 0;
  }
}

export class SupabaseAttachmentFiles implements AttachmentFiles {
  constructor(private readonly db: SupabaseClient) {}

  #bucket() {
    return this.db.storage.from(ATTACHMENTS_BUCKET);
  }

  async signedUpload(path: string): Promise<{ url: string; token: string }> {
    const res = await this.#bucket().createSignedUploadUrl(path, { upsert: false });
    if (res.error) throw new Error('attachments.sign_upload: failed');
    return { url: res.data.signedUrl, token: res.data.token };
  }

  async inspect(path: string, headBytes: number): Promise<StoredFile | null> {
    const info = await this.#bucket().info(path);
    if (info.error) {
      if (isNotFound(info.error)) return null;
      throw new Error('attachments.info: failed');
    }
    const stream = await this.#bucket().download(path).asStream();
    if (stream.error) throw new Error('attachments.download: failed');
    return {
      size: info.data.size ?? 0,
      contentType: info.data.contentType ?? '',
      head: await readHead(stream.data, headBytes),
    };
  }

  async signedUrl(path: string, expiresInS: number, downloadName: string): Promise<string | null> {
    const res = await this.#bucket().createSignedUrl(path, expiresInS, { download: downloadName });
    if (res.error) {
      if (isNotFound(res.error)) return null;
      throw new Error('attachments.sign: failed');
    }
    return res.data.signedUrl;
  }

  async remove(path: string): Promise<void> {
    const res = await this.#bucket().remove([path]);
    if (res.error) throw new Error('attachments.remove: failed');
  }
}

/** The first `n` bytes of a stream; the rest is never read. */
async function readHead(stream: ReadableStream<Uint8Array>, n: number): Promise<Uint8Array> {
  const reader = stream.getReader();
  const head = new Uint8Array(n);
  let filled = 0;
  try {
    while (filled < n) {
      const { done, value } = await reader.read();
      if (done || !value) break;
      const take = value.subarray(0, n - filled);
      head.set(take, filled);
      filled += take.length;
    }
  } finally {
    await reader.cancel().catch(() => undefined);
  }
  return head.subarray(0, filled);
}
