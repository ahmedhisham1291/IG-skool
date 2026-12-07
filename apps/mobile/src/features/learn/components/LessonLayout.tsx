// The lesson screen's frame: an ink band with Back under the status bar, the video edge to edge
// and pinned, and the content scrolling below it on paper.
import { StatusBar } from 'expo-status-bar';
import { ChevronLeft } from 'lucide-react-native';
import type { ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { strings } from '@/strings';
import { Icon, Text, colors, layout, radius, space } from '@/ui';

export interface LessonLayoutProps {
  onBack: () => void;
  /** The section's title, beside Back. */
  context?: string;
  /** The video and its toolbar. */
  top: ReactNode;
  children: ReactNode;
  testID?: string;
}

export function LessonLayout({ onBack, context, top, children, testID }: LessonLayoutProps) {
  const insets = useSafeAreaInsets();
  return (
    <View style={styles.root} testID={testID}>
      <StatusBar style="light" />
      <View style={[styles.band, { paddingTop: insets.top }]}>
        <View style={styles.bar}>
          <Pressable
            onPress={onBack}
            accessibilityRole="button"
            accessibilityLabel={strings.kit.back}
            hitSlop={4}
            style={({ pressed }) => [styles.back, pressed && styles.pressed]}
          >
            <Icon icon={ChevronLeft} tone="onInk" />
          </Pressable>
          {context ? (
            <Text variant="label" tone="onInkMuted" numberOfLines={1} style={styles.context}>
              {context}
            </Text>
          ) : null}
        </View>
        {top}
      </View>
      <ScrollView
        style={styles.flex}
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + space(8) }]}
      >
        <View style={styles.column}>{children}</View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.paper },
  band: { backgroundColor: colors.ink },
  bar: {
    height: layout.tapTarget + space(2),
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: space(3.5),
    gap: space(1),
  },
  back: {
    width: layout.tapTarget,
    height: layout.tapTarget,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.control,
  },
  pressed: { opacity: 0.6 },
  context: { flex: 1 },
  flex: { flex: 1 },
  content: { flexGrow: 1 },
  column: {
    width: '100%',
    maxWidth: layout.maxContentWidth + 2 * layout.screenPadding,
    alignSelf: 'center',
    paddingHorizontal: layout.screenPadding,
    paddingTop: space(6),
    gap: space(6),
  },
});
