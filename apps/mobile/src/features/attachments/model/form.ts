// The "Add a file" form: a file or a link, a lesson, a class or one kid, and a note. Pure: the
// screen keeps the values, this says what is wrong and what to send (adr/0014 has the calls).
import { MAX_ATTACHMENT_NOTE, attachmentUrlSchema } from '@ig-skool/shared';
import { z } from 'zod';
import { checkPickedFile, type FileProblem, type PickedFile } from './files';

export type AttachMode = 'file' | 'link';

/** Who sees the attachment: one of the teacher's classes, or one kid in them. */
export type AttachTarget = { kind: 'class'; id: string } | { kind: 'kid'; id: string };

export interface AttachValues {
  mode: AttachMode;
  file: PickedFile | null;
  url: string;
  lessonId: string | null;
  target: AttachTarget | null;
  note: string;
}

export type AttachProblem = 'noFile' | FileProblem | 'url' | 'lesson' | 'target' | 'note';

export type AttachErrors = Partial<
  Record<'file' | 'url' | 'lesson' | 'target' | 'note', AttachProblem>
>;

/** Where the attachment goes, as attachment-url takes it. */
export interface AttachScope {
  lesson_id: string;
  class_id: string | null;
  kid_id: string | null;
}

export type AttachRequest =
  | { mode: 'file'; scope: AttachScope; file: PickedFile; note: string }
  | { mode: 'link'; scope: AttachScope; url: string; note: string };

export const emptyAttachValues = (initial: Partial<AttachValues> = {}): AttachValues => ({
  mode: 'file',
  file: null,
  url: '',
  lessonId: null,
  target: null,
  note: '',
  ...initial,
});

const uuid = z.uuid();

/** "desmos.com/calculator" becomes "https://desmos.com/calculator"; other schemes stay as typed. */
export function normaliseLink(value: string): string {
  const v = value.trim();
  if (v === '' || /^[a-z][a-z0-9+.-]*:/i.test(v)) return v;
  return `https://${v}`;
}

export function attachErrors(values: AttachValues): AttachErrors {
  const errors: AttachErrors = {};
  if (values.mode === 'file') {
    if (!values.file) errors.file = 'noFile';
    else {
      const check = checkPickedFile(values.file);
      if (!check.ok) errors.file = check.problem;
    }
  } else if (!attachmentUrlSchema.safeParse(normaliseLink(values.url)).success) {
    errors.url = 'url';
  }
  if (!values.lessonId || !uuid.safeParse(values.lessonId).success) errors.lesson = 'lesson';
  if (!values.target || !uuid.safeParse(values.target.id).success) errors.target = 'target';
  if (values.note.trim().length > MAX_ATTACHMENT_NOTE) errors.note = 'note';
  return errors;
}

export function scopeOf(lessonId: string, target: AttachTarget): AttachScope {
  return {
    lesson_id: lessonId,
    class_id: target.kind === 'class' ? target.id : null,
    kid_id: target.kind === 'kid' ? target.id : null,
  };
}

/** What to send, or null while the form has a problem. */
export function toAttachRequest(values: AttachValues): AttachRequest | null {
  if (Object.keys(attachErrors(values)).length > 0) return null;
  const { lessonId, target } = values;
  if (!lessonId || !target) return null;
  const scope = scopeOf(lessonId, target);
  const note = values.note.trim();
  if (values.mode === 'link') return { mode: 'link', scope, url: normaliseLink(values.url), note };
  return values.file ? { mode: 'file', scope, file: values.file, note } : null;
}
