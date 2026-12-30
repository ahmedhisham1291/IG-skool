// A question's figure alone on the screen, as large as fits, with buttons that enlarge it up to three
// times and scrolling in both directions. It is drawn again at each size, so it stays sharp.
import { CHECK_WIDTH, type DrawnFigure } from '@ig-skool/shared';
import type { LucideIcon } from 'lucide-react-native';
import { Minus, Plus } from '@/ui/icons';
import { useContext, useMemo, useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { strings } from '../../strings';
import { colors, layout, radius, space } from '../theme';
import { FigureDrawing } from './FigureDrawing';
import { drawSafely, FigureAside, FigureNotice } from './FigureParts';
import { HeaderButton } from './HeaderButton';
import { Icon } from './Icon';
import { Text } from './Text';

const words = strings.kit.figure;
const ZOOMS = [1, 1.5, 2, 3] as const;
const MARGIN = space(4);
const HEADER = layout.tapTarget + 2 * space(2);

interface ZoomButtonProps {
  icon: LucideIcon;
  label: string;
  onPress: () => void;
  disabled: boolean;
}

function ZoomButton({ icon, label, onPress, disabled }: ZoomButtonProps) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      style={({ pressed }) => [styles.zoom, (pressed || disabled) && styles.dimmed]}
    >
      <Icon icon={icon} />
    </Pressable>
  );
}

export interface FigureFullScreenProps {
  figure: DrawnFigure;
  onClose: () => void;
}

/** Its own component, so that a ticking timer redraws the header alone. */
const Aside = () => useContext(FigureAside);

/** The page itself; the gallery shows it without the modal. */
export function FigurePage({ figure, onClose }: FigureFullScreenProps) {
  const insets = useSafeAreaInsets();
  const window = useWindowDimensions();
  const [step, setStep] = useState(0);
  const drawn = useMemo(
    () => drawSafely(figure, CHECK_WIDTH, window.fontScale || 1),
    [figure, window.fontScale],
  );
  const room = {
    width: window.width - insets.left - insets.right - 2 * MARGIN,
    height: window.height - insets.top - insets.bottom - HEADER - 2 * MARGIN,
  };
  const zoom = ZOOMS[step] ?? 1;
  return (
    <View
      testID="figure-full-screen"
      accessibilityViewIsModal
      style={[
        styles.root,
        { paddingTop: insets.top, paddingLeft: insets.left, paddingRight: insets.right },
      ]}
    >
      <View style={styles.header}>
        <HeaderButton kind="close" onPress={onClose} />
        <Text variant="button" accessibilityRole="header" numberOfLines={1} style={styles.flex}>
          {words.title}
        </Text>
        <Aside />
        <ZoomButton
          icon={Minus}
          label={words.zoomOut}
          disabled={!drawn || step === 0}
          onPress={() => setStep(step - 1)}
        />
        <ZoomButton
          icon={Plus}
          label={words.zoomIn}
          disabled={!drawn || step === ZOOMS.length - 1}
          onPress={() => setStep(step + 1)}
        />
      </View>
      {drawn ? (
        <ScrollView
          style={styles.flex}
          contentContainerStyle={[styles.grow, { paddingBottom: insets.bottom }]}
        >
          <ScrollView horizontal contentContainerStyle={styles.grow}>
            <View
              accessible
              accessibilityRole="image"
              accessibilityLabel={drawn.label}
              style={styles.panels}
            >
              {drawn.panels.map(({ label: name, scene }, i) => {
                const fit = Math.min(room.width / scene.width, room.height / scene.height);
                return (
                  <View key={name ?? i} style={styles.panel}>
                    {name ? <Text variant="heading">{name}</Text> : null}
                    <FigureDrawing scene={scene} scale={fit * zoom} />
                  </View>
                );
              })}
            </View>
          </ScrollView>
        </ScrollView>
      ) : (
        <View style={styles.failed}>
          <FigureNotice message={words.failed} />
        </View>
      )}
    </View>
  );
}

export function FigureFullScreen(props: FigureFullScreenProps) {
  return (
    <Modal
      visible
      animationType="fade"
      onRequestClose={props.onClose}
      supportedOrientations={['portrait', 'landscape']}
    >
      <FigurePage {...props} />
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.surface },
  flex: { flex: 1 },
  header: {
    height: HEADER,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space(2),
    paddingHorizontal: MARGIN,
    borderBottomWidth: layout.hairline,
    borderBottomColor: colors.line,
  },
  zoom: {
    width: layout.tapTarget,
    height: layout.tapTarget,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: layout.hairline,
    borderColor: colors.line,
    borderRadius: radius.control,
  },
  dimmed: { opacity: 0.4 },
  grow: { flexGrow: 1 },
  panels: {
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: space(6),
    padding: MARGIN,
  },
  panel: { gap: space(2) },
  failed: { padding: MARGIN },
});
