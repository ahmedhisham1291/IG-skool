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

export interface UploadInput extends ScopeInput {
  fileName: string;
  contentType: AttachmentContentType;
  sizeBytes: number;
}

export interface AttachmentActions {
  requestUpload: (
    input: UploadInput,
  ) => Promise<ActionResult<{ uploadUrl: string; storagePath: string }>>;
  addFile: (
    input: ScopeInput & { storagePath: string; fileName: string; note: string },
  ) => Promise<ActionResult>;
  addLink: (input: ScopeInput & { url: string; note: string }) => Promise<ActionResult>;
  remove: (input: { classId: string; attachmentId: string }) => Promise<ActionResult>;
  /** Sends the file to the signed upload link; true when it arrived. Defaults to the browser upload. */
  upload?: (uploadUrl: string, file: File, contentType: AttachmentContentType) => Promise<boolean>;
}
