// One scene of a question's figure (docs/adr/0135) as SVG elements. Every label is an SVG text: a
// figure is never turned into HTML and never goes to a WebView.
import type { Scene, SceneItem, Tone } from '@ig-skool/shared';
import { memo } from 'react';
import Svg, { Circle, G, Path, Text as SvgText } from 'react-native-svg';
import { colors, fonts, type ColorToken } from '../theme';

const TONES: Record<Exclude<Tone, 'none'>, ColorToken> = {
  ink: 'text',
  muted: 'textMuted',
  grid: 'line',
  axis: 'figureRule',
  accent: 'figureAccent',
  second: 'link',
  paper: 'surface',
  fill1: 'figureFill1',
  fill2: 'figureFill2',
  fill3: 'figureFill3',
  fill4: 'figureFill4',
  fill5: 'figureFill5',
};
const paint = (tone: Tone) => (tone === 'none' ? 'none' : colors[TONES[tone]]);

/** Inter's digits and capitals are centred on a line this share of the size above the baseline. */
const MIDDLE = 0.35;
/** The white behind a text that stands on a line, on each side of a letter. */
const HALO = 2;

function Label({ item }: { item: Extract<SceneItem, { t: 'text' }> }) {
  const props = {
    x: item.x,
    y: item.y + item.size * MIDDLE,
    fontSize: item.size,
    fontFamily: item.italic
      ? fonts.interItalic
      : item.weight === 500
        ? fonts.interMedium
        : fonts.inter,
    textAnchor: item.anchor,
    ...(item.turn ? { transform: `rotate(${item.turn} ${item.x} ${item.y})` } : {}),
  } as const;
  const text = (
    <SvgText {...props} fill={paint(item.tone)}>
      {item.text}
    </SvgText>
  );
  if (!item.halo) return text;
  return (
    <G>
      <SvgText
        {...props}
        fill={paint('paper')}
        stroke={paint('paper')}
        strokeWidth={HALO * 2}
        strokeLinejoin="round"
      >
        {item.text}
      </SvgText>
      {text}
    </G>
  );
}

function Item({ item }: { item: SceneItem }) {
  if (item.t === 'text') return <Label item={item} />;
  const look = { stroke: paint(item.stroke), fill: paint(item.fill), strokeWidth: item.w };
  if (item.t === 'disc') return <Circle cx={item.x} cy={item.y} r={item.r} {...look} />;
  return (
    <Path
      d={item.d}
      strokeLinejoin="round"
      {...look}
      {...(item.dash ? { strokeDasharray: item.dash } : {})}
    />
  );
}

/** Drawn at the scene's own size times `scale`: vectors, so sharp at any size. */
export const FigureDrawing = memo(function FigureDrawing({
  scene,
  scale,
}: {
  scene: Scene;
  scale: number;
}) {
  return (
    <Svg
      width={scene.width * scale}
      height={scene.height * scale}
      viewBox={`0 ${scene.top} ${scene.width} ${scene.height}`}
    >
      {scene.items.map((item, i) => (
        <Item key={i} item={item} />
      ))}
    </Svg>
  );
});
