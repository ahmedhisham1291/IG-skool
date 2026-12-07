import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { Staff } from './staff';

vi.mock('server-only', () => ({}));
const current = vi.fn<() => Promise<Staff | null>>();
vi.mock('./staff', () => ({ getCurrentStaff: () => current() }));
vi.mock('next/navigation', () => ({
  redirect: (to: string) => {
    throw new Error(`redirect:${to}`);
  },
}));

const { requireRole } = await import('./require-role');

const staff = (role: Staff['role']): Staff => ({
  id: '10000000-0000-4000-8000-000000000001',
  email: 'someone@example.com',
  displayName: 'Someone',
  role,
});

beforeEach(() => current.mockReset());

describe('requireRole', () => {
  it('lets an admin into an admin-only page', async () => {
    current.mockResolvedValue(staff('admin'));
    await expect(requireRole(['admin'])).resolves.toMatchObject({ role: 'admin' });
  });

  it('sends an editor or a teacher home, even when the proxy let them through', async () => {
    current.mockResolvedValue(staff('editor'));
    await expect(requireRole(['admin'])).rejects.toThrow('redirect:/admin/content');
    current.mockResolvedValue(staff('teacher'));
    await expect(requireRole(['admin'])).rejects.toThrow('redirect:/teacher/classes');
  });

  it('sends a signed-out visitor to sign in', async () => {
    current.mockResolvedValue(null);
    await expect(requireRole(['admin'])).rejects.toThrow('redirect:/sign-in');
  });
});
