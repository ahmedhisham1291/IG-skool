// Pictures in the notes: where a new one goes, and which ones the notes name.
import { isImageObjectName, lessonImageMarkdown, noteImageNames } from '@ig-skool/shared';

/** The notes with a picture's line added at the end, on a line of its own. */
export function appendPicture(
  notes: string,
  name: string,
  description = 'Describe the picture',
): string {
  const line = lessonImageMarkdown(name, description);
  const trimmed = notes.replace(/\s+$/, '');
  return trimmed ? `${trimmed}\n\n${line}\n` : `${line}\n`;
}

/** Names the notes show that have no link yet. */
export function missingLinks(notes: string, links: ReadonlyMap<string, string>): string[] {
  return noteImageNames(notes).filter((name) => !links.has(name));
}

/** A signed link of one picture, by its stored name. */
export interface PictureLink {
  name: string;
  url: string;
}

/**
 * The links of the asked names, in order, from the signer's rows (one per name). Names that are
 * not stored picture names are dropped, so nothing a caller sends becomes anything but a value.
 */
export function pictureLinks(
  names: readonly string[],
  rows: ReadonlyArray<{ signedUrl: string | null; error: string | null }>,
): PictureLink[] {
  return names.flatMap((name, i) => {
    const row = rows[i];
    return isImageObjectName(name) && row?.signedUrl && !row.error
      ? [{ name, url: row.signedUrl }]
      : [];
  });
}
