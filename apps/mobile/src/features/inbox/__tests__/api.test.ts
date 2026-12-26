// The inbox names the kinds it can show, and one it does not know never closes it (docs/adr/0130).
import { NOTIFICATION_KINDS } from '@ig-skool/shared';
import { fetchNotifications, fetchUnreadCount } from '../api/inbox';

const mockRpc = jest.fn();
jest.mock('@/lib/db', () => ({
  ...jest.requireActual('@/lib/db'),
  db: () => ({ rpc: mockRpc }),
}));

const row = (kind: string) => ({
  id: '10000000-0000-4000-8000-000000000001',
  kind,
  title: 't',
  body: 'b',
  data: {},
  read_at: null,
  created_at: '2026-12-07T10:00:00+00:00',
});

it('shows the notifications it knows when the server sends a newer kind', async () => {
  mockRpc.mockResolvedValue({ data: [row('kind_of_next_year'), row('kid_added')], error: null });
  await expect(fetchNotifications(undefined)).resolves.toEqual([row('kid_added')]);
  expect(mockRpc).toHaveBeenCalledWith(
    'my_notifications',
    expect.objectContaining({ p_kinds: [...NOTIFICATION_KINDS] }),
  );
});

it('counts only what it can show', async () => {
  mockRpc.mockResolvedValue({ data: 2, error: null });
  await expect(fetchUnreadCount()).resolves.toBe(2);
  expect(mockRpc).toHaveBeenCalledWith('unread_notification_count', {
    p_kinds: [...NOTIFICATION_KINDS],
  });
});
