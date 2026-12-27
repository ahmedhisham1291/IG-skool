import type { LucideIcon } from 'lucide-react-native';
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { colors, layout, radius, space, type ColorToken } from '../theme';
import { Button } from './Button';
import { Icon } from './Icon';
import { Text } from './Text';

export interface StateMessageProps {
  icon: LucideIcon;
  title: string;
  body: string;
  /** Small print under the body, such as an error's code. */
  details?: ReactNode;
  actionLabel?: string;
  onAction?: () => void;
  /** Tone of the icon's ring. */
  tone?: ColorToken;
  /** Show the action as the screen's primary button. */
  primary?: boolean;
  /** Shown while the action runs. */
  loading?: boolean;
}

/** Shared layout of the empty and error states: icon, one sentence, one action. */
export function StateMessage({
  icon,
  title,
  body,
  details,
  actionLabel,
  onAction,
  tone = 'textMuted',
  primary = false,
  loading,
}: StateMessageProps) {
  return (
    <View style={styles.wrap} accessibilityLiveRegion="polite">
      <View style={[styles.ring, { borderColor: colors[tone === 'textMuted' ? 'line' : tone] }]}>
        <Icon icon={icon} tone={tone} />
      </View>
      <View style={styles.text}>
        <Text variant="heading">{title}</Text>
        <Text variant="body" tone="textMuted">
          {body}
        </Text>
        {details}
      </View>
      {actionLabel && onAction ? (
        <Button
          label={actionLabel}
          onPress={onAction}
          variant={primary ? 'primary' : 'secondary'}
          loading={loading}
        />
      ) : null}
    </View>
  );
}

export type EmptyStateProps = Omit<StateMessageProps, 'tone'>;

/** Nothing here yet: one sentence and one action, never a dead end. */
export function EmptyState(props: EmptyStateProps) {
  return <StateMessage {...props} />;
}

const styles = StyleSheet.create({
  wrap: { gap: space(5), paddingVertical: space(8), alignSelf: 'stretch' },
  ring: {
    width: 56,
    height: 56,
    borderRadius: radius.round,
    borderWidth: layout.hairline,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
  },
  text: { gap: space(2) },
});
