'use client';

import * as React from 'react';
import {
  CHECK_WIDTH,
  describeFigure,
  fitFigure,
  type ClientFigure,
  type DrawnFigure,
  type Scene,
  type SceneItem,
  type Tone,
} from '@ig-skool/shared';
import { Expand } from 'lucide-react';

import { logger } from '@/lib/logger';
import { cn } from '@/lib/utils';
import { strings } from '@/strings';
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from './dialog';

// A question's figure (docs/adr/0135), drawn from data as SVG elements by the shared drawing
// function. Every label is an SVG text: nothing of a figure is ever read as HTML.

const FILL: Record<Tone, string> = {
  ink: 'fill-ink',
  muted: 'fill-text-muted',
  grid: 'fill-line',
  axis: 'fill-figure-rule',
  accent: 'fill-figure-accent',
  second: 'fill-sky-deep',
  paper: 'fill-surface',
  fill1: 'fill-figure-fill-1',
  fill2: 'fill-figure-fill-2',
  fill3: 'fill-figure-fill-3',
  fill4: 'fill-figure-fill-4',
  fill5: 'fill-figure-fill-5',
  none: 'fill-none',
};
const STROKE: Record<Tone, string> = {
  ink: 'stroke-ink',
  muted: 'stroke-text-muted',
  grid: 'stroke-line',
  axis: 'stroke-figure-rule',
  accent: 'stroke-figure-accent',
  second: 'stroke-sky-deep',
  paper: 'stroke-surface',
  fill1: 'stroke-figure-fill-1',
  fill2: 'stroke-figure-fill-2',
  fill3: 'stroke-figure-fill-3',
  fill4: 'stroke-figure-fill-4',
  fill5: 'stroke-figure-fill-5',
  none: 'stroke-none',
};

/** Inter's digits and capitals are centred on a line this share of the size above the baseline. */
const MIDDLE = 0.35;

function Item({ item }: { item: SceneItem }) {
  if (item.t === 'text') {
    return (
      <text
        x={item.x}
        y={item.y + item.size * MIDDLE}
        fontSize={item.size}
        fontWeight={item.weight}
        fontStyle={item.italic ? 'italic' : undefined}
        textAnchor={item.anchor}
        transform={item.turn ? `rotate(${item.turn} ${item.x} ${item.y})` : undefined}
        // The white behind a text that stands on a line is painted under its letters.
        paintOrder="stroke"
        strokeWidth={item.halo ? 4 : undefined}
        strokeLinejoin="round"
        className={cn('font-sans', FILL[item.tone], item.halo ? 'stroke-surface' : 'stroke-none')}
      >
        {item.text}
      </text>
    );
  }
  const className = cn(FILL[item.fill], STROKE[item.stroke]);
  if (item.t === 'disc')
    return <circle cx={item.x} cy={item.y} r={item.r} strokeWidth={item.w} className={className} />;
  return (
    <path
      d={item.d}
      strokeWidth={item.w}
      strokeDasharray={item.dash}
      strokeLinejoin="round"
      className={className}
    />
  );
}

function FigureDrawing({
  scene,
  scale,
  className,
}: {
  scene: Scene;
  scale: number;
  className?: string;
}) {
  return (
    <svg
      width={scene.width * scale}
      height={scene.height * scale}
      viewBox={`0 ${scene.top} ${scene.width} ${scene.height}`}
      className={className}
      aria-hidden
    >
      {scene.items.map((item, i) => (
        <Item key={i} item={item} />
      ))}
    </svg>
  );
}

/** The drawing and its words, or null when this figure cannot be drawn. */
function draw(figure: DrawnFigure, column: number, fontScale: number) {
  try {
    return { ...fitFigure(figure, column, fontScale), label: describeFigure(figure) };
  } catch (error) {
    logger.error('figure.draw_failed', { name: error instanceof Error ? error.name : 'unknown' });
    return null;
  }
}

/** The width of the column and the browser's text size, once the page is laid out. */
function useColumn(ref: React.RefObject<HTMLElement | null>) {
  const [column, setColumn] = React.useState({ width: CHECK_WIDTH, fontScale: 1 });
  React.useEffect(() => {
    const element = ref.current;
    if (!element || typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(([entry]) => {
      if (!entry) return;
      const root = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
      setColumn({ width: Math.floor(entry.contentRect.width), fontScale: root / 16 });
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, [ref]);
  return column;
}

function FigureNotice({ children }: { children: string }) {
  return (
    <p className="rounded-control border border-line px-4 py-3 text-text-muted type-body">
      {children}
    </p>
  );
}

/** A figure in the width of its column; a press opens it large. */
function Figure({ figure }: { figure: ClientFigure }) {
  if ('unknown' in figure) return <FigureNotice>{strings.ui.figure.update}</FigureNotice>;
  return <DrawnPicture figure={figure} />;
}

function DrawnPicture({ figure }: { figure: DrawnFigure }) {
  const t = strings.ui.figure;
  const ref = React.useRef<HTMLDivElement>(null);
  const { width, fontScale } = useColumn(ref);
  const drawn = React.useMemo(() => draw(figure, width, fontScale), [figure, width, fontScale]);
  if (!drawn) return <FigureNotice>{t.failed}</FigureNotice>;
  const { panels, columns, scale, label } = drawn;
  return (
    <Dialog>
      <div className="relative w-full max-w-[560px] rounded-card border border-line bg-surface p-4 pb-8">
        <div
          ref={ref}
          role="img"
          aria-label={label}
          className={cn('flex w-full gap-4', columns === 2 ? 'flex-row' : 'flex-col items-center')}
        >
          {panels.map((panel, i) => (
            <div key={panel.label ?? i} className="flex flex-col gap-1">
              {panel.label ? <span className="text-ink type-label">{panel.label}</span> : null}
              <FigureDrawing scene={panel.scene} scale={scale} />
            </div>
          ))}
        </div>
        {/* Over the whole card, so that a press anywhere on the picture opens it. */}
        <DialogTrigger
          aria-label={t.open}
          className="absolute inset-0 flex cursor-zoom-in items-end justify-end rounded-card p-4"
        >
          <Expand className="size-4 text-text-muted" strokeWidth={1.5} aria-hidden />
        </DialogTrigger>
      </div>
      <DialogContent
        aria-describedby={undefined}
        className="max-h-[calc(100%-48px)] max-w-[960px] overflow-y-auto"
      >
        <DialogTitle>{t.title}</DialogTitle>
        <div role="img" aria-label={label} className="mt-6 flex flex-col gap-6">
          {panels.map((panel, i) => (
            <div key={panel.label ?? i} className="flex flex-col gap-2">
              {panel.label ? <span className="text-ink type-heading">{panel.label}</span> : null}
              <FigureDrawing
                scene={panel.scene}
                scale={scale}
                className="h-auto max-h-[70vh] w-full"
              />
            </div>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}

export { Figure };
