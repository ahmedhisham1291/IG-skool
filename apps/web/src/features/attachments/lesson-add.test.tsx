// @vitest-environment jsdom
// Adding a file or a link for everyone on a lesson (W52): the shared dialog on the lesson page,
// the binding of the dialog to a class or a lesson, and the admins' server actions with the
// abuse cases (wrong role, bad input, oversized or disallowed file, a bad link, an answer of
// attachment-url such as a lesson that does not exist).
import { AppError } from '@ig-skool/shared';
import { FunctionsHttpError } from '@supabase/supabase-js';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import type * as React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { strings } from '@/strings';
import { ToastProvider } from '@/ui/toast';
import { classAddActions, lessonAddActions } from './model/add';
import { lessonFilters } from './model/admin';
import { mockAdminAttachments } from './model/gallery-mocks';
import type { LessonFileActions } from './model/types';
import { LessonFilesPanel } from './screens/lesson-files-panel';

vi.mock('server-only', () => ({}));
vi.mock('next/cache', () => ({ revalidatePath: () => undefined }));
const refresh = vi.fn();
vi.mock('next/navigation', () => ({ useRouter: () => ({ push: vi.fn(), refresh }) }));
vi.mock('next/link', () => ({
  default: ({ href, children, ...rest }: React.ComponentProps<'a'>) => (
    <a href={href} {...rest}>
      {children}
    </a>
  ),
}));

const LESSON = '60000000-0000-4000-8000-000000000001';
const MISSING = '60000000-0000-4000-8000-000000000099';
const ME = '60000000-0000-4000-8000-000000000002';
const CLASS = '60000000-0000-4000-8000-000000000003';
const KID = '60000000-0000-4000-8000-000000000004';
const PATH = `${LESSON}/${ME}/60000000-0000-4000-8000-000000000005.pdf`;

const staff = vi.hoisted(() => ({ role: 'admin' }));
const invoked = vi.hoisted(() => [] as Record<string, unknown>[]);

function answer(body: Record<string, unknown>) {
  if (body.lesson_id === MISSING) {
    const response = new Response(
      JSON.stringify({ error: { code: 'forbidden', message: 'You cannot add attachments here.' } }),
      { status: 403 },
    );
    return { data: null, error: new FunctionsHttpError(response) };
  }
  if (body.action === 'upload')
    return {
      data: {
        data: {
          action: 'upload',
          storage_path: PATH,
          token: 'one time',
          upload_url: 'https://storage.example.invalid/upload',
          expires_at: '2026-12-14T12:00:00Z',
        },
      },
      error: null,
    };
  const attachment = {
    id: '60000000-0000-4000-8000-000000000006',
    lesson_id: body.lesson_id,
    class_id: null,
    kid_id: null,
    created_by: ME,
    kind: body.action === 'add_file' ? 'file' : 'link',
    url: body.action === 'add_link' ? body.url : null,
    note: body.note,
    file_name: body.action === 'add_file' ? body.file_name : null,
    content_type: body.action === 'add_file' ? 'application/pdf' : null,
    size_bytes: body.action === 'add_file' ? 5000 : null,
    created_at: '2026-12-14T10:00:00Z',
  };
  return { data: { data: { action: body.action, attachment } }, error: null };
}

vi.mock('@/lib/data/staff-client', () => ({
  staffClient: async (roles: string[]) => {
    if (!roles.includes(staff.role)) throw new AppError('forbidden');
    return {
      staff: { id: ME, role: staff.role },
      supabase: {
        functions: {
          invoke: async (_name: string, { body }: { body: Record<string, unknown> }) => {
            invoked.push(body);
            return answer(body);
          },
        },
      },
    };
  },
}));

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
  invoked.length = 0;
  staff.role = 'admin';
});

const a = strings.attachments;
const t = a.lessonFiles;
const f = a.form;
const done = async () => ({ ok: true as const, data: undefined });

function mockAdd(patch: Partial<LessonFileActions> = {}) {
  return {
    requestUpload: vi.fn(async () => ({
      ok: true as const,
      data: { uploadUrl: 'https://storage.example.invalid/upload', storagePath: PATH },
    })),
    addFile: vi.fn(done),
    addLink: vi.fn(done),
    upload: vi.fn(async () => true),
    ...patch,
  };
}

function openPanel(add: LessonFileActions) {
  render(
    <ToastProvider>
      <LessonFilesPanel
        lesson={{ id: LESSON, title: 'Ratio' }}
        state={{
          kind: 'ready',
          page: { ...mockAdminAttachments, filters: lessonFilters(LESSON), rows: [] },
        }}
        remove={done}
        add={add}
      />
    </ToastProvider>,
  );
  fireEvent.click(screen.getByRole('button', { name: t.add }));
  return screen.getByRole('dialog', { name: t.addTitle });
}

describe('the lesson page’s Add file', () => {
  it('adds a link for everyone on the lesson, with no choice of class or kid', async () => {
    const add = mockAdd();
    const dialog = openPanel(add);
    expect(screen.queryByLabelText(f.for)).toBeNull();
    expect(dialog.textContent).toContain(t.addBody('Ratio'));
    fireEvent.click(screen.getByRole('radio', { name: f.kindLink }));
    fireEvent.change(screen.getByRole('textbox', { name: f.url }), {
      target: { value: ' https://example.com/r ' },
    });
    fireEvent.change(screen.getByLabelText(f.note), { target: { value: 'Read first' } });
    fireEvent.click(screen.getByRole('button', { name: t.addSubmit }));
    await waitFor(() =>
      expect(add.addLink).toHaveBeenCalledWith({
        lessonId: LESSON,
        url: 'https://example.com/r',
        note: 'Read first',
      }),
    );
    expect(await screen.findByText(a.toasts.added)).toBeTruthy();
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    expect(refresh).toHaveBeenCalled();
  });

  it('refuses a link that is not https before calling the server', async () => {
    const add = mockAdd();
    openPanel(add);
    fireEvent.click(screen.getByRole('radio', { name: f.kindLink }));
    for (const bad of ['http://example.com', 'javascript:alert(1)', 'data:text/html,x']) {
      fireEvent.change(screen.getByRole('textbox', { name: f.url }), { target: { value: bad } });
      fireEvent.click(screen.getByRole('button', { name: t.addSubmit }));
      expect(await screen.findByText(f.urlInvalid)).toBeTruthy();
    }
    expect(add.addLink).not.toHaveBeenCalled();
  });

  it('uploads a file: upload link, the file, then the check and the row', async () => {
    const add = mockAdd();
    openPanel(add);
    const input = document.querySelector('input[type="file"]') as HTMLInputElement;
    const file = new File(['%PDF-1.7'], 'Ratio sheet.pdf', { type: 'application/pdf' });
    fireEvent.change(input, { target: { files: [file] } });
    fireEvent.click(screen.getByRole('button', { name: t.addSubmit }));
    await waitFor(() =>
      expect(add.addFile).toHaveBeenCalledWith({
        lessonId: LESSON,
        storagePath: PATH,
        fileName: 'Ratio sheet.pdf',
        note: '',
      }),
    );
    expect(add.requestUpload).toHaveBeenCalledWith({
      lessonId: LESSON,
      fileName: 'Ratio sheet.pdf',
      contentType: 'application/pdf',
      sizeBytes: file.size,
    });
    expect(add.upload).toHaveBeenCalledWith(
      'https://storage.example.invalid/upload',
      file,
      'application/pdf',
    );
  });

  it('refuses a disallowed type in the form, and keeps what was typed when the server refuses', async () => {
    const add = mockAdd({
      addLink: vi.fn(async () => ({ ok: false as const, code: 'forbidden' as const })),
    });
    openPanel(add);
    const input = document.querySelector('input[type="file"]') as HTMLInputElement;
    fireEvent.change(input, { target: { files: [new File(['<svg/>'], 'x.svg')] } });
    expect(await screen.findByText(f.fileType)).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: t.addSubmit }));
    expect(add.requestUpload).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole('radio', { name: f.kindLink }));
    fireEvent.change(screen.getByRole('textbox', { name: f.url }), {
      target: { value: 'https://example.com/x' },
    });
    fireEvent.click(screen.getByRole('button', { name: t.addSubmit }));
    expect(await screen.findByText(strings.errors.forbidden)).toBeTruthy();
    expect(screen.getByRole('dialog', { name: t.addTitle })).toBeTruthy();
    expect((screen.getByRole('textbox', { name: f.url }) as HTMLInputElement).value).toBe(
      'https://example.com/x',
    );
  });
});

describe('binding the dialog', () => {
  it('sends a class’s choice as its target, and a lesson’s as everyone', async () => {
    const teacher = {
      requestUpload: vi.fn(),
      addFile: vi.fn(),
      addLink: vi.fn(done),
      remove: vi.fn(),
    };
    const forClass = classAddActions(teacher, CLASS, LESSON);
    await forClass.addLink({ url: 'https://example.com', note: '' }, 'class');
    await forClass.addLink({ url: 'https://example.com', note: '' }, KID);
    expect(teacher.addLink).toHaveBeenNthCalledWith(
      1,
      expect.objectContaining({ classId: CLASS, lessonId: LESSON, target: { kind: 'class' } }),
    );
    expect(teacher.addLink).toHaveBeenNthCalledWith(
      2,
      expect.objectContaining({ target: { kind: 'kid', kidId: KID } }),
    );
    const admin = mockAdd();
    await lessonAddActions(admin, LESSON).addLink({ url: 'https://example.com', note: '' }, KID);
    expect(admin.addLink).toHaveBeenCalledWith({
      lessonId: LESSON,
      url: 'https://example.com',
      note: '',
    });
  });
});

describe('the lesson actions on the server', () => {
  const actions = () => import('./api/lesson-actions');

  it('adds a link and a file for everyone through attachment-url', async () => {
    const { addLessonFile, addLessonLink, requestLessonUpload } = await actions();
    const link = { lessonId: LESSON, url: 'https://example.com/r', note: 'Read' };
    expect(await addLessonLink(link)).toEqual({ ok: true, data: undefined });
    const upload = { lessonId: LESSON, fileName: 'r.pdf', contentType: 'application/pdf' as const };
    expect(await requestLessonUpload({ ...upload, sizeBytes: 5000 })).toEqual({
      ok: true,
      data: { uploadUrl: 'https://storage.example.invalid/upload', storagePath: PATH },
    });
    const file = { lessonId: LESSON, storagePath: PATH, fileName: 'r.pdf', note: '' };
    expect(await addLessonFile(file)).toEqual({ ok: true, data: undefined });
    const scope = { lesson_id: LESSON, class_id: null, kid_id: null };
    expect(invoked).toEqual([
      { action: 'add_link', ...scope, url: link.url, note: 'Read' },
      {
        action: 'upload',
        ...scope,
        file_name: 'r.pdf',
        content_type: 'application/pdf',
        size_bytes: 5000,
      },
      { action: 'add_file', ...scope, storage_path: PATH, file_name: 'r.pdf', note: '' },
    ]);
  });

  it('refuses every role but admin without calling the function', async () => {
    const { addLessonLink, requestLessonUpload } = await actions();
    for (const role of ['editor', 'teacher']) {
      staff.role = role;
      const link = { lessonId: LESSON, url: 'https://example.com', note: '' };
      expect(await addLessonLink(link)).toEqual({ ok: false, code: 'forbidden' });
      const upload = { lessonId: LESSON, fileName: 'r.pdf', contentType: 'application/pdf' };
      expect(await requestLessonUpload({ ...upload, sizeBytes: 10 } as never)).toEqual({
        ok: false,
        code: 'forbidden',
      });
    }
    expect(invoked).toEqual([]);
  });

  it('refuses bad input: links, sizes, types, unknown fields, a scope', async () => {
    const { addLessonFile, addLessonLink, requestLessonUpload } = await actions();
    const bad = { ok: false, code: 'bad_request' };
    for (const url of ['http://example.com', 'javascript:alert(1)', 'data:text/html,x'])
      expect(await addLessonLink({ lessonId: LESSON, url, note: '' })).toEqual(bad);
    const link = { lessonId: LESSON, url: 'https://example.com', note: '' };
    expect(await addLessonLink({ ...link, note: 'x'.repeat(1001) })).toEqual(bad);
    expect(await addLessonLink({ ...link, classId: CLASS } as never)).toEqual(bad);
    expect(await addLessonLink({ ...link, lessonId: 'not an id' })).toEqual(bad);
    const upload = { lessonId: LESSON, fileName: 'r.pdf', contentType: 'application/pdf' as const };
    expect(await requestLessonUpload({ ...upload, sizeBytes: 21 * 1024 * 1024 })).toEqual(bad);
    expect(
      await requestLessonUpload({ ...upload, contentType: 'image/svg+xml', sizeBytes: 9 } as never),
    ).toEqual(bad);
    const file = { lessonId: LESSON, fileName: 'r.pdf', note: '' };
    expect(await addLessonFile({ ...file, storagePath: '../other/file.pdf' })).toEqual(bad);
    expect(invoked).toEqual([]);
  });

  it('passes on the server’s refusal of a lesson that does not exist', async () => {
    const { addLessonLink } = await actions();
    const result = await addLessonLink({ lessonId: MISSING, url: 'https://example.com', note: '' });
    expect(result).toEqual({ ok: false, code: 'forbidden' });
  });
});
