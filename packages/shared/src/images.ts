// Pictures in questions and in lesson notes (W10, W23). Files are checked by their bytes, never by
// the name or the type a browser claims; the buckets refuse anything else too. Kids read them only
// through signed links from the image-url, start-attempt and get-attempt-review functions.

export const QUESTION_IMAGES_BUCKET = 'question-images';
export const LESSON_IMAGES_BUCKET = 'lesson-images';

export const IMAGE_MAX_BYTES = 2 * 1024 * 1024;
export const IMAGE_ACCEPT = 'image/png,image/jpeg,image/webp';
/** Signed links to images last 10 minutes at most (CLAUDE.md, "Security rules"). */
export const IMAGE_LINK_SECONDS = 600;
/** Most pictures one lesson's notes may show. */
export const MAX_NOTE_IMAGES = 30;
/** Longest description of a picture in the notes. */
export const MAX_IMAGE_ALT = 200;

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

const NAME = '[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\\.(?:png|jpg|webp)';
const OBJECT_NAME = new RegExp(`^${NAME}$`);

/** A stored image's name: a random id and the extension of its checked kind. */
export function imageObjectName(id: string, kind: ImageKind): string {
  return `${id}.${kind.ext}`;
}

export function isImageObjectName(name: string): boolean {
  return OBJECT_NAME.test(name);
}

// Pictures in lesson notes ------------------------------------------------------------------

/** Notes point at a picture of their own lesson as `![description](lesson-image:<name>)`. */
export const LESSON_IMAGE_SCHEME = 'lesson-image:';
const NOTE_IMAGE_LINE = new RegExp(
  `^!\\[([^\\]\\n]{0,${MAX_IMAGE_ALT}})\\]\\(lesson-image:(${NAME})\\)$`,
);

/** The storage path of a lesson's picture: `<lesson id>/<name>`. */
export function lessonImagePath(lessonId: string, name: string): string {
  return `${lessonId}/${name}`;
}

/** The line an editor puts in the notes for a picture. Brackets in the description are dropped. */
export function lessonImageMarkdown(name: string, alt: string): string {
  const clean = alt
    .replace(/[[\]\n\r]/g, ' ')
    .trim()
    .slice(0, MAX_IMAGE_ALT);
  return `![${clean}](${LESSON_IMAGE_SCHEME}${name})`;
}

export type NoteSegment = { t: 'text'; v: string } | { t: 'image'; name: string; alt: string };

/**
 * Notes cut into text and pictures. A picture is a line of its own that points at a stored
 * picture by name; anything else, an outside address included, stays text and is shown as such.
 */
export function splitNotes(md: string): NoteSegment[] {
  const out: NoteSegment[] = [];
  let text: string[] = [];
  const flush = () => {
    const v = text.join('\n');
    if (v.trim() !== '') out.push({ t: 'text', v });
    text = [];
  };
  let images = 0;
  for (const line of md.replace(/\r\n?/g, '\n').split('\n')) {
    const match = images < MAX_NOTE_IMAGES ? NOTE_IMAGE_LINE.exec(line.trim()) : null;
    if (match?.[2]) {
      flush();
      out.push({ t: 'image', name: match[2], alt: (match[1] ?? '').trim() });
      images += 1;
    } else {
      text.push(line);
    }
  }
  flush();
  return out;
}

/** The names of the pictures the notes show, each once, in order. */
export function noteImageNames(md: string): string[] {
  const names = splitNotes(md).flatMap((s) => (s.t === 'image' ? [s.name] : []));
  return [...new Set(names)];
}
