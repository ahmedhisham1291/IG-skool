// The controls over the mini player (docs/adr/0073, W130). The picture itself is the touch
// surface: a tap brings the video back into the page, a drag moves the window, a pinch changes its
// size. Play or pause sits at the bottom left, close at the top right: each a 44-point target
// around a small ink disc with a white ring, like the full-screen close button, so it shows over
// light and dark pictures. The top left corner is the resize handle: a 44-point target drawn as
// a quiet corner bracket that follows the window's rounded corner. The screen reader gets the
// same: actions to move the window to a corner, and the handle as an adjustable size.
import { Pause, Play, X } from 'lucide-react-native';
import type { LucideIcon } from 'lucide-react-native';
import {
  Pressable,
  StyleSheet,
  View,
  type AccessibilityActionEvent,
  type GestureResponderHandlers,
} from 'react-native';
import { strings } from '@/strings';
import { Icon, colors, radius } from '@/ui';
import type { MiniAction, MiniTouch } from '../hooks/useMiniWindow';
import { CLOSE_RING } from '../model/fullscreen';
import { MINI_CONTROL } from '../model/miniPlayer';

export interface MiniControlsProps {
  playing: boolean;
  onToggle: () => void;
  onClose: () => void;
  touch: MiniTouch;
}

const DISC = 32;
/** The bracket's stroke: an ink band with a white line inside, seen on any picture. */
const BAND = 4;
const LINE = 2;
const INSET = 2;
/** The bracket's arms run 18 points along the two edges; they stay within BAND + INSET of the
 * edges, so the username, 12 points in from both, is clear of them (MINI_HANDLE_MARK). */
const MARK = 18;
/** The white line sits in the middle of the ink band. */
const EDGE = (BAND - LINE) / 2;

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

const words = strings.learn.video.mini;

const SURFACE_ACTIONS = [
  { name: 'activate', label: words.expand },
  { name: 'topLeft', label: words.topLeft },
  { name: 'topRight', label: words.topRight },
  { name: 'bottomLeft', label: words.bottomLeft },
  { name: 'bottomRight', label: words.bottomRight },
];
const HANDLE_ACTIONS = [{ name: 'increment' }, { name: 'decrement' }];

const FROM_SCREEN_READER: Record<string, MiniAction> = {
  activate: 'expand',
  increment: 'bigger',
  decrement: 'smaller',
  topLeft: 'topLeft',
  topRight: 'topRight',
  bottomLeft: 'bottomLeft',
  bottomRight: 'bottomRight',
};

/** The screen reader's action, as the window's own. */
export function miniActionOf(name: string): MiniAction | null {
  return FROM_SCREEN_READER[name] ?? null;
}

function Handle({ touch }: { touch: MiniTouch }) {
  const handlers: GestureResponderHandlers = touch.handle;
  return (
    <View
      {...handlers}
      accessible
      accessibilityRole="adjustable"
      accessibilityLabel={words.resize}
      accessibilityHint={words.resizeHint}
      accessibilityValue={{ min: 0, max: 100, now: touch.sizePercent }}
      accessibilityActions={HANDLE_ACTIONS}
      onAccessibilityAction={(e: AccessibilityActionEvent) => run(touch, e)}
      style={[styles.target, styles.topLeft]}
      testID="mini-resize"
    >
      <View style={styles.band}>
        <View style={styles.line} />
      </View>
    </View>
  );
}

function run(touch: MiniTouch, event: AccessibilityActionEvent) {
  const action = miniActionOf(event.nativeEvent.actionName);
  if (action) touch.act(action);
}

export function MiniControls({ playing, onToggle, onClose, touch }: MiniControlsProps) {
  return (
    <View style={StyleSheet.absoluteFill}>
      <View
        {...touch.surface}
        accessible
        accessibilityRole="button"
        accessibilityLabel={words.expand}
        accessibilityHint={words.moveHint}
        accessibilityActions={SURFACE_ACTIONS}
        onAccessibilityAction={(e: AccessibilityActionEvent) => run(touch, e)}
        style={StyleSheet.absoluteFill}
        testID="mini-surface"
      />
      <Handle touch={touch} />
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
  topLeft: { top: 0, left: 0, alignItems: 'flex-start', justifyContent: 'flex-start' },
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
  // A corner bracket that follows the window's rounded corner.
  band: {
    marginLeft: INSET,
    marginTop: INSET,
    width: MARK,
    height: MARK,
    borderTopLeftRadius: radius.control - INSET,
    borderTopWidth: BAND,
    borderLeftWidth: BAND,
    borderColor: colors.controlOnVideo,
  },
  line: {
    position: 'absolute',
    left: EDGE - BAND,
    top: EDGE - BAND,
    width: MARK - EDGE,
    height: MARK - EDGE,
    borderTopLeftRadius: radius.control - INSET - EDGE,
    borderTopWidth: LINE,
    borderLeftWidth: LINE,
    borderColor: colors.onInk,
  },
  pressed: { opacity: 0.6 },
});
