import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { Staff } from '@/lib/access';
import { mockValidPack } from '../model/gallery-mocks';

// The import action as a plain function: the role, the pack and every picture are checked before
// anything is written, and a picture that cannot be stored takes the whole import back.
vi.mock('server-only', () => ({}));
vi.mock('@/lib/env', () => ({
  env: { supabase: { url: 'https://abc.supabase.co', anonKey: 'anon value' }, gallery: false },
}));
const current = vi.fn<() => Promise<Staff | null>>();
vi.mock('@/lib/access/staff', () => ({ getCurrentStaff: () => current() }));

const LESSON = '40000000-0000-4000-8000-000000000031';
const SECTION = '40000000-0000-4000-8000-000000000020';
const rpc = vi.fn(async (name: string) =>
  name === 'import_lesson_pack' ? { data: LESSON, error: null } : { data: null, error: null },
);
type StoreError = { message: string } | null;
const upload = vi.fn<
  (path: string, bytes: Uint8Array, options: object) => Promise<{ data: object; error: StoreError }>
>(async () => ({ data: {}, error: null }));
const remove = vi.fn<(paths: string[]) => Promise<{ data: never[]; error: null }>>(async () => ({
  data: [],
  error: null,
}));
const saved = { maybeSingle: async () => ({ data: { id: LESSON }, error: null }) };
const update = vi.fn<(row: { notes_md: string }) => { eq: () => { select: () => typeof saved } }>(
  () => ({ eq: () => ({ select: () => saved }) }),
);
const switches = vi.fn(async () => ({
  data: [] as { key: string; value: boolean }[],
  error: null,
}));
vi.mock('@/lib/supabase/server', () => ({
  createSupabaseServerClient: async () => ({
    rpc,
    storage: { from: () => ({ upload, remove }) },
    from: () => ({ update, select: () => ({ like: switches }) }),
  }),
}));

const { importLessonPack } = await import('./pack-import');

const staff = (role: Staff['role']): Staff => ({
  id: '10000000-0000-4000-8000-000000000001',
  email: 'someone@example.com',
  displayName: 'Someone',
  role,
});
const PNG = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0];
const png = (name: string, size = PNG.length) => {
  const bytes = new Uint8Array(size);
  bytes.set(PNG);
  return new File([bytes], name, { type: 'image/png' });
};
const gif = (name: string) => new File([new Uint8Array([0x47, 0x49, 0x46, 0x38])], name);

function form(pictures: File[], pack = mockValidPack) {
  const data = new FormData();
  data.set('sectionId', SECTION);
  data.set('pack', pack);
  for (const p of pictures) data.append('pictures', p, p.name);
  return data;
}
const both = () => [png('circle-radius.png'), png('sectors-rectangle.png')];

beforeEach(() => {
  current.mockResolvedValue(staff('editor'));
  rpc.mockClear();
  upload.mockClear();
  remove.mockClear();
  update.mockClear();
});

const nothingWritten = () => {
  expect(rpc).not.toHaveBeenCalled();
  expect(upload).not.toHaveBeenCalled();
  expect(update).not.toHaveBeenCalled();
};

describe('importLessonPack', () => {
  it('stores each picture under the new lesson and points the notes at it', async () => {
    const result = await importLessonPack(form([...both(), png('extra.png')]));
    expect(result).toEqual({ ok: true, data: { lessonId: LESSON, title: 'Area of a circle' } });
    expect(rpc).toHaveBeenCalledWith(
      'import_lesson_pack',
      expect.objectContaining({ p_section_id: SECTION }),
    );
    expect(upload).toHaveBeenCalledTimes(2);
    const paths = upload.mock.calls.map((c) => c[0]);
    for (const path of paths) {
      expect(path).toMatch(new RegExp(`^${LESSON}/[0-9a-f-]{36}\\.png$`));
    }
    expect(upload.mock.calls[0]?.[2]).toEqual({ contentType: 'image/png', upsert: false });
    const notes = update.mock.calls[0]?.[0].notes_md ?? '';
    expect(notes).not.toContain('diagrams/');
    const names = paths.map((p) => p.split('/')[1]);
    expect(notes).toContain(
      `![A circle of radius r with its radius drawn from the centre](lesson-image:${names[0]})`,
    );
    expect(notes).toContain(`(lesson-image:${names[1]})`);
    expect(notes.startsWith('The area of a circle is')).toBe(true);
  });

  it('refuses the wrong role before reading or writing anything', async () => {
    for (const role of ['teacher', 'parent', 'kid'] as const) {
      current.mockResolvedValue(staff(role as Staff['role']));
      expect(await importLessonPack(form(both()))).toEqual({ ok: false, code: 'forbidden' });
    }
    current.mockResolvedValue(null);
    expect(await importLessonPack(form(both()))).toEqual({ ok: false, code: 'unauthenticated' });
    nothingWritten();
  });

  it('refuses a link to a picture that was not supplied', async () => {
    const result = await importLessonPack(form([png('circle-radius.png')]));
    expect(result).toEqual({ ok: false, code: 'bad_request', field: 'pictures' });
    nothingWritten();
  });

  it('refuses a file of the wrong type, or another type than its name says', async () => {
    expect(
      await importLessonPack(form([png('circle-radius.png'), gif('sectors-rectangle.png')])),
    ).toEqual({
      ok: false,
      code: 'bad_request',
      field: 'pictures',
    });
    const jpeg = new File([new Uint8Array([0xff, 0xd8, 0xff, 0xe0])], 'sectors-rectangle.png');
    expect(await importLessonPack(form([png('circle-radius.png'), jpeg]))).toMatchObject({
      field: 'pictures',
    });
    nothingWritten();
  });

  it('refuses an oversized picture and too many files', async () => {
    const big = png('sectors-rectangle.png', 2 * 1024 * 1024 + 1);
    expect(await importLessonPack(form([png('circle-radius.png'), big]))).toMatchObject({
      field: 'pictures',
    });
    const many = Array.from({ length: 61 }, (_, i) => png(`p${i}.png`));
    expect(await importLessonPack(form(many))).toMatchObject({ field: 'pictures' });
    nothingWritten();
  });

  it('refuses a picture field that is not a file, a bad section and a bad pack', async () => {
    const text = form(both());
    text.append('pictures', 'not a file');
    expect(await importLessonPack(text)).toMatchObject({ field: 'pictures' });
    const section = form(both());
    section.set('sectionId', 'nope');
    expect(await importLessonPack(section)).toMatchObject({ field: 'section' });
    expect(await importLessonPack(form(both(), '{"format":"other"}'))).toMatchObject({
      field: 'file',
    });
    const inline = mockValidPack.replace('\\n\\n![A circle of', ' see ![A circle of');
    expect(await importLessonPack(form(both(), inline))).toMatchObject({ field: 'pictures' });
    nothingWritten();
  });

  it('takes the whole import back when a picture cannot be stored', async () => {
    upload.mockResolvedValueOnce({ data: {}, error: null });
    upload.mockResolvedValueOnce({ data: {}, error: { message: 'refused' } });
    const result = await importLessonPack(form(both()));
    expect(result).toMatchObject({ ok: false, code: 'internal', field: 'pictureStore' });
    expect(update).not.toHaveBeenCalled();
    expect(remove).toHaveBeenCalledTimes(1);
    expect(remove.mock.calls[0]?.[0]).toEqual([upload.mock.calls[0]?.[0]]);
    expect(rpc).toHaveBeenLastCalledWith('discard_lesson_import', { p_lesson_id: LESSON });
  });

  it('imports a pack without pictures as before', async () => {
    const plain = mockValidPack.replace(/\\n\\n!\[[^\]]*\]\(diagrams\/[a-z-]+\.png\)/g, '');
    expect(plain).not.toContain('diagrams/');
    expect(await importLessonPack(form([], plain))).toMatchObject({ ok: true });
    expect(upload).not.toHaveBeenCalled();
    expect(update).not.toHaveBeenCalled();
  });
});

describe('a pack with a question figure (docs/adr/0135)', () => {
  const pack = JSON.stringify({
    format: 'ig-skool/lesson-pack',
    version: 1,
    lesson: { title: 'Bricks' },
    questions: [
      {
        ref: 'q1',
        type: 'numeric',
        stem_md: 'What number goes on top?',
        answer_key: { value: 7 },
        figure: { kind: 'bricks', rule: 'add', rows: [[null], ['2', '5']] },
        figure_check: { measure: 'brick', row: 0, column: 0 },
      },
    ],
  });

  it('is refused by name while the switch is off or missing', async () => {
    for (const data of [[], [{ key: 'feature.question_figures', value: false }]]) {
      switches.mockResolvedValueOnce({ data, error: null });
      const result = await importLessonPack(form([], pack));
      expect(result).toEqual({ ok: false, code: 'feature_off', field: 'figures' });
      nothingWritten();
    }
  });

  it('is stored drawn, with its source apart, once the switch is on', async () => {
    const data = [{ key: 'feature.question_figures', value: true }];
    switches.mockResolvedValueOnce({ data, error: null });
    expect(await importLessonPack(form([], pack))).toMatchObject({ ok: true });
    const [, args] = rpc.mock.calls[0] as unknown as [string, { p_pack: { questions: object[] } }];
    expect(args.p_pack.questions[0]).toMatchObject({
      figure: { v: 1, figure: { kind: 'bricks', rows: [[null], ['2', '5']] } },
      figure_source: { figure: { rule: 'add' } },
    });
    expect(args.p_pack.questions[0]).not.toHaveProperty('figure_check');
  });
});
