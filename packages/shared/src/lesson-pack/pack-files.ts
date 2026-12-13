// Which supplied files are a pack's pictures (W45). The panel runs it when the editor chooses the
// files, to list what is missing or wrong; the panel's import action and the content-publish
// function (W48) run it again on the server before anything is written.

import { checkImage, MAX_NOTE_IMAGES, type ImageKind } from '../images.ts';
import {
  PACK_PICTURES_MAX_BYTES,
  packPictureLinks,
  pictureKindMatches,
  type PackPictureIssue,
} from './pictures.ts';

export interface SuppliedFile {
  name: string;
  bytes: Uint8Array;
}

export interface PackPicture {
  file: string;
  bytes: Uint8Array;
  kind: ImageKind;
}

export type PictureProblem =
  PackPictureIssue | { reason: 'missing' | 'type'; file: string } | { reason: 'too_large' };

export type PictureMatch =
  { ok: true; pictures: PackPicture[] } | { ok: false; problems: PictureProblem[] };

/** Most files the panel takes with one pack: its pictures, with room for extra ones. */
export const PACK_FILES_MAX = MAX_NOTE_IMAGES * 2;

/**
 * The pictures the notes link, each from the supplied file of the same name, checked by its bytes.
 * Files the notes do not link are left out and never stored.
 */
export function matchPackPictures(notes: string, supplied: readonly SuppliedFile[]): PictureMatch {
  const links = packPictureLinks(notes);
  const problems: PictureProblem[] = [...links.issues];
  const total = supplied.reduce((sum, f) => sum + f.bytes.length, 0);
  if (total > PACK_PICTURES_MAX_BYTES || supplied.length > PACK_FILES_MAX) {
    problems.push({ reason: 'too_large' });
  }
  const pictures: PackPicture[] = [];
  for (const file of links.files) {
    const match = supplied.find((f) => f.name === file);
    if (!match) {
      problems.push({ reason: 'missing', file });
      continue;
    }
    const check = checkImage(match.bytes);
    if (!check.ok || !pictureKindMatches(file, check.kind)) {
      problems.push({ reason: 'type', file });
      continue;
    }
    pictures.push({ file, bytes: match.bytes, kind: check.kind });
  }
  return problems.length > 0 ? { ok: false, problems } : { ok: true, pictures };
}
