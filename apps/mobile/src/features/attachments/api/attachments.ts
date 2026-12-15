// Attachments: lists read under RLS, and attachment-url for links to open and for adding
// (merged pull request #20, docs/adr/0014). Who may read or add what is decided on the server.
import {
  ATTACHMENTS_BUCKET,
  ATTACHMENT_COLUMNS,
  AppError,
  attachmentAddResponse,
  attachmentOpenResponse,
  attachmentRemoveResponse,
  attachmentUploadResponse,
  type Attachment,
  type AttachmentContentType,
  MAX_ATTACHMENT_BYTES,
} from '@ig-skool/shared';
import { Platform } from 'react-native';
import { z } from 'zod';
import { db, functionParser, parseResult, parseWholeList } from '@/lib/db';
import { DetailedError } from '@/lib/errors';
import { callFunction } from '@/lib/functions';
import type { AttachScope } from '../model/form';
import { listedAttachment, type ListedAttachment } from '../model/listed';

const FUNCTION = 'attachment-url';

const COLUMNS = `${ATTACHMENT_COLUMNS}, lesson:lessons(title)`;

// Each list is counted and read whole: one cut at the API's row cap fails (docs/adr/0079).
export type AttachmentFilter = { lessonId: string } | { kidId: string } | { classId: string };

/** The attachments of one lesson that the caller may read: RLS picks the kid's or parent's. */
async function lessonAttachments(lessonId: string): Promise<ListedAttachment[]> {
  const result = await db()
    .from('attachments')
    .select(COLUMNS, { count: 'exact' })
    .eq('lesson_id', lessonId)
    .order('created_at', { ascending: false });
  return parseWholeList(listedAttachment, result, 'lesson attachments');
}

async function classAttachments(classId: string): Promise<ListedAttachment[]> {
  const result = await db()
    .from('attachments')
    .select(COLUMNS, { count: 'exact' })
    .eq('class_id', classId)
    .order('created_at', { ascending: false });
  return parseWholeList(listedAttachment, result, 'class attachments');
}

/** What was sent to one kid: to them by name, or to a class they are in. */
async function kidAttachments(kidId: string): Promise<ListedAttachment[]> {
  const client = db();
  const members = await client.from('class_members').select('class_id').eq('kid_id', kidId);
  const classIds = parseResult(z.array(z.object({ class_id: z.uuid() })), members, 'kid classes');
  const ids = z.uuid().parse(kidId);
  const filter =
    classIds.length > 0
      ? `kid_id.eq.${ids},class_id.in.(${classIds.map((c) => c.class_id).join(',')})`
      : `kid_id.eq.${ids}`;
  const result = await client
    .from('attachments')
    .select(COLUMNS, { count: 'exact' })
    .or(filter)
    .order('created_at', { ascending: false });
  return parseWholeList(listedAttachment, result, 'kid attachments');
}

export function fetchAttachments(filter: AttachmentFilter): Promise<ListedAttachment[]> {
  if ('lessonId' in filter) return lessonAttachments(filter.lessonId);
  if ('classId' in filter) return classAttachments(filter.classId);
  return kidAttachments(filter.kidId);
}

/** A signed link to a file that lasts a few minutes. Asked for on every open, never kept. */
export async function fetchOpenLink(attachmentId: string): Promise<string> {
  const answer = await callFunction(
    FUNCTION,
    { action: 'open', attachment_id: attachmentId },
    { parse: functionParser(attachmentOpenResponse, FUNCTION) },
  );
  return answer.url;
}

/** Removes an attachment: its author or an admin only (attachment-url checks again). */
export async function removeAttachment(attachmentId: string): Promise<void> {
  await callFunction(
    FUNCTION,
    { action: 'remove', attachment_id: attachmentId },
    { parse: functionParser(attachmentRemoveResponse, FUNCTION) },
  );
}

export async function addLink(scope: AttachScope, url: string, note: string): Promise<Attachment> {
  const answer = await callFunction(
    FUNCTION,
    { action: 'add_link', ...scope, url, note },
    { parse: functionParser(attachmentAddResponse, FUNCTION) },
  );
  return answer.attachment;
}

export interface FileToSend {
  name: string;
  type: AttachmentContentType;
  bytes: Uint8Array;
}

/** Upload link, upload, then add_file with the same scope (two steps, adr/0014). */
export async function addFile(scope: AttachScope, file: FileToSend, note: string) {
  const upload = await callFunction(
    FUNCTION,
    {
      action: 'upload',
      ...scope,
      file_name: file.name,
      content_type: file.type,
      size_bytes: file.bytes.byteLength,
    },
    { parse: functionParser(attachmentUploadResponse, FUNCTION) },
  );
  const sent = await db()
    .storage.from(ATTACHMENTS_BUCKET)
    .uploadToSignedUrl(upload.storage_path, upload.token, file.bytes, {
      contentType: file.type,
    });
  if (sent.error) throw new AppError('internal', 'attachment upload failed');
  const answer = await callFunction(
    FUNCTION,
    { action: 'add_file', ...scope, storage_path: upload.storage_path, file_name: file.name, note },
    { parse: functionParser(attachmentAddResponse, FUNCTION) },
  );
  return answer.attachment;
}

/** The bytes of a file the picker copied into the app's cache. */
export async function readPickedFile(uri: string): Promise<Uint8Array> {
  try {
    const response = await fetch(uri);
    return new Uint8Array(await response.arrayBuffer());
  } catch {
    throw new AppError('bad_request', 'picked file unreadable');
  }
}

/**
 * Nothing of an attached file may be stored by the HTTP stack (no downloads, no offline cache).
 * A browser takes the cache mode; the phone's fetch ignores it, and its HTTP cache (OkHttp on
 * Android, URLSession on iOS) reads the request header instead. The header is left out on the
 * web, where a header that is not CORS-safelisted would add a preflight to the signed link.
 */
function noStore(): RequestInit {
  return Platform.OS === 'web'
    ? { cache: 'no-store' }
    : { cache: 'no-store', headers: { 'Cache-Control': 'no-store' } };
}

/** The limit of one file download for the in-app viewer: 20 MB on a slow connection. */
export const DOWNLOAD_TIMEOUT_MS = 2 * 60_000;

/**
 * The bytes of an attachment file, from its short signed link, for the in-app viewer. They are
 * kept in memory only (docs/adr/0084). A refused or broken download is a `DetailedError`; no
 * connection, or the time limit, is `network`.
 */
export async function fetchFileBytes(url: string): Promise<Uint8Array> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), DOWNLOAD_TIMEOUT_MS);
  try {
    const response = await fetch(url, { ...noStore(), signal: controller.signal }).catch(() => {
      throw new AppError('network', 'file download failed');
    });
    if (!response.ok) throw new DetailedError('download');
    const bytes = new Uint8Array(await response.arrayBuffer());
    if (bytes.byteLength > MAX_ATTACHMENT_BYTES) throw new DetailedError('download');
    return bytes;
  } catch (error) {
    throw error instanceof AppError ? error : new AppError('network', 'file download failed');
  } finally {
    clearTimeout(timer);
  }
}
