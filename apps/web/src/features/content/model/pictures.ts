// Pictures in the notes: where a new one goes, and which ones the notes name.
import { lessonImageMarkdown, noteImageNames } from '@ig-skool/shared';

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
export function missingLinks(notes: string, links: Readonly<Record<string, string>>): string[] {
  return noteImageNames(notes).filter((name) => !(name in links));
}
