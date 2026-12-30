// Multiple choice: one row per option with its letter. Before marking the chosen row is drawn
// in ink; after marking the right option turns success and a wrong choice turns danger.
import { Check, X } from '@/ui/icons';
import { Pressable, StyleSheet, View } from 'react-native';
import { strings } from '@/strings';
import {
  Icon,
  MathView,
  Text,
  colors,
  haptics,
  layout,
  radius,
  space,
  type ColorToken,
} from '@/ui';

export interface ChoiceOption {
  id: string;
  text_md: string;
}

export interface ChoiceListProps {
  options: ChoiceOption[];
  selected: string | null;
  onSelect?: (id: string) => void;
  /** After marking: the right option's id. Locks the list. */
  correct?: string | null;
  disabled?: boolean;
}

type Look = 'idle' | 'selected' | 'right' | 'wrong' | 'faded';

const LOOKS: Record<
  Look,
  { border: ColorToken; bg: ColorToken; dot: ColorToken; letter: ColorToken }
> = {
  idle: { border: 'line', bg: 'surface', dot: 'paper', letter: 'textMuted' },
  selected: { border: 'action', bg: 'surface', dot: 'action', letter: 'onInk' },
  right: { border: 'success', bg: 'successSoft', dot: 'success', letter: 'onStatus' },
  wrong: { border: 'danger', bg: 'dangerSoft', dot: 'danger', letter: 'onStatus' },
  faded: { border: 'line', bg: 'surface', dot: 'paper', letter: 'textMuted' },
};

export function letterFor(index: number): string {
  return String.fromCharCode(65 + (index % 26));
}

function lookOf(id: string, selected: string | null, correct: string | null | undefined): Look {
  if (correct === undefined) return id === selected ? 'selected' : 'idle';
  if (id === correct) return 'right';
  if (id === selected) return 'wrong';
  return 'faded';
}

export function ChoiceList({ options, selected, onSelect, correct, disabled }: ChoiceListProps) {
  const locked = correct !== undefined || disabled === true || !onSelect;
  return (
    <View
      style={styles.list}
      accessibilityRole="radiogroup"
      accessibilityLabel={strings.assessments.choices}
    >
      {options.map((option, i) => {
        const look = lookOf(option.id, selected, correct);
        const l = LOOKS[look];
        const letter = letterFor(i);
        const mark = look === 'right' ? Check : look === 'wrong' ? X : null;
        return (
          <Pressable
            key={option.id}
            disabled={locked}
            onPress={() => {
              haptics.selection();
              onSelect?.(option.id);
            }}
            accessibilityRole="radio"
            accessibilityLabel={strings.assessments.choice(letter)}
            accessibilityState={{ selected: option.id === selected, disabled: locked }}
            style={({ pressed }) => [
              styles.row,
              { borderColor: colors[l.border], backgroundColor: colors[l.bg] },
              pressed && styles.pressed,
            ]}
          >
            <View
              style={[
                styles.dot,
                { backgroundColor: colors[l.dot] },
                look === 'idle' && styles.dotLine,
              ]}
            >
              {mark ? (
                <Icon icon={mark} tone="onStatus" size={16} />
              ) : (
                <Text variant="label" tone={l.letter}>
                  {letter}
                </Text>
              )}
            </View>
            <View style={styles.text}>
              <MathView content={option.text_md} variant="bodyLarge" />
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  list: { gap: space(3) },
  row: {
    minHeight: 56,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space(3),
    paddingHorizontal: space(4),
    paddingVertical: space(3),
    borderRadius: radius.control,
    borderWidth: layout.hairline,
  },
  pressed: { opacity: 0.7 },
  dot: {
    width: 28,
    height: 28,
    borderRadius: radius.round,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dotLine: { borderWidth: layout.hairline, borderColor: colors.line },
  text: { flex: 1 },
});
