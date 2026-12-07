import type { ReactNode } from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { strings } from '../../strings';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { colors, elevation, layout, radius, space } from '../theme';
import { Text } from './Text';

export interface SheetProps {
  visible: boolean;
  onClose: () => void;
  title: string;
  /** One sentence under the title. */
  description?: string;
  children?: ReactNode;
}

/** A bottom sheet for a short task or a confirmation. Closes on the scrim and on back. */
export function Sheet({ visible, onClose, title, description, children }: SheetProps) {
  const insets = useSafeAreaInsets();
  // Reduce Motion turns the slide into a cross-fade (docs/DESIGN.md, Motion and touch).
  const reduced = useReducedMotion();
  return (
    <Modal
      visible={visible}
      transparent
      animationType={reduced ? 'fade' : 'slide'}
      onRequestClose={onClose}
      testID="sheet"
    >
      <View style={styles.root}>
        <Pressable
          style={styles.scrim}
          onPress={onClose}
          accessibilityRole="button"
          accessibilityLabel={strings.kit.close}
        />
        <View
          style={[styles.sheet, { paddingBottom: Math.max(insets.bottom, space(6)) }]}
          accessibilityViewIsModal
        >
          <View style={styles.grabber} />
          <View style={styles.head}>
            <Text variant="heading">{title}</Text>
            {description ? (
              <Text variant="body" tone="textMuted">
                {description}
              </Text>
            ) : null}
          </View>
          {children}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, justifyContent: 'flex-end' },
  scrim: { ...StyleSheet.absoluteFill, backgroundColor: colors.scrim },
  sheet: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: radius.sheet,
    borderTopRightRadius: radius.sheet,
    paddingHorizontal: layout.screenPadding,
    paddingTop: space(3),
    gap: space(6),
    width: '100%',
    maxWidth: layout.maxContentWidth + 2 * layout.screenPadding,
    alignSelf: 'center',
    ...elevation,
  },
  grabber: {
    alignSelf: 'center',
    width: 36,
    height: 4,
    borderRadius: radius.round,
    backgroundColor: colors.line,
  },
  head: { gap: space(2) },
});
