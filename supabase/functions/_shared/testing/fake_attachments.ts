// In-memory AttachmentStore and AttachmentFiles for the attachment-url tests. The world of
// fakes.ts plus a second teacher: `teacher` teaches class1 (kid1), teacher2 teaches class2 (kid3).
// LEARN.lesson1 is live, LEARN.lesson2 a draft. The may* methods follow attachment_may_* in SQL
// closely enough for the function's tests; the SQL itself is proven by the pgTAP tests.
import { AppError, MAX_ATTACHMENTS_PER_DAY } from '@ig-skool/shared';
import type {
  AttachmentDeps,
  AttachmentFiles,
  AttachmentRecord,
  AttachmentScope,
  AttachmentStore,
  NewAttachment,
  StoredFile,
} from '../attachment_ports.ts';
import { IDS, setup, type TestEnv } from './fakes.ts';
import { LEARN } from './fake_learning.ts';

export const TEACHER2 = '10000000-0000-4000-8000-000000000004';
export const CLASS1 = '20000000-0000-4000-8000-000000000008';
export const CLASS2 = '20000000-0000-4000-8000-000000000009';
export const ATT = {
  lesson: '60000000-0000-4000-8000-000000000001',
  class1: '60000000-0000-4000-8000-000000000002',
  kid3File: '60000000-0000-4000-8000-000000000003',
  draft: '60000000-0000-4000-8000-000000000004',
} as const;
export const KID3_FILE_PATH = `${LEARN.lesson1}/${TEACHER2}/70000000-0000-4000-8000-000000000001.pdf`;

export const PDF_HEAD = new TextEncoder().encode('%PDF-1.7');
export const PNG_HEAD = Uint8Array.of(0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a);
export const SVG_HEAD = new TextEncoder().encode('<svg xml');

const CLASSES = new Map([
  [CLASS1, { teacher: IDS.teacher, kids: [IDS.kid1] as string[] }],
  [CLASS2, { teacher: TEACHER2, kids: [IDS.kid3] as string[] }],
]);
const LIVE = new Set<string>([LEARN.lesson1]);
const LESSONS = new Set<string>([LEARN.lesson1, LEARN.lesson2]);

function row(
  id: string,
  scope: Partial<AttachmentScope>,
  createdBy: string,
  extra: Partial<AttachmentRecord> = {},
): AttachmentRecord {
  return {
    id,
    lesson_id: LEARN.lesson1,
    class_id: null,
    kid_id: null,
    created_by: createdBy,
    kind: 'link',
    url: `https://example.com/${id.slice(-1)}`,
    note: '',
    file_name: null,
    content_type: null,
    size_bytes: null,
    created_at: '2026-12-06T11:00:00.000Z',
    storage_path: null,
    ...scope,
    ...extra,
  };
}

export class FakeAttachments implements AttachmentStore, AttachmentFiles {
  rows = new Map<string, AttachmentRecord>();
  files = new Map<string, StoredFile>();
  removed: string[] = [];
  signed: { path: string; expiresInS: number; downloadName: string }[] = [];
  failRemove = false;
  #ids = 0;

  constructor(private readonly env: TestEnv) {
    const add = (r: AttachmentRecord) => this.rows.set(r.id, r);
    add(row(ATT.lesson, {}, IDS.editor));
    add(row(ATT.class1, { class_id: CLASS1 }, IDS.teacher));
    add(
      row(ATT.kid3File, { kid_id: IDS.kid3 }, TEACHER2, {
        kind: 'file',
        url: null,
        storage_path: KID3_FILE_PATH,
        file_name: 'Feedback.pdf',
        content_type: 'application/pdf',
        size_bytes: 2048,
      }),
    );
    add(row(ATT.draft, { lesson_id: LEARN.lesson2 }, IDS.editor));
    this.files.set(KID3_FILE_PATH, { size: 2048, contentType: 'application/pdf', head: PDF_HEAD });
  }

  newId = (): string => {
    this.#ids++;
    return `80000000-0000-4000-8000-${String(this.#ids).padStart(12, '0')}`;
  };

  #role(userId: string) {
    const p = this.env.world.profiles.get(userId);
    return p && !p.deactivated_at ? p : null;
  }
  #teaches(userId: string, scope: { class_id: string | null; kid_id: string | null }) {
    if (scope.class_id) return CLASSES.get(scope.class_id)?.teacher === userId;
    return [...CLASSES.values()].some(
      (c) => c.teacher === userId && c.kids.includes(scope.kid_id!),
    );
  }

  mayAdd(userId: string, s: AttachmentScope) {
    const p = this.#role(userId);
    const one = !(s.class_id && s.kid_id);
    const everyone = !s.class_id && !s.kid_id;
    let ok = false;
    if (p?.role === 'admin') ok = true;
    if (p?.role === 'editor') ok = everyone;
    if (p?.role === 'teacher') ok = LIVE.has(s.lesson_id) && !everyone && this.#teaches(userId, s);
    return Promise.resolve(ok && one && LESSONS.has(s.lesson_id));
  }
  mayRead(userId: string, r: AttachmentRecord) {
    const p = this.#role(userId);
    const everyone = !r.class_id && !r.kid_id;
    const kids =
      p?.role === 'kid'
        ? [userId]
        : p?.role === 'parent'
          ? [...this.env.world.profiles.values()]
              .filter((k) => k.parent_id === userId)
              .map((k) => k.id)
          : [];
    let ok = false;
    if (p?.role === 'admin' || (p && r.created_by === userId)) ok = true;
    else if (p?.role === 'editor') ok = everyone;
    else if (p?.role === 'teacher')
      ok = everyone ? LIVE.has(r.lesson_id) : this.#teaches(userId, r);
    else if (kids.length > 0)
      ok =
        LIVE.has(r.lesson_id) &&
        (everyone ||
          kids.includes(r.kid_id ?? '') ||
          kids.some((k) => CLASSES.get(r.class_id ?? '')?.kids.includes(k)));
    return Promise.resolve(ok);
  }
  mayRemove(userId: string, r: AttachmentRecord) {
    const p = this.#role(userId);
    return Promise.resolve(
      p?.role === 'admin' ||
        (r.created_by === userId && (p?.role === 'teacher' || p?.role === 'editor')),
    );
  }
  get(id: string) {
    const r = this.rows.get(id);
    return Promise.resolve(r ? { ...r } : null);
  }
  insert(n: NewAttachment) {
    const mine = [...this.rows.values()].filter((r) => r.created_by === n.created_by);
    if (mine.length >= MAX_ATTACHMENTS_PER_DAY) return Promise.reject(new AppError('rate_limited'));
    if (n.kind === 'file' && [...this.rows.values()].some((r) => r.storage_path === n.storage_path))
      return Promise.reject(new AppError('conflict'));
    const r = row(this.newId(), n, n.created_by, {
      ...n,
      url: n.kind === 'link' ? n.url : null,
      created_at: this.env.world.clock.toISOString(),
    });
    this.rows.set(r.id, r);
    return Promise.resolve({ ...r });
  }
  delete(id: string) {
    return Promise.resolve(this.rows.delete(id));
  }

  signedUpload(path: string) {
    return Promise.resolve({
      url: `https://storage.example.com/upload/sign/${path}`,
      token: 'upload token',
    });
  }
  inspect(path: string, headBytes: number) {
    const f = this.files.get(path);
    return Promise.resolve(f ? { ...f, head: f.head.subarray(0, headBytes) } : null);
  }
  signedUrl(path: string, expiresInS: number, downloadName: string) {
    this.signed.push({ path, expiresInS, downloadName });
    return Promise.resolve(
      this.files.has(path) ? `https://storage.example.com/sign/attachments/${path}?t=x` : null,
    );
  }
  remove(path: string) {
    if (this.failRemove) return Promise.reject(new Error('storage down'));
    this.removed.push(path);
    this.files.delete(path);
    return Promise.resolve();
  }
}

export interface AttachmentEnv extends TestEnv {
  att: FakeAttachments;
  deps2: AttachmentDeps;
}

export function setupAttachments(): AttachmentEnv {
  const env = setup();
  env.world.profiles.set(TEACHER2, {
    id: TEACHER2,
    role: 'teacher',
    display_name: 'teacher2',
    username: null,
    parent_id: null,
    deactivated_at: null,
  });
  const att = new FakeAttachments(env);
  return { ...env, att, deps2: { attachments: att, files: att, newId: att.newId } };
}
