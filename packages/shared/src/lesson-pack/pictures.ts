// The pictures of a lesson pack (W45, docs/LESSON_PACK.md, "Pictures"). A pack folder's
// `diagrams/<file>.png` travel with pack.json, and the notes link each one on a line of its own as
// `![description](diagrams/<file>.png)`. On import every linked file is stored as a lesson picture
// and its link becomes the `lesson-image:` form that the apps show.

import { lessonImageMarkdown, MAX_IMAGE_ALT, MAX_NOTE_IMAGES, type ImageKind } from '../images.ts';

/** The folder of a pack's pictures, as the notes name it. */
export const PACK_PICTURE_DIR = 'diagrams/';
/** All the pictures of one pack together, in bytes: they travel in one request with the pack. */
export const PACK_PICTURES_MAX_BYTES = 1_900_000;

const FILE = /^[a-z0-9][a-z0-9-]{0,79}\.(png|jpg|jpeg|webp)$/;
const LINE = /^!\[([^\]\n]*)\]\(diagrams\/([^()\s]*)\)$/;
const ANY_LINK = /!\[[^\]\n]*\]\(diagrams\//;

export type PackPictureIssue =
  | { reason: 'name'; file: string }
  | { reason: 'line'; file: string }
  | { reason: 'alt'; file: string }
  | { reason: 'count' };

export interface PackPictureLinks {
  /** The file names the notes link, each once, in order. */
  files: string[];
  issues: PackPictureIssue[];
}

/** Whether a picture's checked kind matches the extension of its file name. */
export function pictureKindMatches(file: string, kind: ImageKind): boolean {
  const ext = file.slice(file.lastIndexOf('.') + 1);
  return (ext === 'jpeg' ? 'jpg' : ext) === kind.ext;
}

/** The pictures a pack's notes link, and what is wrong with the links. */
export function packPictureLinks(notes: string): PackPictureLinks {
  const files: string[] = [];
  const issues: PackPictureIssue[] = [];
  let links = 0;
  for (const raw of notes.replace(/\r\n?/g, '\n').split('\n')) {
    const line = raw.trim();
    const match = LINE.exec(line);
    if (!match) {
      if (ANY_LINK.test(line)) {
        const file = /\]\(diagrams\/([^)\s]*)/.exec(line)?.[1] ?? '';
        issues.push({ reason: 'line', file });
      }
      continue;
    }
    const alt = match[1] ?? '';
    const file = match[2] ?? '';
    links += 1;
    if (!FILE.test(file)) issues.push({ reason: 'name', file });
    else if (!files.includes(file)) files.push(file);
    if (alt.trim() === '' || alt.length > MAX_IMAGE_ALT) issues.push({ reason: 'alt', file });
  }
  if (links > MAX_NOTE_IMAGES) issues.push({ reason: 'count' });
  return { files, issues };
}

/**
 * The notes with every `![alt](diagrams/<file>)` line pointing at the stored picture of that file
 * (`names[file]`) instead. Call it only on notes whose links have no issues and whose every file
 * has a name.
 */
export function rewritePackPictures(
  notes: string,
  names: Readonly<Record<string, string>>,
): string {
  return notes
    .replace(/\r\n?/g, '\n')
    .split('\n')
    .map((raw) => {
      const match = LINE.exec(raw.trim());
      const file = match?.[2] ?? '';
      if (!match || !Object.hasOwn(names, file)) return raw;
      return lessonImageMarkdown(names[file] ?? '', match[1] ?? '');
    })
    .join('\n');
}
