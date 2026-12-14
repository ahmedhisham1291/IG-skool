'use client';

import { WATERMARK_MOVE_MS, nextWatermarkCorner, type WatermarkCorner } from '@ig-skool/shared';
import * as React from 'react';

/** Each corner, inside the video: 12px in, and the bottom ones above the browser's control bar
 * and the captions burnt into the bottom tenth of the lesson video. */
const PLACE: Record<WatermarkCorner, string> = {
  topLeft: 'top-3 left-3',
  topRight: 'top-3 right-3',
  bottomLeft: 'bottom-[calc(max(10%,44px)+12px)] left-3',
  bottomRight: 'bottom-[calc(max(10%,44px)+12px)] right-3',
};

/**
 * The viewer's name over the preview, as the phone app shows it: one plain line of small,
 * regular, faint grey text in a corner, moving to another corner at random every 10 seconds.
 */
export function PreviewWatermark({
  text,
  random = Math.random,
}: {
  text: string;
  random?: () => number;
}) {
  const [corner, setCorner] = React.useState<WatermarkCorner>(() =>
    nextWatermarkCorner(null, random),
  );
  React.useEffect(() => {
    const timer = setInterval(
      () => setCorner((c) => nextWatermarkCorner(c, random)),
      WATERMARK_MOVE_MS,
    );
    return () => clearInterval(timer);
  }, [random]);
  return (
    <span
      aria-hidden
      data-testid="preview-watermark"
      data-corner={corner}
      className={`pointer-events-none absolute max-w-[calc(100%-24px)] truncate font-sans text-[11px] leading-[14px] font-normal text-watermark select-none ${PLACE[corner]}`}
    >
      {text}
    </span>
  );
}
