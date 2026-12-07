// A first check of a chosen file in the form. The server checks again (attachment-url, the
// bucket's rules and the file's bytes); this only gives a quick answer.

import {
  ATTACHMENT_CONTENT_TYPES,
  MAX_ATTACHMENT_BYTES,
  type AttachmentContentType,
} from '@ig-skool/shared';

const BY_EXTENSION: Record<string, AttachmentContentType> = {
  pdf: 'application/pdf',
  png: 'image/png',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
};

export type FileProblem = 'fileRequired' | 'fileType' | 'fileTooBig';

/** The type of a chosen file from its name and its reported type, or what is wrong with it. */
export function checkFile(
  file: { name: string; size: number; type: string } | null | undefined,
): { ok: true; contentType: AttachmentContentType } | { ok: false; problem: FileProblem } {
  if (!file || file.size === 0) return { ok: false, problem: 'fileRequired' };
  const ext = file.name.split('.').pop()?.toLowerCase() ?? '';
  const byName = BY_EXTENSION[ext];
  const reported = (ATTACHMENT_CONTENT_TYPES as readonly string[]).includes(file.type)
    ? (file.type as AttachmentContentType)
    : null;
  if (!byName || (reported !== null && reported !== byName))
    return { ok: false, problem: 'fileType' };
  if (file.size > MAX_ATTACHMENT_BYTES) return { ok: false, problem: 'fileTooBig' };
  return { ok: true, contentType: byName };
}

/** A name the function accepts: no folders or control characters, at most 120 characters. */
export function cleanFileName(name: string): string {
  const base = name.replace(/[/\\\u0000-\u001f\u007f]+/g, ' ').trim() || 'file';
  if (base.length <= 120) return base;
  const dot = base.lastIndexOf('.');
  const ext = dot > 0 && base.length - dot <= 6 ? base.slice(dot) : '';
  return `${base.slice(0, 120 - ext.length)}${ext}`;
}
