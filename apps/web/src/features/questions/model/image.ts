// Question images: checked on the server by their bytes, not by the name or the type the
// browser claims. The bucket refuses anything else too (supabase/migrations, question_bank).

export const IMAGE_MAX_BYTES = 2 * 1024 * 1024;
export const IMAGE_ACCEPT = 'image/png,image/jpeg,image/webp';
/** Signed links to images last 10 minutes (CLAUDE.md, "Security rules"). */
export const IMAGE_LINK_SECONDS = 600;

export type ImageKind = { ext: 'png' | 'jpg' | 'webp'; contentType: string };

const PNG = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];

function startsWith(bytes: Uint8Array, signature: number[], offset = 0): boolean {
  return signature.every((b, i) => bytes[offset + i] === b);
}

/** The kind of image from its first bytes, or null when it is not PNG, JPEG or WebP. */
export function sniffImage(bytes: Uint8Array): ImageKind | null {
  if (startsWith(bytes, PNG)) return { ext: 'png', contentType: 'image/png' };
  if (startsWith(bytes, [0xff, 0xd8, 0xff])) return { ext: 'jpg', contentType: 'image/jpeg' };
  if (
    startsWith(bytes, [0x52, 0x49, 0x46, 0x46]) &&
    startsWith(bytes, [0x57, 0x45, 0x42, 0x50], 8)
  ) {
    return { ext: 'webp', contentType: 'image/webp' };
  }
  return null;
}

export type ImageCheck = { ok: true; kind: ImageKind } | { ok: false };

export function checkImage(bytes: Uint8Array): ImageCheck {
  if (bytes.length === 0 || bytes.length > IMAGE_MAX_BYTES) return { ok: false };
  const kind = sniffImage(bytes);
  return kind ? { ok: true, kind } : { ok: false };
}

const OBJECT_NAME =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(png|jpg|webp)$/;

export function imageObjectName(id: string, kind: ImageKind): string {
  return `${id}.${kind.ext}`;
}

export function isImageObjectName(name: string): boolean {
  return OBJECT_NAME.test(name);
}
