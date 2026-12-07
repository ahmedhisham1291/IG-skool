// The inbox, its unread count, read marks and preferences as TanStack queries and mutations.
import type {
  NotificationPrefs,
  NotificationRow,
  SetNotificationPrefsArgs,
} from '@ig-skool/shared';
import {
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
  type InfiniteData,
} from '@tanstack/react-query';
import { inboxKeys } from '../api/keys';
import {
  INBOX_PAGE,
  fetchNotifications,
  fetchPrefs,
  fetchUnreadCount,
  markRead,
  savePrefs,
} from '../api/inbox';
import { markRowsRead } from '../model/rows';

const UNREAD_REFRESH_MS = 60_000;

export function useNotifications() {
  return useInfiniteQuery({
    queryKey: inboxKeys.list(),
    queryFn: ({ pageParam }) => fetchNotifications(pageParam),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (last) =>
      last.length < INBOX_PAGE ? undefined : last[last.length - 1]?.created_at,
  });
}

/** The number on the Inbox tab; refreshed every minute and when a push arrives. */
export function useUnreadCount(enabled = true) {
  return useQuery({
    queryKey: inboxKeys.unread(),
    queryFn: fetchUnreadCount,
    refetchInterval: UNREAD_REFRESH_MS,
    enabled,
  });
}

/** Marks rows read (all when `ids` is null), updating the list and the count at once. */
export function useMarkRead() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (ids: string[] | null) => markRead(ids),
    onMutate: async (ids) => {
      await queryClient.cancelQueries({ queryKey: inboxKeys.all });
      const at = new Date().toISOString();
      let changed = 0;
      queryClient.setQueryData<InfiniteData<NotificationRow[]>>(inboxKeys.list(), (data) => {
        if (!data) return data;
        const pages = data.pages.map((page) => {
          const next = markRowsRead(page, ids, at);
          changed += next.filter((row, i) => row.read_at !== page[i]?.read_at).length;
          return next;
        });
        return { ...data, pages };
      });
      queryClient.setQueryData<number>(inboxKeys.unread(), (count) =>
        count === undefined ? count : ids === null ? 0 : Math.max(0, count - changed),
      );
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: inboxKeys.all }),
  });
}

export function usePrefs() {
  return useQuery({ queryKey: inboxKeys.prefs(), queryFn: fetchPrefs });
}

/** Saves one preference and shows it at once; a failure puts the old value back. */
export function useSetPrefs() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (args: SetNotificationPrefsArgs) => savePrefs(args),
    onMutate: async (args) => {
      await queryClient.cancelQueries({ queryKey: inboxKeys.prefs() });
      const before = queryClient.getQueryData<NotificationPrefs>(inboxKeys.prefs());
      if (before) {
        queryClient.setQueryData<NotificationPrefs>(inboxKeys.prefs(), {
          push: args.p_push ?? before.push,
          weekly_email: args.p_weekly_email ?? before.weekly_email,
        });
      }
      return { before };
    },
    onError: (_error, _args, context) => {
      if (context?.before) queryClient.setQueryData(inboxKeys.prefs(), context.before);
    },
    onSuccess: (saved) => queryClient.setQueryData(inboxKeys.prefs(), saved),
  });
}
