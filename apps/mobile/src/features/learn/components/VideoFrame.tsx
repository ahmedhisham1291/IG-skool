// The 16:9 box the lesson video lives in, edge to edge on a phone and centred on the ink band on
// a tablet (no wider than the kit's `mediaMaxWidth`), and what it shows when there is no
// picture yet: a still with the play control, a loading shape, or a message with Retry.
import type { LucideIcon } from 'lucide-react-native';
import { Play } from 'lucide-react-native';
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { strings } from '@/strings';
import {
  Button,
  ErrorDetails,
  Icon,
  Text,
  colors,
  layout,
  radius,
  space,
  useMediaMaxWidth,
  wordsOf,
  type ErrorWords,
} from '@/ui';
import { Watermark } from './Watermark';

export function VideoFrame({ children, testID }: { children: ReactNode; testID?: string }) {
  const maxWidth = useMediaMaxWidth();
  return (
    <View
      style={[styles.frame, { maxWidth }]}
      testID={testID}
      accessibilityLabel={strings.learn.video.label}
    >
      {children}
    </View>
  );
}

export interface VideoMessageProps {
  icon: LucideIcon;
  message: ErrorWords;
  onRetry?: () => void;
  retrying?: boolean;
}

/** A sentence in place of the picture: no video yet, locked, failed (with Retry). */
export function VideoMessage({ icon, message, onRetry, retrying }: VideoMessageProps) {
  return (
    <View style={styles.center} accessibilityLiveRegion="polite">
      <Icon icon={icon} tone="onInkMuted" />
      <Text variant="body" tone="onInkMuted" align="center" style={styles.message}>
        {wordsOf(message)}
      </Text>
      <ErrorDetails error={message} tone="onInkMuted" />
      {onRetry ? (
        <Button
          label={strings.learn.video.retry}
          variant="secondary"
          onInk
          onPress={onRetry}
          loading={retrying}
          style={styles.retry}
        />
      ) : null}
    </View>
  );
}

/** The play control: a fine ring with a play mark, 64 across. */
export function PlayMark({ onPress }: { onPress?: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      accessibilityRole="button"
      accessibilityLabel={strings.learn.video.play}
      style={({ pressed }) => [styles.play, pressed && styles.pressed]}
    >
      <Icon icon={Play} tone="onInk" size={28} />
    </Pressable>
  );
}

export interface VideoStillProps {
  watermark: string;
  /** "3:12 / 8:40" in the corner, as the player shows it. */
  time?: string;
  /** Share played, 0 to 1, drawn as a hairline scrubber. */
  played?: number;
  onPlay?: () => void;
}

/** The video before it plays, and the player's stand-in in the gallery. */
export function VideoStill({ watermark, time, played = 0, onPlay }: VideoStillProps) {
  return (
    <>
      <View style={styles.center}>
        <PlayMark onPress={onPlay} />
      </View>
      <Watermark text={watermark} corner="topLeft" moving={false} />
      {time ? (
        <View style={styles.bottom} pointerEvents="none">
          <Text variant="caption" tone="onInk" tabular>
            {time}
          </Text>
          <View style={styles.track}>
            <View style={[styles.played, { width: `${Math.round(played * 100)}%` }]} />
          </View>
        </View>
      ) : null}
    </>
  );
}

/** The frame while the tokens load: still, no spinner (docs/DESIGN.md, "States"). */
export function VideoLoading() {
  return (
    <View
      style={styles.center}
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={strings.learn.video.loading}
    >
      <View style={styles.ghost} />
    </View>
  );
}

const styles = StyleSheet.create({
  frame: {
    width: '100%',
    alignSelf: 'center',
    aspectRatio: 16 / 9,
    backgroundColor: colors.inkDeep,
    overflow: 'hidden',
  },
  center: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
    gap: space(3),
    padding: space(6),
  },
  message: { maxWidth: 280 },
  retry: { alignSelf: 'center', paddingHorizontal: space(6) },
  play: {
    width: 64,
    height: 64,
    borderRadius: radius.round,
    borderWidth: layout.hairline,
    borderColor: colors.onInkMuted,
    alignItems: 'center',
    justifyContent: 'center',
    paddingLeft: 3,
  },
  pressed: { opacity: 0.6 },
  ghost: {
    width: 64,
    height: 64,
    borderRadius: radius.round,
    borderWidth: layout.hairline,
    borderColor: colors.onInkLine,
  },
  bottom: {
    position: 'absolute',
    left: space(4),
    right: space(4),
    bottom: space(3),
    gap: space(2),
  },
  track: { height: 2, backgroundColor: colors.onInkLine, borderRadius: radius.round },
  played: { height: 2, backgroundColor: colors.brass, borderRadius: radius.round },
});
