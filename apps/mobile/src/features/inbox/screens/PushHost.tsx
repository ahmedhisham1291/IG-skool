// Mounted once in each role's layout: keeps the push token registered, opens tapped pushes,
// refreshes the inbox when the app comes back, and offers push at a good moment.
import { useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';
import { AppState } from 'react-native';
import { strings } from '@/strings';
import { colors, fonts } from '@/ui';
import { inboxKeys } from '../api/keys';
import { PushOfferSheet } from '../components/PushOfferSheet';
import { useUnreadCount } from '../hooks/useInbox';
import { usePushOffer } from '../hooks/usePushOffer';
import { usePushOpen } from '../hooks/usePushOpen';
import { usePushPermission, useRequestPermission } from '../hooks/usePushPermission';
import { usePushToken } from '../hooks/usePushToken';
import type { InboxRole } from '../model/types';

export function PushHost({ role }: { role: InboxRole }) {
  const queryClient = useQueryClient();
  const permission = usePushPermission();
  const request = useRequestPermission();
  const offer = usePushOffer(permission.data);
  usePushToken(permission.data === 'granted');
  usePushOpen(role);
  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') void queryClient.invalidateQueries({ queryKey: inboxKeys.unread() });
    });
    return () => subscription.remove();
  }, [queryClient]);
  return (
    <PushOfferSheet
      role={role}
      reason={offer.reason}
      turningOn={request.isPending}
      onNotNow={offer.dismiss}
      onTurnOn={() => request.mutate(undefined, { onSettled: offer.close })}
    />
  );
}

/** Options for the Inbox tab: the unread count as its badge, in ink. */
export function useInboxTabOptions() {
  const unread = useUnreadCount();
  const count = unread.data ?? 0;
  return {
    tabBarBadge: count > 0 ? strings.inbox.tabBadge(count) : undefined,
    tabBarBadgeStyle: {
      backgroundColor: colors.ink,
      color: colors.onInk,
      fontFamily: fonts.interMedium,
      fontSize: 11,
    },
  };
}
