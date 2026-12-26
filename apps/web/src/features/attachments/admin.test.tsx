// @vitest-environment jsdom
// The admins' attachments page: filters from the address, the list, and removal through
// attachment-url only for admins.
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { strings } from '@/strings';
import { ToastProvider } from '@/ui/toast';
import { parseAdminFilters, type AdminAttachmentsPage } from './model/admin';
import { AdminAttachmentsScreen } from './screens/admin-attachments-screen';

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

const staff = vi.hoisted(() => ({ role: 'admin' }));
const invoked = vi.hoisted(() => [] as Record<string, unknown>[]);
vi.mock('@/lib/data/staff-client', () => ({
  staffClient: async (roles: string[]) => {
    if (!roles.includes(staff.role))
      throw Object.assign(new Error('forbidden'), { code: 'forbidden' });
    return {
      staff: { id: 'a', role: staff.role },
      supabase: {
        functions: {
          invoke: async (_name: string, { body }: { body: Record<string, unknown> }) => {
            invoked.push(body);
            return {
              data: { data: { action: 'remove', attachment_id: body.attachment_id } },
              error: null,
            };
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
});

const t = strings.attachments.admin;
const ID = '30000000-0000-4000-8000-000000000001';

const page: AdminAttachmentsPage = {
  filters: { lesson: null, class: null, kid: null },
  more: true,
  lessons: [{ id: ID, label: 'Number › Ratio' }],
  classes: [{ id: '30000000-0000-4000-8000-000000000002', label: 'Year 10 Blue' }],
  kids: [{ id: '30000000-0000-4000-8000-000000000003', label: 'Omar' }],
  rows: [
    {
      id: ID,
      kind: 'file',
      name: 'sheet.pdf',
      sizeBytes: 2048,
      lesson: 'Number › Ratio',
      forWhom: { kind: 'kid', name: 'Omar' },
      author: 'Mona',
      createdAt: '2026-12-06T16:20:00Z',
    },
  ],
};

describe('admin attachment filters', () => {
  it('reads ids only', () => {
    expect(parseAdminFilters({ lesson: ID, class: 'x', kid: [ID, 'y'] })).toEqual({
      lesson: ID,
      class: null,
      kid: ID,
    });
  });
});

describe('AdminAttachmentsScreen', () => {
  it('lists attachments with who they are for, and filters by lesson, class and student', () => {
    render(
      <ToastProvider>
        <AdminAttachmentsScreen state={{ kind: 'ready', page }} teachersOn remove={vi.fn()} />
      </ToastProvider>,
    );
    const table = screen.getByRole('table');
    expect(within(table).getByText('sheet.pdf')).toBeTruthy();
    expect(within(table).getByText(t.onlyKid('Omar'))).toBeTruthy();
    const form = screen.getByRole('search', { name: t.filtersLabel });
    expect(within(form).getByLabelText(t.lesson)).toBeTruthy();
    expect(within(form).getByLabelText(t.class)).toBeTruthy();
    expect(within(form).getByLabelText(t.kid)).toBeTruthy();
    expect(screen.getByText(t.more(1))).toBeTruthy();
  });

  it('offers no class filter while teachers are off', () => {
    render(
      <ToastProvider>
        <AdminAttachmentsScreen state={{ kind: 'ready', page }} remove={vi.fn()} />
      </ToastProvider>,
    );
    expect(screen.queryByLabelText(t.class)).toBeNull();
    expect(screen.getByLabelText(t.kid)).toBeTruthy();
  });

  it('removes after one confirmation', async () => {
    const remove = vi.fn(async () => ({ ok: true as const, data: undefined }));
    render(
      <ToastProvider>
        <AdminAttachmentsScreen state={{ kind: 'ready', page }} remove={remove} />
      </ToastProvider>,
    );
    fireEvent.click(
      screen.getByRole('button', { name: strings.attachments.removeLabel('sheet.pdf') }),
    );
    const dialog = await screen.findByRole('alertdialog');
    fireEvent.click(within(dialog).getByRole('button', { name: strings.attachments.remove }));
    await waitFor(() => expect(remove).toHaveBeenCalledWith({ attachmentId: ID }));
    await waitFor(() => expect(refresh).toHaveBeenCalled());
  });

  it('says when nothing matches the filters', () => {
    render(
      <ToastProvider>
        <AdminAttachmentsScreen
          state={{
            kind: 'ready',
            page: { ...page, filters: { ...page.filters, kid: ID }, rows: [], more: false },
          }}
          remove={vi.fn()}
        />
      </ToastProvider>,
    );
    expect(screen.getByText(t.emptyFilteredTitle)).toBeTruthy();
  });
});

describe('adminRemoveAttachment', () => {
  it('calls attachment-url for admins only, with a checked id', async () => {
    const { adminRemoveAttachment } = await import('./api/admin-actions');
    expect(await adminRemoveAttachment({ attachmentId: 'nope' })).toEqual({
      ok: false,
      code: 'bad_request',
    });
    expect((await adminRemoveAttachment({ attachmentId: ID })).ok).toBe(true);
    expect(invoked).toEqual([{ action: 'remove', attachment_id: ID }]);
    staff.role = 'teacher';
    expect((await adminRemoveAttachment({ attachmentId: ID })).ok).toBe(false);
    expect(invoked).toHaveLength(1);
    staff.role = 'admin';
  });
});
