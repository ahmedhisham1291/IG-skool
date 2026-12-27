// What a figure in its column and a figure full screen share: the drawing that never throws, the line
// of words in its place, and the slot for something that must stay in view, such as the exam timer.
import { describeFigure, fitFigure, type DrawnFigure } from '@ig-skool/shared';
import { ImageOff } from 'lucide-react-native';
import { createContext, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { logger } from '@/lib/logger';
import { colors, layout, radius, space } from '../theme';
import { Icon } from './Icon';
import { Text } from './Text';

/** Shown in the header of every full-screen figure below it: the exam's timer. */
export const FigureAside = createContext<ReactNode>(null);

/** The drawing and its words, or null when this figure cannot be drawn: an exam never stops for it. */
export function drawSafely(figure: DrawnFigure, column: number, fontScale: number) {
  try {
    return { ...fitFigure(figure, column, fontScale), label: describeFigure(figure) };
  } catch (error) {
    logger.error('figure.draw_failed', { name: error instanceof Error ? error.name : 'unknown' });
    return null;
  }
}

export function FigureNotice({ message, testID }: { message: string; testID?: string }) {
  return (
    <View testID={testID} style={styles.notice} accessible accessibilityLabel={message}>
      <Icon icon={ImageOff} tone="textMuted" size={20} />
      <Text variant="body" tone="textMuted" style={styles.flex}>
        {message}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  notice: {
    minHeight: layout.tapTarget,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space(3),
    paddingHorizontal: space(4),
    paddingVertical: space(3),
    borderWidth: layout.hairline,
    borderColor: colors.line,
    borderRadius: radius.control,
  },
});
