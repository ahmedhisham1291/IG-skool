// @vitest-environment jsdom
// The lesson page's Files section: the lesson's attachments with Remove, the way to the full
// list, and whether the section is shown at all (the same rule as the admins' area).
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import type * as React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { strings } from '@/strings';
import { ToastProvider } from '@/ui/toast';
import { canManageAllAttachments } from './api/admin-queries';
import { adminAttachmentsOf, lessonFilters } from './model/admin';
import { mockAdminAttachments } from './model/gallery-mocks';
import { LessonFilesPanel } from './screens/lesson-files-panel';

vi.mock('server-only', () => ({}));
const refresh = vi.fn();
vi.mock('next/navigation', () => ({ useRouter: () => ({ push: vi.fn(), refresh }) }));
vi.mock('next/link', () => ({
  default: ({ href, children, ...rest }: React.ComponentProps<'a'>) => (
    <a href={href} {...rest}>
      {children}
    </a>
  ),
}));
const current = vi.hoisted(() => ({ staff: null as { role: string } | null }));
vi.mock('@/lib/access', async (original) => ({
  ...(await original<typeof import('@/lib/access')>()),
  getCurrentStaff: async () => current.staff,
}));

afterEach(cleanup);

const a = strings.attachments;
const t = a.lessonFiles;
const LESSON = '60000000-0000-4000-8000-000000000001';
const filters = lessonFilters(LESSON);
const lesson = { id: LESSON, title: 'Ratio' };
const add = { requestUpload: vi.fn(), addFile: vi.fn(), addLink: vi.fn() };

function show(
  rows = mockAdminAttachments.rows,
  remove = vi.fn(async () => ({ ok: true as const, data: undefined })),
) {
  render(
    <ToastProvider>
      <LessonFilesPanel
        lesson={lesson}
        state={{ kind: 'ready', page: { ...mockAdminAttachments, filters, rows } }}
        remove={remove}
        add={add}
      />
    </ToastProvider>,
  );
  return remove;
}

describe('LessonFilesPanel', () => {
  it('lists the lesson’s files and removes one after asking once', async () => {
    const first = mockAdminAttachments.rows[0];
    if (!first) throw new Error('mock rows');
    const remove = show();
    expect(screen.getByRole('table', { name: t.caption })).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: a.removeLabel(first.name) }));
    fireEvent.click(await screen.findByRole('button', { name: a.remove }));
    await waitFor(() => expect(remove).toHaveBeenCalledWith({ attachmentId: first.id }));
    await waitFor(() => expect(refresh).toHaveBeenCalled());
  });

  it('says when the lesson has no files, and links to the full list', () => {
    show([]);
    expect(screen.getByRole('heading', { name: t.emptyTitle })).toBeTruthy();
    expect(screen.getByRole('link', { name: t.openAll }).getAttribute('href')).toBe(
      adminAttachmentsOf(LESSON),
    );
  });

  it('shows an error with Retry when the files did not load', () => {
    render(
      <LessonFilesPanel
        lesson={lesson}
        state={{ kind: 'error', filters }}
        remove={vi.fn()}
        add={add}
      />,
    );
    expect(screen.getByRole('heading', { name: a.errorTitle })).toBeTruthy();
    expect(screen.getByRole('button', { name: strings.ui.states.retry })).toBeTruthy();
  });
});

describe('canManageAllAttachments', () => {
  it('is true for admins only, as the attachments area', async () => {
    current.staff = { role: 'admin' };
    expect(await canManageAllAttachments()).toBe(true);
    current.staff = { role: 'editor' };
    expect(await canManageAllAttachments()).toBe(false);
    current.staff = null;
    expect(await canManageAllAttachments()).toBe(false);
  });
});
