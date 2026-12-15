// The notification preferences wired to the server and the phone; used in the parent's
// Settings and in the Me tab of kids and teachers. A row whose feature switch is off is hidden,
// and the whole section when no row is left.
import { userMessage } from '@/lib/errors';
import { useFeature } from '@/lib/featureSwitches';
import { toViewState } from '@/lib/viewState';
import { pushDevice } from '../api/device';
import { NotificationSettingsView } from '../components/NotificationSettings';
import { usePrefs, useSetPrefs } from '../hooks/useInbox';
import { usePushPermission, useRequestPermission } from '../hooks/usePushPermission';
import { pushToggle } from '../model/permission';
import type { InboxRole } from '../model/types';

export function NotificationSettingsSection({ role }: { role: InboxRole }) {
  const showPush = useFeature('notifications');
  const showWeeklyEmail = useFeature('weekly_email') && role === 'parent';
  if (!showPush && !showWeeklyEmail) return null;
  return <Section role={role} showPush={showPush} showWeeklyEmail={showWeeklyEmail} />;
}

function Section(props: { role: InboxRole; showPush: boolean; showWeeklyEmail: boolean }) {
  const permission = usePushPermission();
  const prefs = usePrefs();
  const save = useSetPrefs();
  const request = useRequestPermission();
  const current = permission.data ?? 'unsupported';
  return (
    <NotificationSettingsView
      permission={current}
      prefs={toViewState(prefs)}
      showPush={props.showPush}
      showWeeklyEmail={props.showWeeklyEmail}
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
