// What the in-app file viewer shows (docs/adr/0082): the downloaded bytes, checked against the
// file's type, as base64 for the bundled PDF page or as a data URI for the image view. The bytes
// stay in memory only, for as long as the viewer is open; nothing is written to a file.
import type { AttachmentContentType } from '@ig-skool/shared';
import { checkFileBytes } from './files';

export type OpenedFile = { kind: 'pdf'; base64: string } | { kind: 'image'; uri: string };

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
/** Bytes per piece of the output, a multiple of 3 so only the last piece is padded. */
const PIECE = 3 * 4096;

/** Standard base64 (with padding), without relying on the engine's btoa. */
export function toBase64(bytes: Uint8Array): string {
  const pieces: string[] = [];
  for (let start = 0; start < bytes.length; start += PIECE) {
    const end = Math.min(start + PIECE, bytes.length);
    let out = '';
    for (let i = start; i < end; i += 3) {
      const a = bytes[i] ?? 0;
      const b = bytes[i + 1] ?? 0;
      const c = bytes[i + 2] ?? 0;
      const n = (a << 16) | (b << 8) | c;
      out += ALPHABET.charAt((n >> 18) & 63) + ALPHABET.charAt((n >> 12) & 63);
      out += i + 1 < end ? ALPHABET.charAt((n >> 6) & 63) : '=';
      out += i + 2 < end ? ALPHABET.charAt(n & 63) : '=';
    }
    pieces.push(out);
  }
  return pieces.join('');
}

/** The type an attachment row says it has, when it is one the viewer shows. */
export function viewableType(contentType: string | null): AttachmentContentType | null {
  return contentType === 'application/pdf' ||
    contentType === 'image/png' ||
    contentType === 'image/jpeg'
    ? contentType
    : null;
}

/**
 * The bytes as the viewer shows them, or null when they are empty, too large or not of the
 * stated type (the server checked them on upload; the phone checks again before showing).
 */
export function openedFile(bytes: Uint8Array, type: AttachmentContentType): OpenedFile | null {
  if (checkFileBytes(bytes, type) !== null) return null;
  const base64 = toBase64(bytes);
  return type === 'application/pdf'
    ? { kind: 'pdf', base64 }
    : { kind: 'image', uri: `data:${type};base64,${base64}` };
}
