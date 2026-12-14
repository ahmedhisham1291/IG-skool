// Our own controls over the full-screen video (docs/adr/0069). The native controls are off in full
// screen, so nothing native sits above these and takes the touches: a tap anywhere on the video
// shows or hides play, pause and the 10-second skips, and the worded "Exit full screen" pill is
// always there, inside the safe area.
import { Minimize2, Pause, Play, RotateCcw, RotateCw, type LucideIcon } from 'lucide-react-native';
import { Pressable, StyleSheet, View } from 'react-native';
import { formatClock } from '@/lib/format';
import { strings } from '@/strings';
import { Icon, Text, colors, radius, space } from '@/ui';
import type { FullScreenPlayer } from '../hooks/useFullScreenPlayer';
import { EXIT_HEIGHT, EXIT_HIT_SLOP, EXIT_WIDTH } from '../model/fullscreen';
import type { Box } from '../model/playback';

export interface FullScreenControlsProps {
  state: FullScreenPlayer;
  exit: Box;
  onExit: () => void;
}

interface RoundProps {
  icon: LucideIcon;
  label: string;
  onPress: () => void;
  large?: boolean;
  testID: string;
}

function Round({ icon, label, onPress, large = false, testID }: RoundProps) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={8}
      style={({ pressed }) => [styles.round, large && styles.large, pressed && styles.pressed]}
      testID={testID}
    >
      <Icon icon={icon} tone="onInk" size={large ? 32 : 24} />
    </Pressable>
  );
}

export function FullScreenControls({ state, exit, onExit }: FullScreenControlsProps) {
  const words = strings.learn.video;
  const position = words.position(formatClock(state.time), formatClock(state.duration));
  return (
    <>
      <Pressable
        onPress={state.toggle}
        accessibilityRole="button"
        accessibilityLabel={state.shown ? words.hideControls : words.showControls}
        style={styles.catcher}
        testID="full-screen-tap"
      />
      {state.shown ? (
        <View pointerEvents="box-none" style={styles.middle} testID="full-screen-controls">
          <Round
            icon={RotateCcw}
            label={words.back}
            onPress={() => state.skip(-1)}
            testID="full-screen-back"
          />
          <Round
            icon={state.playing ? Pause : Play}
            label={state.playing ? words.pause : words.play}
            onPress={state.playPause}
            large
            testID="full-screen-play"
          />
          <Round
            icon={RotateCw}
            label={words.forward}
            onPress={() => state.skip(1)}
            testID="full-screen-forward"
          />
          <View pointerEvents="none" style={styles.time}>
            <Text variant="label" tone="onInk" tabular accessibilityLabel={position}>
              {`${formatClock(state.time)} / ${formatClock(state.duration)}`}
            </Text>
          </View>
        </View>
      ) : null}
      <Pressable
        onPress={onExit}
        hitSlop={EXIT_HIT_SLOP}
        accessibilityRole="button"
        accessibilityLabel={words.exitFullScreen}
        style={({ pressed }) => [
          styles.exit,
          { left: exit.left, top: exit.top },
          pressed && styles.pressed,
        ]}
        testID="full-screen-close"
      >
        <Icon icon={Minimize2} tone="onInk" size={20} />
        <Text variant="button" tone="onInk">
          {words.exitFullScreen}
        </Text>
      </Pressable>
    </>
  );
}

const styles = StyleSheet.create({
  catcher: { ...StyleSheet.absoluteFill },
  middle: {
    ...StyleSheet.absoluteFill,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: space(10),
  },
  round: {
    width: 52,
    height: 52,
    borderRadius: radius.round,
    backgroundColor: colors.controlOnVideo,
    alignItems: 'center',
    justifyContent: 'center',
  },
  large: { width: 72, height: 72 },
  time: {
    position: 'absolute',
    bottom: space(6),
    alignSelf: 'center',
    paddingHorizontal: space(3),
    paddingVertical: space(1),
    borderRadius: radius.round,
    backgroundColor: colors.controlOnVideo,
  },
  exit: {
    position: 'absolute',
    minWidth: EXIT_WIDTH,
    minHeight: EXIT_HEIGHT,
    paddingHorizontal: space(4),
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: space(2),
    borderRadius: radius.round,
    backgroundColor: colors.controlOnVideo,
  },
  pressed: { opacity: 0.6 },
});
