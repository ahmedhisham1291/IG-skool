// The notification preferences wired to the server and the phone; used in the parent's
// Settings and in the Me tab of kids and teachers.
import { userMessage } from '@/lib/errors';
import { toViewState } from '@/lib/viewState';
import { pushDevice } from '../api/device';
import { NotificationSettingsView } from '../components/NotificationSettings';
import { usePrefs, useSetPrefs } from '../hooks/useInbox';
import { usePushPermission, useRequestPermission } from '../hooks/usePushPermission';
import { pushToggle } from '../model/permission';
import type { InboxRole } from '../model/types';

export function NotificationSettingsSection({ role }: { role: InboxRole }) {
  const permission = usePushPermission();
  const prefs = usePrefs();
  const save = useSetPrefs();
  const request = useRequestPermission();
  const current = permission.data ?? 'unsupported';
  return (
    <NotificationSettingsView
      permission={current}
      prefs={toViewState(prefs)}
      showWeeklyEmail={role === 'parent'}
      error={save.error ? userMessage(save.error) : null}
      onRetry={() => void prefs.refetch()}
      onOpenSettings={() => void pushDevice.openSettings()}
      onWeeklyEmail={(value) => save.mutate({ p_weekly_email: value })}
      onPush={(value) => {
        const toggle = pushToggle(current, value);
        save.mutate(
          { p_push: toggle.save },
          { onSuccess: () => (toggle.request ? request.mutate() : undefined) },
        );
      }}
    />
  );
}
