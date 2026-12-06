import { StatusBar } from 'expo-status-bar';
import { ChevronLeft } from 'lucide-react-native';
import type { ReactNode } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { strings } from '../../strings';
import { colors, layout, radius, space } from '../theme';
import { Icon } from './Icon';
import { Text } from './Text';

export interface ScreenProps {
  children?: ReactNode;
  /** The large title at the top left. */
  title?: string;
  /** One sentence under the title. */
  subtitle?: string;
  /** Shows a back control at the top. */
  onBack?: () => void;
  /** An ink block that leads the screen, edge to edge under the status bar. */
  hero?: ReactNode;
  /** Pinned under the content and above the keyboard: the screen's primary action. */
  footer?: ReactNode;
  /** Long content scrolls; set false for screens that lay themselves out. */
  scroll?: boolean;
  testID?: string;
}

/** Every screen: paper background, 24 side padding, a title at the top left, one next step. */
export function Screen({
  children,
  title,
  subtitle,
  onBack,
  hero,
  footer,
  scroll = true,
  testID,
}: ScreenProps) {
  const insets = useSafeAreaInsets();
  const top = hero ? 0 : insets.top;
  const head =
    onBack || title ? (
      <View style={styles.head}>
        {onBack ? (
          <Pressable
            onPress={onBack}
            accessibilityRole="button"
            accessibilityLabel={strings.kit.back}
            style={({ pressed }) => [styles.back, pressed && styles.pressed]}
            hitSlop={4}
          >
            <Icon icon={ChevronLeft} />
          </Pressable>
        ) : null}
        {title ? (
          <View style={styles.titles}>
            <Text variant="title">{title}</Text>
            {subtitle ? (
              <Text variant="bodyLarge" tone="textMuted">
                {subtitle}
              </Text>
            ) : null}
          </View>
        ) : null}
      </View>
    ) : null;

  const body = (
    <>
      {hero}
      <View style={[styles.column, { paddingTop: hero ? space(8) : space(4) }]}>
        {head}
        {children}
      </View>
    </>
  );

  return (
    <View testID={testID} style={[styles.root, { paddingTop: top }]}>
      <StatusBar style={hero ? 'light' : 'dark'} />
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        {scroll ? (
          <ScrollView
            style={styles.flex}
            contentContainerStyle={styles.scrollContent}
            keyboardShouldPersistTaps="handled"
            keyboardDismissMode="interactive"
          >
            {body}
          </ScrollView>
        ) : (
          <View style={styles.flex}>{body}</View>
        )}
        {footer ? (
          <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, space(6)) }]}>
            <View style={styles.footerInner}>{footer}</View>
          </View>
        ) : (
          <View style={{ height: insets.bottom }} />
        )}
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.paper },
  flex: { flex: 1 },
  scrollContent: { flexGrow: 1, paddingBottom: space(8) },
  column: {
    width: '100%',
    maxWidth: layout.maxContentWidth + 2 * layout.screenPadding,
    alignSelf: 'center',
    paddingHorizontal: layout.screenPadding,
    gap: space(6),
  },
  head: { gap: space(4) },
  back: {
    width: layout.tapTarget,
    height: layout.tapTarget,
    marginLeft: -space(2.5),
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.control,
  },
  pressed: { opacity: 0.6 },
  titles: { gap: space(2) },
  footer: {
    paddingTop: space(3),
    paddingHorizontal: layout.screenPadding,
    backgroundColor: colors.paper,
  },
  footerInner: {
    width: '100%',
    maxWidth: layout.maxContentWidth,
    alignSelf: 'center',
    gap: space(2),
  },
});
