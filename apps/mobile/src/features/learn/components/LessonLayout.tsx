// The lesson screen's frame: an ink band with Back under the status bar, the video edge to edge
// and pinned, and the content scrolling below it on paper. With the mini player on
// (docs/adr/0073) the video scrolls with the page instead and shrinks into a corner when it
// leaves the view. The row of the lesson's parts (Notes, Quiz, Exam, Files, Lab) is a sticky
// header of the scroll: it scrolls up to the top of the content area and stays there while the
// notes scroll under it, with a hairline below.
import { StatusBar } from 'expo-status-bar';
import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { HeaderButton, Text, colors, layout, space } from '@/ui';
import type { FloatingTop } from '../hooks/useMiniPlayer';
import { FloatingBody } from './FloatingTop';

export interface LessonLayoutProps {
  onBack: () => void;
  /** The section's title, beside Back. */
  context?: string;
  /** The video and its toolbar. */
  top: ReactNode;
  /** What comes before the pinned row: the title and where the lesson stands. */
  lead?: ReactNode;
  /** The row that stays at the top of the content once scrolled there. */
  pinned?: ReactNode;
  children: ReactNode;
  testID?: string;
  /** The mini player's layout; left out, the video stays pinned under the header. */
  floating?: FloatingTop;
}

/** The scroll's children, and the index of the pinned row among them (before any room the
 * floating video keeps at the top). */
export function lessonContent(
  lead: ReactNode,
  pinned: ReactNode,
  children: ReactNode,
  onPinnedHeight?: (height: number) => void,
): { nodes: ReactNode[]; pinnedAt: number | null } {
  const nodes: ReactNode[] = [];
  if (lead) {
    nodes.push(
      <View key="lead" style={[styles.column, styles.lead]}>
        {lead}
      </View>,
    );
  }
  const pinnedAt = pinned ? nodes.length : null;
  if (pinned) {
    nodes.push(
      <View
        key="pinned"
        style={styles.pinned}
        onLayout={onPinnedHeight && ((e) => onPinnedHeight(e.nativeEvent.layout.height))}
        testID="lesson-parts-row"
      >
        <View style={styles.pinnedColumn}>{pinned}</View>
      </View>,
    );
  }
  nodes.push(
    <View key="body" style={[styles.column, styles.body]}>
      {children}
    </View>,
  );
  return { nodes, pinnedAt };
}

export function LessonLayout(props: LessonLayoutProps) {
  const { onBack, context, top, lead, pinned, children, testID, floating } = props;
  const insets = useSafeAreaInsets();
  const bottomPad = insets.bottom + space(8);
  const { nodes, pinnedAt } = lessonContent(lead, pinned, children, floating?.onPinnedHeight);
  return (
    <View style={styles.root} testID={testID}>
      <StatusBar style="light" />
      <View style={[styles.band, { paddingTop: insets.top }]}>
        <View style={styles.bar}>
          <HeaderButton kind="back" onPress={onBack} onInk />
          {context ? (
            <Text variant="label" tone="onInkMuted" numberOfLines={1} style={styles.context}>
              {context}
            </Text>
          ) : null}
        </View>
        {floating ? null : top}
      </View>
      {floating ? (
        <FloatingBody
          floating={floating}
          top={top}
          bottomPad={bottomPad}
          contentStyle={styles.content}
          pinnedAt={pinnedAt}
        >
          {nodes}
        </FloatingBody>
      ) : (
        <ScrollView
          style={styles.flex}
          contentContainerStyle={[styles.content, { paddingBottom: bottomPad }]}
          stickyHeaderIndices={pinnedAt === null ? undefined : [pinnedAt]}
          testID="lesson-scroll"
        >
          {nodes}
        </ScrollView>
      )}
    </View>
  );
}

const column = {
  width: '100%',
  maxWidth: layout.maxContentWidth + 2 * layout.screenPadding,
  alignSelf: 'center',
  paddingHorizontal: layout.screenPadding,
} as const;

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.paper },
  band: { backgroundColor: colors.ink },
  bar: {
    height: layout.tapTarget + space(2),
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: layout.screenPadding,
    gap: space(1),
  },
  context: { flex: 1 },
  flex: { flex: 1 },
  content: { flexGrow: 1 },
  column: { ...column, gap: space(6) },
  lead: { paddingTop: space(6), paddingBottom: space(3) },
  body: { paddingTop: space(6) },
  // Paper behind the pinned row, so the notes pass under it unseen; a hairline marks its edge.
  pinned: {
    backgroundColor: colors.paper,
    borderBottomWidth: layout.hairline,
    borderBottomColor: colors.line,
    paddingVertical: space(3),
  },
  pinnedColumn: column,
});
