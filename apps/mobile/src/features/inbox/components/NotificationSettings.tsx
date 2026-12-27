// Notification preferences: push on this phone for everyone, the weekly email for parents.
import type { NotificationPrefs } from '@ig-skool/shared';
import type { ViewState } from '@/lib/viewState';
import { strings } from '@/strings';
import { StyleSheet, View } from 'react-native';
import {
  Button,
  ErrorState,
  Notice,
  SkeletonRow,
  Switch,
  Text,
  space,
  type ErrorWords,
} from '@/ui';
import { pushSetting, type PushPermission } from '../model/permission';
import { SettingRow } from './SettingRow';

const words = strings.inbox.prefs;

export interface NotificationSettingsViewProps {
  permission: PushPermission;
  prefs: ViewState<NotificationPrefs>;
  showWeeklyEmail: boolean;
  /** False while the `notifications` feature switch is off: no push row. Default true. */
  showPush?: boolean;
  onPush: (value: boolean) => void;
  onWeeklyEmail: (value: boolean) => void;
  onOpenSettings: () => void;
  onRetry: () => void;
  /** A save failed: the switch is back where it was. */
  error: ErrorWords | null;
}

function pushSubtitle(permission: PushPermission, wanted: boolean): string | undefined {
  const setting = pushSetting(permission, wanted);
  if (setting.kind === 'on') return words.pushOn;
  if (setting.kind === 'ask') return words.pushAsk;
  if (setting.kind === 'blocked') return words.pushOffDevice;
  if (setting.kind === 'unsupported') return words.pushNoDevice;
  return undefined;
}

/** The preferences under their section heading. */
export function NotificationSettingsView(props: NotificationSettingsViewProps) {
  return (
    <View style={styles.section}>
      <Text variant="label" tone="textMuted">
        {strings.settings.notifications}
      </Text>
      <Body {...props} />
    </View>
  );
}

function Body(props: NotificationSettingsViewProps) {
  const { prefs, permission } = props;
  if (prefs.status === 'loading') {
    return (
      <View>
        <SkeletonRow />
        <SkeletonRow last />
      </View>
    );
  }
  if (prefs.status === 'error') {
    return (
      <ErrorState
        message={prefs.message}
        offline={prefs.offline}
        onRetry={props.onRetry}
        retrying={prefs.retrying}
      />
    );
  }
  const wanted = prefs.data.push;
  const setting = pushSetting(permission, wanted);
  const subtitle = pushSubtitle(permission, wanted);
  return (
    <View>
      {props.error ? <Notice tone="danger" message={props.error} /> : null}
      {props.showPush === false ? null : (
        <SettingRow
          title={words.push}
          subtitle={subtitle}
          control={
            setting.kind === 'blocked' ? (
              <Button
                label={strings.inbox.push.openSettings}
                variant="text"
                onPress={props.onOpenSettings}
                accessibilityHint={subtitle}
              />
            ) : (
              <Switch
                value={setting.kind === 'on' || (setting.kind === 'unsupported' && wanted)}
                onChange={props.onPush}
                accessibilityLabel={words.push}
                accessibilityHint={subtitle}
              />
            )
          }
          last={!props.showWeeklyEmail}
        />
      )}
      {props.showWeeklyEmail ? (
        <SettingRow
          title={words.weeklyEmail}
          subtitle={words.weeklyEmailHint}
          control={
            <Switch
              value={prefs.data.weekly_email}
              onChange={props.onWeeklyEmail}
              accessibilityLabel={words.weeklyEmail}
              accessibilityHint={words.weeklyEmailHint}
            />
          }
          last
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({ section: { gap: space(1) } });
