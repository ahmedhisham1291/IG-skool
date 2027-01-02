// Finds the place of a step: scrolls its screen there, waits for it to settle and measures it against the
// tour's own layer, so that no status bar or window offset can move the light.
import { useEffect, useState, type RefObject } from 'react';
import type { ViewInstance } from 'react-native';
import { findTourTarget } from '@/ui';
import { lit, type Frame, type Rect } from '../model/place';
import type { TourStep } from '../model/tours';

/** Time for a scroll without animation to be drawn. */
const SETTLE_MS = 90;
/** A place that does not answer is not waited for: the step then shows without a light. */
const MEASURE_MS = 300;

function measure(node: ViewInstance | null): Promise<Rect | null> {
  return new Promise((resolve) => {
    if (!node) return resolve(null);
    const timer = setTimeout(() => resolve(null), MEASURE_MS);
    node.measureInWindow((x, y, width, height) => {
      clearTimeout(timer);
      resolve({ x, y, width, height });
    });
  });
}

export interface Spot {
  index: number;
  hole: Rect | null;
}

/** The step to show and its light; the step before stays until the new one is measured. */
export function useSpot(
  steps: readonly TourStep[],
  index: number,
  layer: RefObject<ViewInstance | null>,
  frame: Frame,
): Spot | null {
  const [spot, setSpot] = useState<Spot | null>(null);
  const { width, height, top, bottom } = frame;
  useEffect(() => {
    let live = true;
    const id = steps[index]?.target;
    const target = id ? findTourTarget(id) : undefined;
    target?.scroll('here');
    const timer = setTimeout(
      async () => {
        const [place, base] = target
          ? await Promise.all([measure(target.node()), measure(layer.current)])
          : [null, null];
        if (!live) return;
        const hole =
          target && place && base
            ? lit({ ...place, x: place.x - base.x, y: place.y - base.y }, target.grow, {
                width,
                height,
                top,
                bottom,
              })
            : null;
        setSpot({ index, hole });
      },
      target ? SETTLE_MS : 0,
    );
    return () => {
      live = false;
      clearTimeout(timer);
      target?.scroll('free');
    };
  }, [steps, index, layer, width, height, top, bottom]);
  return spot;
}
