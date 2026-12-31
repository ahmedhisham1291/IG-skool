// A chapter certificate, drawn as one picture so that it can be sent as an image. It is a printed
// thing: the same light colours in both themes.
import type { Ref } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Line, Path, Rect, Text as SvgText } from 'react-native-svg';
import { strings } from '@/strings';
import { fonts, palette, radius } from '@/ui';
import { formatFullDay, formatPercent } from '@/lib/format';
import { linesOf, type CertificateData } from '../model/certificate';

const words = strings.rewards.certificate;
const WIDTH = 1200;
const HEIGHT = 850;
const MIDDLE = WIDTH / 2;

export interface CertificateProps {
  data: CertificateData;
  ref?: Ref<Svg>;
}

export function Certificate({ data, ref }: CertificateProps) {
  const chapter = linesOf(data.chapter, 36).slice(0, 2);
  const below = 470 + chapter.length * 62;
  const line = (y: number, size: number, text: string, colour: string, font: string) => (
    <SvgText
      key={y}
      x={MIDDLE}
      y={y}
      fontSize={size}
      fontFamily={font}
      fill={colour}
      textAnchor="middle"
    >
      {text}
    </SvgText>
  );
  return (
    <View
      style={styles.frame}
      accessible
      accessibilityRole="image"
      accessibilityLabel={words.spoken(data.name, data.chapter)}
    >
      <Svg ref={ref} width="100%" height="100%" viewBox={`0 0 ${WIDTH} ${HEIGHT}`}>
        <Rect width={WIDTH} height={HEIGHT} fill={palette.surface} />
        <Rect
          x={36}
          y={36}
          width={WIDTH - 72}
          height={HEIGHT - 72}
          rx={28}
          fill="none"
          stroke={palette.brass}
          strokeWidth={3}
        />
        {/* The arc of the app with the point at its end, closed: the chapter is whole. */}
        <Circle cx={MIDDLE} cy={140} r={44} fill="none" stroke={palette.brass} strokeWidth={6} />
        <Circle cx={MIDDLE} cy={96} r={9} fill={palette.brass} />
        <Path
          d={`M ${MIDDLE - 18} 141 l 13 13 l 24 -27`}
          fill="none"
          stroke={palette.ink}
          strokeWidth={6}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {line(244, 34, words.title, palette.brassDeep, fonts.jost)}
        {line(346, 78, data.name, palette.ink, fonts.jost)}
        <Line
          x1={MIDDLE - 170}
          x2={MIDDLE + 170}
          y1={382}
          y2={382}
          stroke={palette.line}
          strokeWidth={2}
        />
        {line(438, 30, words.finished, palette.textMuted, fonts.inter)}
        {chapter.map((text, i) => line(506 + i * 62, 50, text, palette.ink, fonts.jost))}
        {data.book ? line(below + 22, 30, data.book, palette.textMuted, fonts.inter) : null}
        {data.examPct !== null
          ? line(
              below + 76,
              30,
              words.exam(formatPercent(data.examPct)),
              palette.ink,
              fonts.interMedium,
            )
          : null}
        {line(
          HEIGHT - 78,
          26,
          words.foot(strings.appName, formatFullDay(data.finishedAt)),
          palette.textMuted,
          fonts.inter,
        )}
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  frame: {
    width: '100%',
    aspectRatio: WIDTH / HEIGHT,
    borderRadius: radius.control,
    overflow: 'hidden',
  },
});
