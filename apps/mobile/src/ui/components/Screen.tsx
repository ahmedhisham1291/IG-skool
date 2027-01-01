import { StatusBar } from 'expo-status-bar';
import { useEffect, useRef, type ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import type { ScrollViewInstance } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, isDark, layout, space } from '../theme';
import { HeaderButton } from './HeaderButton';
import { ScrollTargetProvider, useScrollTarget } from './ScrollTarget';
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
  /** What the screen shows, by id: its content starts at the top again when this changes. */
  page?: string;
  /** What is typed at the end of the content: each change scrolls there, above the footer. */
  typed?: string;
  testID?: string;
}

/** Keeps the scroll at the top of a new page and at the end while something is typed there. */
function useScrollPlace(page?: string, typed?: string) {
  const ref = useRef<ScrollViewInstance>(null);
  const last = useRef({ page, typed });
  useEffect(() => {
    const before = last.current;
    last.current = { page, typed };
    if (before.page !== page) ref.current?.scrollTo({ y: 0, animated: false });
    else if (typed && before.typed !== typed) ref.current?.scrollToEnd({ animated: true });
  }, [page, typed]);
  return ref;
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
  page,
  typed,
  testID,
}: ScreenProps) {
  const insets = useSafeAreaInsets();
  const scrollRef = useScrollPlace(page, typed);
  const { contentRef, bring, ...scrolling } = useScrollTarget(scrollRef);
  const top = hero ? 0 : insets.top;
  const head =
    onBack || title ? (
      <View style={styles.head}>
        {onBack ? <HeaderButton kind="back" onPress={onBack} /> : null}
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
      <StatusBar style={hero || isDark ? 'light' : 'dark'} />
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        {scroll ? (
          <ScrollView
            ref={scrollRef}
            style={styles.flex}
            contentContainerStyle={styles.scrollContent}
            keyboardShouldPersistTaps="handled"
            keyboardDismissMode="interactive"
            {...scrolling}
          >
            <ScrollTargetProvider value={bring}>
              <View ref={contentRef}>{body}</View>
            </ScrollTargetProvider>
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
