// The Inbox tab of every role: new lessons, files and exam results, newest first.
import type { NotificationRow } from '@ig-skool/shared';
import { useRouter } from 'expo-router';
import { Inbox } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';
import { useRefreshOnFocus } from '@/lib/refreshOnFocus';
import { toViewState, type ViewState } from '@/lib/viewState';
import { strings } from '@/strings';
import { Button, EmptyState, ErrorState, Screen, SkeletonGroup, SkeletonRow, space } from '@/ui';
import { pushDevice } from '../api/device';
import { InboxRow } from '../components/InboxRow';
import { PushCard } from '../components/PushCard';
import { useMarkRead, useNotifications, useUnreadCount } from '../hooks/useInbox';
import { usePushPermission, useRequestPermission } from '../hooks/usePushPermission';
import type { PushPermission } from '../model/permission';
import { rowTime } from '../model/rows';
import { notificationTarget } from '../model/targets';
import type { InboxRole } from '../model/types';

const words = strings.inbox;

export interface InboxViewProps {
  role: InboxRole;
  state: ViewState<NotificationRow[]>;
  unread: number;
  now: Date;
  permission: PushPermission;
  onOpen: (row: NotificationRow) => void;
  onMarkAll: () => void;
  hasMore: boolean;
  loadingMore: boolean;
  onMore: () => void;
  onRetry: () => void;
  onTurnOn: () => void;
  onOpenSettings: () => void;
  turningOn: boolean;
}

function Rows(props: InboxViewProps & { rows: NotificationRow[] }) {
  const { rows } = props;
  if (rows.length === 0) {
    return (
      <EmptyState
        icon={Inbox}
        title={words.empty.title}
        body={words.empty.body}
        actionLabel={strings.kit.checkAgain}
        onAction={props.onRetry}
      />
    );
  }
  return (
    <View>
      {rows.map((row, i) => (
        <InboxRow
          key={row.id}
          row={row}
          time={rowTime(row.created_at, props.now)}
          onPress={() => props.onOpen(row)}
          last={i === rows.length - 1 && !props.hasMore}
        />
      ))}
      {props.hasMore ? (
        <Button
          label={words.more}
          variant="text"
          onPress={props.onMore}
          loading={props.loadingMore}
        />
      ) : null}
    </View>
  );
}

export function InboxView(props: InboxViewProps) {
  const { state, unread } = props;
  const ready = state.status === 'ready';
  return (
    <Screen
      testID="inbox"
      title={words.title}
      subtitle={ready ? (unread > 0 ? words.unread(unread) : words.upToDate) : undefined}
    >
      <PushCard
        role={props.role}
        permission={props.permission}
        onTurnOn={props.onTurnOn}
        onOpenSettings={props.onOpenSettings}
        turningOn={props.turningOn}
      />
      {state.status === 'loading' ? (
        <SkeletonGroup>
          <SkeletonRow />
          <SkeletonRow />
          <SkeletonRow />
          <SkeletonRow last />
        </SkeletonGroup>
      ) : null}
      {state.status === 'error' ? (
        <ErrorState
          message={state.message}
          offline={state.offline}
          onRetry={props.onRetry}
          retrying={state.retrying}
        />
      ) : null}
      {ready ? (
        <View>
          {unread > 0 ? (
            <Button
              label={words.markAll}
              variant="text"
              onPress={props.onMarkAll}
              style={styles.markAll}
            />
          ) : null}
          <Rows {...props} rows={state.data} />
        </View>
      ) : null}
    </Screen>
  );
}

export function InboxScreen({ role }: { role: InboxRole }) {
  const router = useRouter();
  useRefreshOnFocus();
  const list = useNotifications();
  const unread = useUnreadCount();
  const markRead = useMarkRead();
  const permission = usePushPermission();
  const request = useRequestPermission();
  const rows = list.data?.pages.flat();
  return (
    <InboxView
      role={role}
      state={toViewState({ ...list, data: rows })}
      unread={unread.data ?? rows?.filter((row) => row.read_at === null).length ?? 0}
      now={new Date()}
      permission={permission.data ?? 'unsupported'}
      onOpen={(row) => {
        if (row.read_at === null) markRead.mutate([row.id]);
        const target = notificationTarget(role, row.kind, row.data);
        if (target) router.push(target);
      }}
      onMarkAll={() => markRead.mutate(null)}
      hasMore={list.hasNextPage}
      loadingMore={list.isFetchingNextPage}
      onMore={() => void list.fetchNextPage()}
      onRetry={() => void list.refetch()}
      onTurnOn={() => request.mutate()}
      onOpenSettings={() => void pushDevice.openSettings()}
      turningOn={request.isPending}
    />
  );
}

const styles = StyleSheet.create({ markAll: { alignSelf: 'flex-end', marginTop: -space(2) } });
