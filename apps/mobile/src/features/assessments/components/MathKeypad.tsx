// The maths keypad: digits, fraction, power, root, pi and brackets, with a key for the system
// keyboard when an answer needs letters or a unit.
import { Delete, Keyboard } from 'lucide-react-native';
import type { LucideIcon } from 'lucide-react-native';
import { Pressable, StyleSheet, View } from 'react-native';
import { strings } from '@/strings';
import { Icon, Text, colors, haptics, layout, radius, space } from '@/ui';
import type { KeypadKey } from '../model/keypad';

interface KeyDef {
  id: string;
  label?: string;
  icon?: LucideIcon;
  /** Spoken name when the label is a symbol. */
  a11y?: string;
  key?: KeypadKey;
  /** Switches to the system keyboard. */
  keyboard?: true;
  tone?: 'digit' | 'op';
}

const k = strings.assessments.keypad.keys;
const digit = (d: string): KeyDef => ({
  id: d,
  label: d,
  key: { kind: 'insert', text: d },
  tone: 'digit',
});

export const KEY_ROWS: KeyDef[][] = [
  [
    digit('7'),
    digit('8'),
    digit('9'),
    { id: 'fraction', label: 'a/b', a11y: k.fraction, key: { kind: 'fraction' } },
    { id: 'delete', icon: Delete, a11y: k.delete, key: { kind: 'delete' } },
  ],
  [
    digit('4'),
    digit('5'),
    digit('6'),
    { id: 'power', label: 'xⁿ', a11y: k.power, key: { kind: 'power' } },
    { id: 'open', label: '(', a11y: k.open, key: { kind: 'insert', text: '(' } },
  ],
  [
    digit('1'),
    digit('2'),
    digit('3'),
    { id: 'root', label: '√', a11y: k.root, key: { kind: 'root' } },
    { id: 'close', label: ')', a11y: k.close, key: { kind: 'close' } },
  ],
  [
    digit('0'),
    { id: 'point', label: '.', a11y: k.point, key: { kind: 'insert', text: '.' }, tone: 'digit' },
    { id: 'minus', label: '−', a11y: k.minus, key: { kind: 'insert', text: '-' } },
    { id: 'pi', label: 'π', a11y: k.pi, key: { kind: 'insert', text: 'π' } },
    { id: 'keyboard', icon: Keyboard, a11y: strings.assessments.keypad.keyboard, keyboard: true },
  ],
];

export interface MathKeypadProps {
  onKey: (key: KeypadKey) => void;
  onKeyboard: () => void;
  disabled?: boolean;
}

export function MathKeypad({ onKey, onKeyboard, disabled }: MathKeypadProps) {
  return (
    <View style={styles.pad} accessibilityLabel={strings.assessments.keypad.label}>
      {KEY_ROWS.map((row, r) => (
        <View key={r} style={styles.row}>
          {row.map((def) => (
            <Pressable
              key={def.id}
              testID={`key-${def.id}`}
              disabled={disabled}
              onPress={() => {
                haptics.selection();
                if (def.keyboard) onKeyboard();
                else if (def.key) onKey(def.key);
              }}
              accessibilityRole="button"
              accessibilityLabel={def.a11y ?? def.label}
              style={({ pressed }) => [
                styles.key,
                def.tone === 'digit' ? styles.digit : styles.op,
                pressed && styles.pressed,
              ]}
            >
              {def.icon ? (
                <Icon icon={def.icon} tone="text" size={22} />
              ) : (
                <Text variant="heading" tabular>
                  {def.label}
                </Text>
              )}
            </Pressable>
          ))}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  pad: { gap: space(2) },
  row: { flexDirection: 'row', gap: space(2) },
  key: {
    flex: 1,
    height: 48,
    minWidth: layout.tapTarget,
    borderRadius: radius.control,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: layout.hairline,
    borderColor: colors.line,
  },
  digit: { backgroundColor: colors.surface },
  op: { backgroundColor: colors.paper },
  pressed: { backgroundColor: colors.line },
});
