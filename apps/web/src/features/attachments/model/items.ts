// Pure rules of the attachments page: which rows belong to this class, and how a target becomes
// the scope attachment-url expects.

import type { Attachment } from '@ig-skool/shared';

import type { AttachmentItem, KidOption, Target } from './types';

interface Viewer {
  classId: string;
  kids: readonly KidOption[];
  userId: string;
  isAdmin: boolean;
}

/** The attachments of a lesson that concern this class: for everyone, the class, or its kids. */
export function toItems(rows: readonly Attachment[], viewer: Viewer): AttachmentItem[] {
  const kids = new Map(viewer.kids.map((kid) => [kid.id, kid.name]));
  return rows.flatMap((row): AttachmentItem[] => {
    let scope: AttachmentItem['scope'];
    if (row.kid_id !== null) {
      const name = kids.get(row.kid_id);
      if (name === undefined) return [];
      scope = { kind: 'kid', kidId: row.kid_id, name };
    } else if (row.class_id !== null) {
      if (row.class_id !== viewer.classId) return [];
      scope = { kind: 'class' };
    } else {
      scope = { kind: 'everyone' };
    }
    const mine = row.created_by === viewer.userId;
    return [
      {
        id: row.id,
        kind: row.kind,
        name: row.kind === 'file' ? (row.file_name ?? '') : (row.url ?? ''),
        note: row.note,
        sizeBytes: row.size_bytes,
        scope,
        createdAt: row.created_at,
        mine,
        removable: mine || viewer.isAdmin,
      },
    ];
  });
}

/** The scope fields of attachment-url for a target in a class. */
export function scopeFields(classId: string, target: Target) {
  return target.kind === 'class'
    ? { class_id: classId, kid_id: null }
    : { class_id: null, kid_id: target.kidId };
}
