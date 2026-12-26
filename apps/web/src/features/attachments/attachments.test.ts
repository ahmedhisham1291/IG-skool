// Attachments on the web: the pure rules, and that the actions and the open route never act on
// a class that is not the caller's or a kid outside the class (attachment-url is not even called).

import type { Attachment } from '@ig-skool/shared';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { checkFile, cleanFileName } from './model/file';
import { scopeFields, toItems } from './model/items';

vi.mock('server-only', () => ({}));
vi.mock('next/cache', () => ({ revalidatePath: () => undefined }));
// The teacher's pages need `feature.teachers` on (docs/adr/0124).
vi.mock('@/lib/feature-switches', () => ({ featureOn: async () => true }));

const MINE = '30000000-0000-4000-8000-000000000001';
const OTHER = '30000000-0000-4000-8000-000000000002';
const KID = '30000000-0000-4000-8000-000000000003';
const STRANGER = '30000000-0000-4000-8000-000000000004';
const LESSON = '30000000-0000-4000-8000-000000000005';
const ME = '30000000-0000-4000-8000-000000000006';
const ATT = '30000000-0000-4000-8000-000000000007';

const invoked: Array<Record<string, unknown>> = [];
const fakeClient = {
  functions: {
    invoke: async (_name: string, { body }: { body: Record<string, unknown> }) => {
      invoked.push(body);
      if (body.action === 'open')
        return {
          data: {
            data: {
              action: 'open',
              attachment_id: ATT,
              kind: 'file',
              url: 'https://files.example/x.pdf?token=t',
              expires_at: '2026-12-07T10:05:00Z',
            },
          },
          error: null,
        };
      return { data: { data: { action: 'remove', attachment_id: ATT } }, error: null };
    },
  },
};

vi.mock('@/features/classes', () => ({
  kidLabel: (m: { displayName: string | null; username: string }) => m.displayName ?? m.username,
  getClassRoster: async (classId: string) =>
    classId === MINE
      ? {
          client: { supabase: fakeClient, staff: { id: ME, role: 'teacher' } },
          info: { id: MINE, name: 'Year 10 Blue', subjectId: LESSON, subjectTitle: 'Mathematics' },
          members: [{ kidId: KID, username: 'omar_h', displayName: 'Omar' }],
        }
      : null,
}));

const { addLink, removeAttachment, requestUpload } = await import('./api/actions');
const { GET } =
  await import('@/app/(panel)/teacher/classes/[classId]/attachments/[attachmentId]/route');

beforeEach(() => {
  invoked.length = 0;
});

function row(patch: Partial<Attachment>): Attachment {
  return {
    id: ATT,
    lesson_id: LESSON,
    class_id: null,
    kid_id: null,
    created_by: ME,
    kind: 'link',
    url: 'https://example.com',
    note: '',
    file_name: null,
    content_type: null,
    size_bytes: null,
    created_at: '2026-12-07T09:00:00Z',
    ...patch,
  };
}

describe('attachment rows of a class', () => {
  const viewer = { classId: MINE, kids: [{ id: KID, name: 'Omar' }], userId: ME, isAdmin: false };

  it('keeps those for everyone, the class and its kids, and drops the rest', () => {
    const items = toItems(
      [
        row({ id: '1' }),
        row({ id: '2', class_id: MINE }),
        row({
          id: '3',
          kid_id: KID,
          kind: 'file',
          url: null,
          file_name: 'ws.pdf',
          size_bytes: 2048,
        }),
        row({ id: '4', class_id: OTHER }),
        row({ id: '5', kid_id: STRANGER }),
      ],
      viewer,
    );
    expect(items.map((i) => [i.id, i.scope.kind])).toEqual([
      ['1', 'everyone'],
      ['2', 'class'],
      ['3', 'kid'],
    ]);
    expect(items[2]).toMatchObject({ name: 'ws.pdf', scope: { name: 'Omar' } });
  });

  it('offers removal to the author and to admins only', () => {
    const theirs = row({ created_by: OTHER, class_id: MINE });
    expect(toItems([theirs], viewer)[0]?.removable).toBe(false);
    expect(toItems([theirs], { ...viewer, isAdmin: true })[0]?.removable).toBe(true);
    expect(toItems([row({ class_id: MINE })], viewer)[0]?.removable).toBe(true);
  });

  it('turns a target into the scope of attachment-url', () => {
    expect(scopeFields(MINE, { kind: 'class' })).toEqual({ class_id: MINE, kid_id: null });
    expect(scopeFields(MINE, { kind: 'kid', kidId: KID })).toEqual({ class_id: null, kid_id: KID });
  });
});

describe('file checks in the form', () => {
  it('accepts PDF, PNG and JPG up to 20 MB', () => {
    expect(checkFile({ name: 'w.PDF', size: 10, type: 'application/pdf' })).toEqual({
      ok: true,
      contentType: 'application/pdf',
    });
    expect(checkFile({ name: 'p.jpeg', size: 10, type: '' })).toEqual({
      ok: true,
      contentType: 'image/jpeg',
    });
    expect(checkFile({ name: 'x.exe', size: 10, type: 'application/pdf' })).toEqual({
      ok: false,
      problem: 'fileType',
    });
    expect(checkFile({ name: 'x.pdf', size: 10, type: 'image/png' })).toEqual({
      ok: false,
      problem: 'fileType',
    });
    expect(
      checkFile({ name: 'big.pdf', size: 20 * 1024 * 1024 + 1, type: 'application/pdf' }),
    ).toEqual({ ok: false, problem: 'fileTooBig' });
    expect(checkFile(null)).toEqual({ ok: false, problem: 'fileRequired' });
  });

  it('cleans file names', () => {
    expect(cleanFileName('../../etc/pass\u0000wd.pdf')).toBe('.. .. etc pass wd.pdf');
    const long = cleanFileName(`${'a'.repeat(200)}.pdf`);
    expect(long).toHaveLength(120);
    expect(long.endsWith('.pdf')).toBe(true);
  });
});

describe('actions and the open route', () => {
  const scope = { lessonId: LESSON, target: { kind: 'class' as const } };

  it('refuses another class without calling the function', async () => {
    expect(
      await addLink({ ...scope, classId: OTHER, url: 'https://example.com', note: '' }),
    ).toEqual({ ok: false, code: 'not_found' });
    expect(await removeAttachment({ classId: OTHER, attachmentId: ATT })).toEqual({
      ok: false,
      code: 'not_found',
    });
    expect(invoked).toEqual([]);
  });

  it('refuses a kid who is not in the class', async () => {
    const result = await requestUpload({
      classId: MINE,
      lessonId: LESSON,
      target: { kind: 'kid', kidId: STRANGER },
      fileName: 'w.pdf',
      contentType: 'application/pdf',
      sizeBytes: 10,
    });
    expect(result).toEqual({ ok: false, code: 'not_found' });
    expect(invoked).toEqual([]);
  });

  it('refuses bad input: an http link, unknown fields, an oversized file', async () => {
    expect(await addLink({ ...scope, classId: MINE, url: 'http://example.com', note: '' })).toEqual(
      { ok: false, code: 'bad_request' },
    );
    expect(await removeAttachment({ classId: MINE, attachmentId: ATT, extra: 1 } as never)).toEqual(
      { ok: false, code: 'bad_request' },
    );
    const big = await requestUpload({
      ...scope,
      classId: MINE,
      fileName: 'w.pdf',
      contentType: 'application/pdf',
      sizeBytes: 21 * 1024 * 1024,
    });
    expect(big).toEqual({ ok: false, code: 'bad_request' });
    expect(invoked).toEqual([]);
  });

  it('removes in the caller’s own class through attachment-url', async () => {
    expect(await removeAttachment({ classId: MINE, attachmentId: ATT })).toEqual({
      ok: true,
      data: undefined,
    });
    expect(invoked).toEqual([{ action: 'remove', attachment_id: ATT }]);
  });

  it('opens with a short redirect in the caller’s class, and 404 elsewhere', async () => {
    const ctx = (classId: string) => ({ params: Promise.resolve({ classId, attachmentId: ATT }) });
    const ok = await GET(new Request('http://panel.test'), ctx(MINE));
    expect(ok.status).toBe(303);
    expect(ok.headers.get('Location')).toBe('https://files.example/x.pdf?token=t');
    expect(ok.headers.get('Cache-Control')).toBe('no-store');
    const other = await GET(new Request('http://panel.test'), ctx(OTHER));
    expect(other.status).toBe(404);
  });
});
