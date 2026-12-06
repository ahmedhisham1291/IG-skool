import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Line } from 'react-native-svg';
import { colors } from '../theme';

export interface ConstructionLinesProps {
  /** Where the compass point sits: the drawing leans to that side. */
  align?: 'right' | 'left';
}

/**
 * Faint construction lines (circles and tangents, 1 point, white at 6%) for ink surfaces that
 * lead a screen. Never on light surfaces.
 */
export function ConstructionLines({ align = 'right' }: ConstructionLinesProps) {
  const stroke = colors.construction;
  return (
    <View
      style={StyleSheet.absoluteFill}
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      <Svg
        width="100%"
        height="100%"
        viewBox="0 0 400 260"
        preserveAspectRatio={align === 'right' ? 'xMaxYMid slice' : 'xMinYMid slice'}
        style={align === 'left' ? styles.mirror : undefined}
      >
        <Circle
          cx={330}
          cy={70}
          r={150}
          stroke={stroke}
          strokeWidth={1}
          vectorEffect="non-scaling-stroke"
          fill="none"
        />
        <Circle
          cx={330}
          cy={70}
          r={96}
          stroke={stroke}
          strokeWidth={1}
          vectorEffect="non-scaling-stroke"
          fill="none"
        />
        <Circle
          cx={426}
          cy={70}
          r={96}
          stroke={stroke}
          strokeWidth={1}
          vectorEffect="non-scaling-stroke"
          fill="none"
        />
        <Line
          x1={0}
          y1={220}
          x2={400}
          y2={220}
          stroke={stroke}
          strokeWidth={1}
          vectorEffect="non-scaling-stroke"
        />
        <Line
          x1={180}
          y1={-40}
          x2={180}
          y2={300}
          stroke={stroke}
          strokeWidth={1}
          vectorEffect="non-scaling-stroke"
        />
        <Line
          x1={92}
          y1={300}
          x2={420}
          y2={-28}
          stroke={stroke}
          strokeWidth={1}
          vectorEffect="non-scaling-stroke"
        />
        <Circle cx={330} cy={70} r={1.5} fill={stroke} />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  mirror: { transform: [{ scaleX: -1 }] },
});
