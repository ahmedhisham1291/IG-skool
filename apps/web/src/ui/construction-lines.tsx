import { cn } from '@/lib/utils';

// Faint construction lines for ink surfaces that lead a screen (docs/DESIGN.md): circles and
// tangents, 1 point, white at 6%. Never on light surfaces. Purely decorative.

function ConstructionLines({ className }: { className?: string }) {
  const line = {
    fill: 'none',
    stroke: 'white',
    strokeOpacity: 0.06,
    strokeWidth: 1,
    vectorEffect: 'non-scaling-stroke' as const,
  };
  return (
    <svg
      aria-hidden
      focusable="false"
      viewBox="0 0 600 800"
      preserveAspectRatio="xMidYMid slice"
      className={cn('pointer-events-none absolute inset-0 h-full w-full', className)}
    >
      {/* Two circles, as if set out with a compass */}
      <circle cx="430" cy="250" r="250" {...line} />
      <circle cx="430" cy="250" r="160" {...line} />
      <circle cx="170" cy="610" r="120" {...line} />
      {/* Tangents and the line of centres */}
      <line x1="0" y1="500" x2="600" y2="500" {...line} />
      <line x1="50" y1="0" x2="50" y2="800" {...line} />
      <line x1="430" y1="250" x2="170" y2="610" {...line} />
      <line x1="0" y1="730" x2="600" y2="730" {...line} />
      {/* Centre marks */}
      <path d="M422 250h16M430 242v16M162 610h16M170 602v16" {...line} />
      {/* An arc swung from the lower centre */}
      <path d="M 170 330 A 280 280 0 0 1 450 610" {...line} />
    </svg>
  );
}

export { ConstructionLines };
