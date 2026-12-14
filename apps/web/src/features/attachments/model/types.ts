// What the attachments page shows and the actions it calls.

import type { Attachment, AttachmentContentType } from '@ig-skool/shared';

import type { ClassInfo } from '@/features/classes';
import type { ActionResult } from '@/lib/results';

export interface LessonOption {
  id: string;
  title: string;
  sectionTitle: string;
}

export type AttachmentScope =
  { kind: 'everyone' } | { kind: 'class' } | { kind: 'kid'; kidId: string; name: string };

export interface AttachmentItem {
  id: string;
  kind: Attachment['kind'];
  /** The file's name, or the link's address. */
  name: string;
  note: string;
  sizeBytes: number | null;
  scope: AttachmentScope;
  createdAt: string;
  mine: boolean;
  /** The server lets its author and admins remove it; the button follows. */
  removable: boolean;
}

export interface KidOption {
  id: string;
  name: string;
}

export interface AttachmentsPage {
  info: ClassInfo;
  kids: KidOption[];
  lessons: LessonOption[];
  /** The chosen lesson; null when the class's subject has no live lesson. */
  lessonId: string | null;
  items: AttachmentItem[];
}

/** Who an attachment is for: the class, or one kid of it. */
export type Target = { kind: 'class' } | { kind: 'kid'; kidId: string };

export interface ScopeInput {
  classId: string;
  lessonId: string;
  target: Target;
}

export interface UploadFields {
  fileName: string;
  contentType: AttachmentContentType;
  sizeBytes: number;
}

export interface FileFields {
  storagePath: string;
  fileName: string;
  note: string;
}

export interface LinkFields {
  url: string;
  note: string;
}

export type UploadAnswer = ActionResult<{ uploadUrl: string; storagePath: string }>;

/** Sends the file to the signed upload link; true when it arrived. */
export type UploadFile = (
  uploadUrl: string,
  file: File,
  contentType: AttachmentContentType,
) => Promise<boolean>;

/** The teachers' actions: on a lesson, for their class or one kid of it. */
export interface AttachmentActions {
  requestUpload: (input: ScopeInput & UploadFields) => Promise<UploadAnswer>;
  addFile: (input: ScopeInput & FileFields) => Promise<ActionResult>;
  addLink: (input: ScopeInput & LinkFields) => Promise<ActionResult>;
  remove: (input: { classId: string; attachmentId: string }) => Promise<ActionResult>;
  /** Defaults to the browser upload. */
  upload?: UploadFile;
}

/** The admins' actions on the lesson page: for everyone on the lesson. */
export interface LessonFileActions {
  requestUpload: (input: { lessonId: string } & UploadFields) => Promise<UploadAnswer>;
  addFile: (input: { lessonId: string } & FileFields) => Promise<ActionResult>;
  addLink: (input: { lessonId: string } & LinkFields) => Promise<ActionResult>;
  /** Defaults to the browser upload. */
  upload?: UploadFile;
}

/**
 * What the add dialog calls, whoever the attachment is for. `target` is the value chosen under
 * "For" (`class` or a kid's id), or empty when the dialog offers no choice.
 */
export interface AddAttachmentActions {
  requestUpload: (input: UploadFields, target: string) => Promise<UploadAnswer>;
  addFile: (input: FileFields, target: string) => Promise<ActionResult>;
  addLink: (input: LinkFields, target: string) => Promise<ActionResult>;
  upload?: UploadFile;
}
