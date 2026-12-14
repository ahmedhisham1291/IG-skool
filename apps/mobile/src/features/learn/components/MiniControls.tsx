// The controls over the mini player (docs/adr/0073): a tap on the picture brings the video back
// into the page, play or pause at the bottom left, close at the top right. Each control is a
// 44-point target around a small ink disc with a white ring, like the full-screen close button,
// so it shows over light and dark pictures.
import { Pause, Play, X } from 'lucide-react-native';
import type { LucideIcon } from 'lucide-react-native';
import { Pressable, StyleSheet, View } from 'react-native';
import { strings } from '@/strings';
import { Icon, colors, radius } from '@/ui';
import { CLOSE_RING } from '../model/fullscreen';
import { MINI_CONTROL } from '../model/miniPlayer';

export interface MiniControlsProps {
  playing: boolean;
  onToggle: () => void;
  onExpand: () => void;
  onClose: () => void;
}

const DISC = 32;

function Disc({
  icon,
  label,
  onPress,
  place,
  testID,
}: {
  icon: LucideIcon;
  label: string;
  onPress: () => void;
  place: object;
  testID: string;
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={({ pressed }) => [styles.target, place, pressed && styles.pressed]}
      testID={testID}
    >
      <View style={styles.disc}>
        <Icon icon={icon} tone="onInk" size={16} />
      </View>
    </Pressable>
  );
}

export function MiniControls({ playing, onToggle, onExpand, onClose }: MiniControlsProps) {
  const words = strings.learn.video.mini;
  return (
    <View style={StyleSheet.absoluteFill}>
      <Pressable
        onPress={onExpand}
        accessibilityRole="button"
        accessibilityLabel={words.expand}
        style={StyleSheet.absoluteFill}
        testID="mini-expand"
      />
      <Disc
        icon={playing ? Pause : Play}
        label={playing ? words.pause : words.play}
        onPress={onToggle}
        place={styles.bottomLeft}
        testID="mini-toggle"
      />
      <Disc
        icon={X}
        label={words.close}
        onPress={onClose}
        place={styles.topRight}
        testID="mini-close"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  target: {
    position: 'absolute',
    width: MINI_CONTROL,
    height: MINI_CONTROL,
    alignItems: 'center',
    justifyContent: 'center',
  },
  topRight: { top: 0, right: 0 },
  bottomLeft: { bottom: 0, left: 0 },
  disc: {
    width: DISC,
    height: DISC,
    borderRadius: radius.round,
    backgroundColor: colors.controlOnVideo,
    borderWidth: CLOSE_RING,
    borderColor: colors.onInk,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: { opacity: 0.6 },
});
