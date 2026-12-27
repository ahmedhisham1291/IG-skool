// A question's figure, drawn from data by the shared drawing function (docs/adr/0135). It is as wide
// as its column, follows the device text size, and opens full screen on a tap. A screen reader gets
// the description that the drawn form gives, so it never says more than the picture shows.
import { describeFigure, fitFigure, type ClientFigure, type DrawnFigure } from '@ig-skool/shared';
import { Expand, ImageOff } from 'lucide-react-native';
import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import { logger } from '@/lib/logger';
import { strings } from '../../strings';
import { colors, layout, radius, space } from '../theme';
import { FigureDrawing } from './FigureDrawing';
import { FigureFullScreen } from './FigureFullScreen';
import { Icon } from './Icon';
import { Text } from './Text';

const words = strings.kit.figure;
/** The frame reaches this far into the screen's side padding, so the drawing has the whole column. */
const BLEED = space(3);

export interface FigureProps {
  figure: ClientFigure;
  /** Inside a card the figure has no frame of its own. */
  framed?: boolean;
  testID?: string;
}

/** The drawing and its words, or null when this figure cannot be drawn: an exam never stops for it. */
function draw(figure: DrawnFigure, column: number, fontScale: number) {
  try {
    return { ...fitFigure(figure, column, fontScale), label: describeFigure(figure) };
  } catch (error) {
    logger.error('figure.draw_failed', { name: error instanceof Error ? error.name : 'unknown' });
    return null;
  }
}

function FigureNotice({ message, testID }: { message: string; testID?: string }) {
  return (
    <View testID={testID} style={styles.notice} accessible accessibilityLabel={message}>
      <Icon icon={ImageOff} tone="textMuted" size={20} />
      <Text variant="body" tone="textMuted" style={styles.flex}>
        {message}
      </Text>
    </View>
  );
}

export function Figure({ figure, framed = true, testID }: FigureProps) {
  if ('unknown' in figure) return <FigureNotice message={words.update} testID={testID} />;
  return <DrawnPicture figure={figure} framed={framed} testID={testID} />;
}

function DrawnPicture({
  figure,
  framed,
  testID,
}: {
  figure: DrawnFigure;
  framed: boolean;
  testID?: string;
}) {
  const window = useWindowDimensions();
  // The column on a phone, until the layout says how wide it is.
  const [column, setColumn] = useState(
    Math.min(window.width, layout.maxContentWidth) - 2 * layout.screenPadding,
  );
  const [open, setOpen] = useState(false);
  const drawn = useMemo(
    () => draw(figure, column, window.fontScale || 1),
    [figure, column, window.fontScale],
  );
  if (!drawn) return <FigureNotice message={words.failed} testID={testID} />;
  return (
    <>
      <Pressable
        testID={testID}
        onPress={() => setOpen(true)}
        accessibilityRole="imagebutton"
        accessibilityLabel={drawn.label}
        accessibilityHint={words.open}
        style={({ pressed }) => [styles.bleed, framed && styles.frame, pressed && styles.pressed]}
      >
        <View
          onLayout={(e) => setColumn(Math.floor(e.nativeEvent.layout.width))}
          style={[styles.panels, drawn.columns === 2 && styles.sideBySide]}
        >
          {drawn.panels.map((panel, i) => (
            <View key={panel.label ?? i} style={styles.panel}>
              {panel.label ? <Text variant="label">{panel.label}</Text> : null}
              <FigureDrawing scene={panel.scene} scale={drawn.scale} />
            </View>
          ))}
        </View>
        <View style={styles.expand}>
          <Icon icon={Expand} tone="textMuted" size={16} />
        </View>
      </Pressable>
      {open ? (
        <FigureFullScreen figure={figure} label={drawn.label} onClose={() => setOpen(false)} />
      ) : null}
    </>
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
  bleed: { marginHorizontal: -BLEED },
  frame: {
    paddingHorizontal: BLEED - layout.hairline,
    paddingTop: space(3),
    borderWidth: layout.hairline,
    borderColor: colors.line,
    borderRadius: radius.card,
    backgroundColor: colors.surface,
  },
  pressed: { opacity: 0.8 },
  panels: { gap: space(4), alignItems: 'center' },
  sideBySide: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'flex-start' },
  panel: { gap: space(1), alignItems: 'flex-start' },
  expand: { alignSelf: 'flex-end', padding: space(2) },
});
