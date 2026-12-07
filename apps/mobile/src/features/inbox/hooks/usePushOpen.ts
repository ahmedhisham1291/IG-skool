// Opens the right screen when the person taps a push, at a cold start or while the app runs,
// marks that notification read, and refreshes the inbox when a push arrives in the front.
import { useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { useEffect } from 'react';
import { pushDevice, type OpenedPush } from '../api/device';
import { inboxKeys } from '../api/keys';
import { createSeenSet, pushAction } from '../model/openPush';
import type { InboxRole } from '../model/types';
import { useMarkRead } from './useInbox';

const seen = createSeenSet();

export function usePushOpen(role: InboxRole): void {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { mutate: markRead } = useMarkRead();

  useEffect(() => {
    const open = (push: OpenedPush) => {
      if (!seen.first(push.id)) return;
      const action = pushAction(role, push.data);
      if (action.notificationId) markRead([action.notificationId]);
      router.push(action.href);
    };
    const last = pushDevice.lastOpened();
    if (last) open(last);
    const stopOpen = pushDevice.onOpen(open);
    const stopReceive = pushDevice.onReceive(() => {
      void queryClient.invalidateQueries({ queryKey: inboxKeys.all });
    });
    return () => {
      stopOpen();
      stopReceive();
    };
  }, [role, router, queryClient, markRead]);
}
