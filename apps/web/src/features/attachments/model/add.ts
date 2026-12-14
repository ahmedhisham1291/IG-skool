// The add dialog is the same for a class and for a whole lesson; these bind it to one of them.
// A class's dialog offers "For": the class (`class`) or one kid of it (the kid's id). A lesson's
// dialog offers no choice: the attachment is for everyone who can open the lesson.

import type { AddAttachmentActions, AttachmentActions, LessonFileActions, Target } from './types';

/** The value of the class choice under "For". */
export const CLASS_TARGET = 'class';

export function toTarget(value: string): Target {
  return value === CLASS_TARGET ? { kind: 'class' } : { kind: 'kid', kidId: value };
}

/** The dialog's actions for one class on one lesson. */
export function classAddActions(
  actions: AttachmentActions,
  classId: string,
  lessonId: string,
): AddAttachmentActions {
  const scope = (target: string) => ({ classId, lessonId, target: toTarget(target) });
  return {
    requestUpload: (v, target) => actions.requestUpload({ ...scope(target), ...v }),
    addFile: (v, target) => actions.addFile({ ...scope(target), ...v }),
    addLink: (v, target) => actions.addLink({ ...scope(target), ...v }),
    upload: actions.upload,
  };
}

/** The dialog's actions for everyone on one lesson. */
export function lessonAddActions(
  actions: LessonFileActions,
  lessonId: string,
): AddAttachmentActions {
  return {
    requestUpload: (v) => actions.requestUpload({ lessonId, ...v }),
    addFile: (v) => actions.addFile({ lessonId, ...v }),
    addLink: (v) => actions.addLink({ lessonId, ...v }),
    upload: actions.upload,
  };
}
