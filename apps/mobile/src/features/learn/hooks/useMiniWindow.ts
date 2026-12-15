// Moving and resizing the mini window (docs/adr/0073, W130). The window's place and width are
// animated values on the container: while a finger is down they are set directly, so the window
// follows it without a React render per move. When the finger lifts, the window settles inside
// the allowed area (a short ease, or at once with Reduce Motion) and the place is kept for the
// session. The touches use the plain responder props, so a control drawn over the picture (play,
// close) answers its own taps and never starts a drag: nothing here takes a touch away from it.
import { useLayoutEffect, useState } from 'react';
import {
  Animated,
  Easing,
  type GestureResponderEvent,
  type GestureResponderHandlers,
} from 'react-native';
import { motion, useReducedMotion } from '@/ui';
import {
  endGesture,
  moveGesture,
  startGesture,
  type MiniGesture,
  type Point,
} from '../model/miniGesture';
import {
  cornerPlacement,
  defaultPlacement,
  miniLimits,
  placeFrame,
  placementOf,
  sizePercent,
  stepFrame,
  type MiniBounds,
  type MiniCorner,
  type MiniPlacement,
} from '../model/miniPlace';
import type { MiniFrame } from '../model/miniPlayer';
import type { Size } from '../model/playback';
import { useMiniPlacementStore } from './miniPlacementStore';

/** The container's animated place and width; the height follows from 16:9. */
export interface MiniMotion {
  left: Animated.Value;
  top: Animated.Value;
  width: Animated.Value;
}

export type MiniAction = 'expand' | 'bigger' | 'smaller' | MiniCorner;

/** What the controls over the picture need. */
export interface MiniTouch {
  surface: GestureResponderHandlers;
  handle: GestureResponderHandlers;
  act: (action: MiniAction) => void;
  /** Where the size stands, 0 to 100, for the screen reader. */
  sizePercent: number;
}

function points(event: GestureResponderEvent): Point[] {
  const { touches, pageX, pageY } = event.nativeEvent;
  if (!touches || touches.length === 0) return [{ x: pageX, y: pageY }];
  return touches.map((t) => ({ x: t.pageX, y: t.pageY }));
}

const SAME = 0.5;
function sameFrame(a: MiniFrame | null, b: MiniFrame): boolean {
  return (
    a !== null &&
    Math.abs(a.left - b.left) < SAME &&
    Math.abs(a.top - b.top) < SAME &&
    Math.abs(a.width - b.width) < SAME
  );
}

interface Settings {
  bounds: MiniBounds;
  onTap: () => void;
  reduced: boolean;
  keep: (placement: MiniPlacement) => void;
}

/** The window's touches and place, outside React: the gesture and the frame on screen are kept
 * here between moves, so a move sets the animated values and nothing else. */
function miniController(values: MiniMotion, first: MiniFrame, initial: Settings) {
  let settings = initial;
  let gesture: MiniGesture | null = null;
  let shown = first;

  const show = (next: MiniFrame) => {
    values.left.setValue(next.left);
    values.top.setValue(next.top);
    values.width.setValue(next.width);
  };

  const settle = (next: MiniFrame, from: MiniFrame) => {
    shown = next;
    settings.keep(placementOf(next, settings.bounds));
    if (settings.reduced || sameFrame(from, next)) {
      show(next);
      return;
    }
    const ease = (value: Animated.Value, toValue: number) =>
      Animated.timing(value, {
        toValue,
        duration: motion.press,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: false,
      });
    values.width.setValue(next.width);
    Animated.parallel([ease(values.left, next.left), ease(values.top, next.top)]).start();
  };

  const begin = (kind: 'press' | 'resize') => (event: GestureResponderEvent) => {
    values.left.stopAnimation();
    values.top.stopAnimation();
    show(shown);
    gesture = startGesture(shown, points(event), kind);
  };
  const move = (event: GestureResponderEvent) => {
    if (!gesture) return;
    gesture = moveGesture(gesture, points(event), settings.bounds);
    show(gesture.frame);
  };
  const end = (released: boolean) => () => {
    const done = gesture;
    if (!done) return;
    gesture = null;
    const result = endGesture(done, settings.bounds);
    if (result.tap) {
      if (released) settings.onTap();
      return;
    }
    settle(result.frame, done.frame);
  };
  const handlers = (kind: 'press' | 'resize'): GestureResponderHandlers => ({
    onStartShouldSetResponder: () => true,
    onResponderTerminationRequest: () => false,
    onResponderGrant: begin(kind),
    onResponderMove: move,
    onResponderRelease: end(true),
    onResponderTerminate: end(false),
  });

  return {
    surface: handlers('press'),
    handle: handlers('resize'),
    update: (next: Settings) => {
      settings = next;
    },
    /** The kept place (a new size of the screen re-clamps it) reaches the container, unless a
     * finger is moving it or it is already there or on its way. */
    sync: (frame: MiniFrame) => {
      if (gesture || sameFrame(shown, frame)) return;
      shown = frame;
      show(frame);
    },
    act: (action: MiniAction) => {
      if (action === 'expand') {
        settings.onTap();
        return;
      }
      const { bounds } = settings;
      if (action === 'bigger' || action === 'smaller') {
        const next = stepFrame(shown, action === 'bigger' ? 1 : -1, bounds);
        settle(next, next);
        return;
      }
      settle(placeFrame(cornerPlacement(placementOf(shown, bounds), action), bounds), shown);
    },
  };
}

export function useMiniWindow(
  bounds: MiniBounds,
  area: Size,
  onTap: () => void,
): { frame: MiniFrame; motion: MiniMotion; touch: MiniTouch } {
  const placement = useMiniPlacementStore((s) => s.placement);
  const keep = useMiniPlacementStore((s) => s.setPlacement);
  const reduced = useReducedMotion();
  const frame = placeFrame(placement ?? defaultPlacement(area), bounds);
  const [values] = useState<MiniMotion>(() => ({
    left: new Animated.Value(frame.left),
    top: new Animated.Value(frame.top),
    width: new Animated.Value(frame.width),
  }));
  const [control] = useState(() => miniController(values, frame, { bounds, onTap, reduced, keep }));
  useLayoutEffect(() => {
    control.update({ bounds, onTap, reduced, keep });
    control.sync(frame);
  });

  return {
    frame,
    motion: values,
    touch: {
      surface: control.surface,
      handle: control.handle,
      act: control.act,
      sizePercent: sizePercent(frame.width, miniLimits(bounds)),
    },
  };
}
