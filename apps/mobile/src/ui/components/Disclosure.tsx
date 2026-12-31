// A collapsible heading, such as a book or a chapter (docs/adr/0112): the chevron opens or closes
// it in place; when the part can be entered, its title does that. Both are 44-point
// targets, and the chevron's label says what it is and whether it is open.
import { ChevronDown, ChevronRight } from '@/ui/icons';
import type { ReactNode } from 'react';
import { LayoutAnimation, Pressable, StyleSheet, View } from 'react-native';
import { strings } from '../../strings';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { colors, space } from '../theme';
import { Icon } from './Icon';
import { Text } from './Text';

export interface DisclosureProps {
  title: string;
  /** One muted line under the title, such as "3 of 12 lessons done". */
  subtitle?: string;
  trailing?: ReactNode;
  /** A chip under the title with its words, which the screen reader says after the title. */
  badge?: { chip: ReactNode; words: string };
  open: boolean;
  onToggle: () => void;
  /** When set, the title enters the part (a chapter); otherwise it toggles too (a book). */
  onEnter?: () => void;
  level: 'book' | 'chapter';
  testID?: string;
  children?: ReactNode;
}

export function Disclosure(props: DisclosureProps) {
  const { title, subtitle, trailing, badge, open, onToggle, onEnter, level, testID, children } =
    props;
  const reduced = useReducedMotion();
  const words = strings.kit.disclosure;
  const toggle = () => {
    if (!reduced) LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    onToggle();
  };
  return (
    <View testID={testID}>
      <View style={[styles.head, level === 'chapter' && styles.chapter]}>
        <Pressable
          onPress={toggle}
          accessibilityRole="button"
          accessibilityLabel={open ? words.collapse(title) : words.expand(title)}
          accessibilityState={{ expanded: open }}
          hitSlop={4}
          style={({ pressed }) => [styles.chevron, pressed && styles.pressed]}
          testID={testID ? `${testID}-toggle` : undefined}
        >
          <Icon icon={open ? ChevronDown : ChevronRight} tone="text" />
        </Pressable>
        <Pressable
          onPress={onEnter ?? toggle}
          accessibilityRole="button"
          accessibilityLabel={
            onEnter ? words.enter(badge ? `${title}, ${badge.words}` : title) : undefined
          }
          accessibilityState={onEnter ? undefined : { expanded: open }}
          style={({ pressed }) => [styles.title, pressed && styles.pressed]}
          testID={testID ? `${testID}-title` : undefined}
        >
          <Text variant={level === 'book' ? 'heading' : 'bodyLarge'} accessibilityRole="header">
            {title}
          </Text>
          {badge?.chip}
          {subtitle ? (
            <Text variant="caption" tone="textMuted">
              {subtitle}
            </Text>
          ) : null}
        </Pressable>
        {trailing}
      </View>
      {open ? <View style={level === 'chapter' ? styles.inner : undefined}>{children}</View> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  head: { flexDirection: 'row', alignItems: 'center', gap: space(2), minHeight: 44 },
  chapter: { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.line },
  chevron: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  title: { flex: 1, minHeight: 44, justifyContent: 'center', paddingVertical: space(2) },
  inner: { paddingLeft: space(4) },
  pressed: { opacity: 0.6 },
});
