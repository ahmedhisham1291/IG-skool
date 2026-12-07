// The controls under the video that the native controls do not offer the same way on both
// phones: speed, captions and our own full screen (which keeps the username over the video).
import { Captions, Maximize } from 'lucide-react-native';
import type { LucideIcon } from 'lucide-react-native';
import { Pressable, StyleSheet, View } from 'react-native';
import { strings } from '@/strings';
import { Icon, Text, colors, layout, radius, space } from '@/ui';

export interface PlayerToolbarProps {
  speed: string;
  onSpeed: () => void;
  /** Null when the video has no captions: the control is hidden. */
  captions: string | null;
  captionsOn: boolean;
  onCaptions: () => void;
  onFullScreen: () => void;
  /** Lesson length, "8:40 video", at the start of the bar. */
  length?: string;
}

interface ChipProps {
  label: string;
  onPress: () => void;
  icon?: LucideIcon;
  active?: boolean;
  hint?: string;
  iconOnly?: boolean;
}

function Chip({ label, onPress, icon, active = false, hint, iconOnly = false }: ChipProps) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint={hint}
      accessibilityState={{ selected: active }}
      hitSlop={6}
      style={({ pressed }) => [
        styles.chip,
        iconOnly && styles.iconChip,
        active && styles.active,
        pressed && styles.pressed,
      ]}
    >
      {icon ? <Icon icon={icon} tone={active ? 'brass' : 'onInk'} size={18} /> : null}
      {iconOnly ? null : (
        <Text variant="label" tone="onInk" tabular>
          {label}
        </Text>
      )}
    </Pressable>
  );
}

export function PlayerToolbar({
  speed,
  onSpeed,
  captions,
  captionsOn,
  onCaptions,
  onFullScreen,
  length,
}: PlayerToolbarProps) {
  const words = strings.learn.video;
  return (
    <View style={styles.bar}>
      <Text variant="caption" tone="onInkMuted" style={styles.length} tabular>
        {length ?? ''}
      </Text>
      <Chip label={words.speed(speed)} onPress={onSpeed} hint={words.speedHint} />
      {captions !== null ? (
        <Chip label={captions} icon={Captions} active={captionsOn} onPress={onCaptions} iconOnly />
      ) : null}
      <Chip label={words.fullScreen} icon={Maximize} onPress={onFullScreen} iconOnly />
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space(2),
    paddingHorizontal: layout.screenPadding,
    paddingVertical: space(2),
    backgroundColor: colors.ink,
  },
  length: { flex: 1 },
  chip: {
    minHeight: 36,
    paddingHorizontal: space(3),
    borderRadius: radius.round,
    borderWidth: layout.hairline,
    borderColor: colors.onInkLine,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: space(1.5),
  },
  iconChip: { width: 44, paddingHorizontal: 0 },
  active: { borderColor: colors.brass },
  pressed: { opacity: 0.6 },
});
