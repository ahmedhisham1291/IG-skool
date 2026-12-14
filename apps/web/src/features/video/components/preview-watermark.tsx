import * as React from 'react';

/**
 * The viewer's name over the preview, by the same rule as the phone app: white letters blended
 * by "difference" take the opposite colour of the frame under them (black over white, white over
 * black, yellow over blue), and a 1px ink ring outside the letters keeps them readable over
 * mid-tones, where the opposite is close to the frame itself. The span's own text is transparent
 * and only sizes the box; it is not a stacking context, so the letters blend with the video.
 */
export function PreviewWatermark({ text }: { text: string }) {
  const id = `wm${React.useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const glyphs = { x: 2, y: '50%', dominantBaseline: 'central' } as const;
  return (
    <span
      aria-hidden
      data-testid="preview-watermark"
      className="pointer-events-none absolute top-3 right-3 px-0.5 text-transparent select-none type-caption"
    >
      {text}
      <svg className="absolute inset-0 h-full w-full overflow-visible">
        <defs>
          {/* Luminance mask: the ring shows outside the letters only. */}
          <mask id={id} maskUnits="userSpaceOnUse" x="-8" y="-8" width="2000" height="200">
            <rect x="-8" y="-8" width="2000" height="200" fill="white" />
            <text {...glyphs} fill="black">
              {text}
            </text>
          </mask>
        </defs>
        <text
          {...glyphs}
          className="fill-none stroke-ink"
          strokeWidth={2}
          strokeLinejoin="round"
          mask={`url(#${id})`}
        >
          {text}
        </text>
      </svg>
      <svg className="absolute inset-0 h-full w-full overflow-visible mix-blend-difference">
        <text {...glyphs} className="fill-on-ink">
          {text}
        </text>
      </svg>
    </span>
  );
}
