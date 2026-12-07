// The data and storage attachment-url needs (W16), as small interfaces.
// `supabase_attachments.ts` implements them with the service role; `testing/fake_attachments.ts`
// in memory. Who may add, read and remove is answered by SQL (attachment_may_*), never here.
import type { Attachment, AttachmentContentType } from '@ig-skool/shared';

/** An attachments row with its storage path, which never leaves the functions. */
export interface AttachmentRecord extends Attachment {
  storage_path: string | null;
}

export interface AttachmentScope {
  lesson_id: string;
  class_id: string | null;
  kid_id: string | null;
}

export type NewAttachment = AttachmentScope & {
  created_by: string;
  note: string;
} & (
    | {
        kind: 'file';
        storage_path: string;
        file_name: string;
        content_type: AttachmentContentType;
        size_bytes: number;
      }
    | { kind: 'link'; url: string }
  );

export interface AttachmentStore {
  mayAdd(userId: string, scope: AttachmentScope): Promise<boolean>;
  mayRead(userId: string, row: AttachmentRecord): Promise<boolean>;
  mayRemove(userId: string, row: AttachmentRecord): Promise<boolean>;
  get(id: string): Promise<AttachmentRecord | null>;
  /** Throws rate_limited past the daily limit, conflict when the file is attached already. */
  insert(row: NewAttachment): Promise<AttachmentRecord>;
  /** Deletes the row; false when it was gone already. */
  delete(id: string): Promise<boolean>;
}

/** What Storage holds at a path: its size, its stored type and its first bytes. */
export interface StoredFile {
  size: number;
  contentType: string;
  head: Uint8Array;
}

export interface AttachmentFiles {
  /** A signed upload link for a new file at `path` (no overwrite). */
  signedUpload(path: string): Promise<{ url: string; token: string }>;
  /** Null when there is no file at `path`. */
  inspect(path: string, headBytes: number): Promise<StoredFile | null>;
  /** A signed read link that downloads as `downloadName`; null when there is no file. */
  signedUrl(path: string, expiresInS: number, downloadName: string): Promise<string | null>;
  remove(path: string): Promise<void>;
}

export interface AttachmentDeps {
  attachments: AttachmentStore;
  files: AttachmentFiles;
  newId: () => string;
}
