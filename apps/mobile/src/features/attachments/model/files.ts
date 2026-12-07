// How an attachment reads in a list, and the checks on a file picked on the phone before it is
// sent. The limits come from @ig-skool/shared; the server checks everything again (adr/0014).
import {
  ATTACHMENT_CONTENT_TYPES,
  MAX_ATTACHMENT_BYTES,
  MAX_ATTACHMENT_FILE_NAME,
  attachmentFileNameSchema,
  attachmentUrlSchema,
  sniffAttachmentType,
  type Attachment,
  type AttachmentContentType,
} from '@ig-skool/shared';

export type AttachmentLook = 'pdf' | 'image' | 'link';

/** A file the person picked: what the system picker tells about it. */
export interface PickedFile {
  uri: string;
  name: string;
  /** Bytes, when the picker knows. */
  size: number | null;
  mimeType: string | null;
}

export type FileProblem = 'type' | 'size' | 'empty';

export type FileCheck =
  { ok: true; type: AttachmentContentType; name: string } | { ok: false; problem: FileProblem };

const EXTENSIONS: Record<string, AttachmentContentType> = {
  pdf: 'application/pdf',
  png: 'image/png',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
};

function isAllowedType(value: string): value is AttachmentContentType {
  return (ATTACHMENT_CONTENT_TYPES as readonly string[]).includes(value);
}

/** The type of a picked file, from its MIME type or else its extension. */
export function pickedType(
  file: Pick<PickedFile, 'name' | 'mimeType'>,
): AttachmentContentType | null {
  const mime = file.mimeType?.toLowerCase() ?? '';
  if (isAllowedType(mime)) return mime;
  if (mime === 'image/jpg') return 'image/jpeg';
  const ext = file.name.split('.').pop()?.toLowerCase() ?? '';
  return EXTENSIONS[ext] ?? null;
}

/**
 * A name the server accepts: no folders or control characters, at most the shared length, with
 * the extension kept when it has to be shortened.
 */
export function cleanFileName(name: string, type: AttachmentContentType): string {
  const flat = name.replace(/[/\\\u0000-\u001f\u007f]+/g, ' ').trim();
  const fallback = `file.${type === 'application/pdf' ? 'pdf' : type === 'image/png' ? 'png' : 'jpg'}`;
  const base = flat === '' ? fallback : flat;
  if (base.length <= MAX_ATTACHMENT_FILE_NAME) return base;
  const dot = base.lastIndexOf('.');
  const ext = dot > 0 ? base.slice(dot) : '';
  return base.slice(0, MAX_ATTACHMENT_FILE_NAME - ext.length).trimEnd() + ext;
}

/** The checks the phone can make before asking for an upload link. */
export function checkPickedFile(file: PickedFile): FileCheck {
  const type = pickedType(file);
  if (!type) return { ok: false, problem: 'type' };
  if (file.size !== null && file.size > MAX_ATTACHMENT_BYTES) return { ok: false, problem: 'size' };
  if (file.size === 0) return { ok: false, problem: 'empty' };
  const name = cleanFileName(file.name, type);
  if (!attachmentFileNameSchema.safeParse(name).success) return { ok: false, problem: 'type' };
  return { ok: true, type, name };
}

/** The checks on the bytes read from the file: size, and a first few bytes that match its type. */
export function checkFileBytes(bytes: Uint8Array, type: AttachmentContentType): FileProblem | null {
  if (bytes.byteLength === 0) return 'empty';
  if (bytes.byteLength > MAX_ATTACHMENT_BYTES) return 'size';
  return sniffAttachmentType(bytes.subarray(0, 8)) === type ? null : 'type';
}

/** "840 KB", "1.2 MB". */
export function formatSize(bytes: number): string {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  const mb = bytes / (1024 * 1024);
  return `${mb < 10 ? mb.toFixed(1) : Math.round(mb)} MB`;
}

export function attachmentLook(a: Pick<Attachment, 'kind' | 'content_type'>): AttachmentLook {
  if (a.kind === 'link') return 'link';
  return a.content_type === 'application/pdf' ? 'pdf' : 'image';
}

/** The host of a link without "www.", for a title: "desmos.com". */
export function linkHost(url: string): string {
  const match = /^https:\/\/([^/?#:]+)/i.exec(url);
  return (match?.[1] ?? url).replace(/^www\./i, '').toLowerCase();
}

/** The name a row shows: the file name, or the link's host. */
export function attachmentTitle(a: Pick<Attachment, 'kind' | 'file_name' | 'url'>): string {
  if (a.kind === 'file') return a.file_name ?? '';
  return a.url ? linkHost(a.url) : '';
}

/** A link from a row, only when it is an https link the shared rules accept. */
export function safeLink(url: string | null): string | null {
  return url && attachmentUrlSchema.safeParse(url).success ? url : null;
}

/**
 * The signed link to show a file in the in-app viewer. The server's link asks the browser to
 * download under the file's name (the web panel wants that); on the phone the file is shown,
 * so the `download` parameter is dropped. The token in the link is not changed.
 */
export function viewerUrl(signedUrl: string): string | null {
  // String work, not URL: React Native's URL does not implement every method on every engine.
  if (!/^https:\/\/[^/\s?#]+\/\S*$/i.test(signedUrl)) return null;
  const [beforeHash = '', hash] = signedUrl.split('#', 2);
  const [path = '', query] = beforeHash.split('?', 2);
  const kept = (query ?? '')
    .split('&')
    .filter((part) => part !== '' && !/^download(=|$)/i.test(part));
  return path + (kept.length > 0 ? `?${kept.join('&')}` : '') + (hash ? `#${hash}` : '');
}
