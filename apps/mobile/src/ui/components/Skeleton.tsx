import type { ReactNode } from 'react';
import { StyleSheet, View, type DimensionValue } from 'react-native';
import { strings } from '../../strings';
import { colors, layout, radius, space } from '../theme';

export interface SkeletonProps {
  width?: DimensionValue;
  height?: number;
  /** Round for avatars and arcs. */
  round?: boolean;
  radius?: number;
  /** On an ink surface: a faint white block instead of the paper grey. */
  onInk?: boolean;
}

/** A still block in the shape of the content that is coming. Nothing pulses or loops. */
export function Skeleton({
  width = '100%',
  height = 16,
  round = false,
  radius: r,
  onInk = false,
}: SkeletonProps) {
  return (
    <View
      style={[
        styles.block,
        onInk && styles.onInk,
        { width, height, borderRadius: round ? radius.round : (r ?? radius.control / 2) },
      ]}
    />
  );
}

/** Lines of text: the last one shorter. */
export function SkeletonText({ lines = 2 }: { lines?: number }) {
  return (
    <View style={styles.text}>
      {Array.from({ length: lines }, (_, i) => (
        <Skeleton key={i} width={i === lines - 1 && lines > 1 ? '60%' : '100%'} height={12} />
      ))}
    </View>
  );
}

/** A list row while loading: text on the left, an arc on the right. */
export function SkeletonRow({ last = false }: { last?: boolean }) {
  return (
    <View style={[styles.row, !last && styles.divider]}>
      <View style={styles.rowText}>
        <Skeleton width="55%" height={16} />
        <Skeleton width="30%" height={12} />
      </View>
      <Skeleton width={32} height={32} round />
    </View>
  );
}

/** Wraps skeletons so a screen reader hears "Loading" once instead of empty shapes. */
export function SkeletonGroup({ children }: { children: ReactNode }) {
  return (
    <View
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={strings.kit.loading}
      style={styles.group}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  block: { backgroundColor: colors.skeleton },
  onInk: { backgroundColor: colors.onInkLine },
  text: { gap: space(2) },
  row: {
    minHeight: 56,
    paddingVertical: layout.rowPadding,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space(3),
  },
  rowText: { flex: 1, gap: space(2) },
  divider: { borderBottomWidth: layout.hairline, borderBottomColor: colors.line },
  group: { gap: space(3) },
});
