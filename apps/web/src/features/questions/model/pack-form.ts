// The lesson pack import form (W45): the chosen pictures, the messages for problems with the
// notes' picture links, and the FormData the import action reads.

import type { PackPictureIssue } from '@ig-skool/shared';

import { strings } from '@/strings';

const t = strings.questions.packs;

export interface ChosenPicture {
  name: string;
  bytes: Uint8Array;
  file: Blob;
}

export async function readPictures(files: File[]): Promise<ChosenPicture[]> {
  return Promise.all(
    files.map(async (file) => ({
      name: file.name,
      bytes: new Uint8Array(await file.arrayBuffer()),
      file,
    })),
  );
}

export function linkIssueText(issue: PackPictureIssue): string {
  switch (issue.reason) {
    case 'name':
      return t.pictureLinkName(issue.file);
    case 'line':
      return t.pictureLinkLine(issue.file);
    case 'alt':
      return t.pictureLinkAlt(issue.file);
    case 'count':
      return t.pictureLinkCount;
  }
}

/** The import action's FormData: the section, the pack's text and the pictures the notes link. */
export function packForm(
  sectionId: string,
  text: string,
  linked: readonly string[],
  pictures: readonly ChosenPicture[],
): FormData {
  const form = new FormData();
  form.set('sectionId', sectionId);
  form.set('pack', text);
  for (const name of linked) {
    const picture = pictures.find((p) => p.name === name);
    if (picture) form.append('pictures', picture.file, picture.name);
  }
  return form;
}
