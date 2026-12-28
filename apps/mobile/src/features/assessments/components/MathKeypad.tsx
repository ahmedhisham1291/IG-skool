// The maths keypad (docs/adr/0145): two pages of six columns and five rows. Numbers holds digits,
// every operation and what a sum needs, with × ÷ and / in sight; letters holds the letters of the
// books' formulas and the other signs. The arrows move the caret. The abc key opens the system
// keyboard for any other letter or a unit. Together the keys type `KEYPAD_TEXTS` of the shared
// package, which the content check uses to prove that every answer under content/ can be typed. On
// a narrow window the keys move closer and reach nearer the edges so that all six still fit
// (docs/adr/0081).
import { ArrowLeft, ArrowRight, Delete } from 'lucide-react-native';
import type { LucideIcon } from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, StyleSheet, View, useWindowDimensions } from 'react-native';
import { strings } from '@/strings';
import { Icon, Text, colors, haptics, layout, radius } from '@/ui';
import type { KeypadKey } from '../model/keypad';
import { keypadLayout } from '../model/keypadLayout';

export type KeypadPage = 'numbers' | 'signs';

export interface KeyDef {
  id: string;
  label?: string;
  icon?: LucideIcon;
  /** Spoken name when the label is a symbol. */
  a11y?: string;
  key?: KeypadKey;
  /** Switches to the system keyboard. */
  keyboard?: true;
  /** Turns to the other page. */
  page?: KeypadPage;
  tone?: 'digit' | 'op';
}

const k = strings.assessments.keypad.keys;
const insert = (label: string, a11y?: string, text = label): KeyDef => ({
  id: `ins-${text === ' ' ? 'space' : text}`,
  label,
  a11y,
  key: { kind: 'insert', text },
});
const digit = (d: string): KeyDef => ({
  id: d,
  label: d,
  key: { kind: 'insert', text: d },
  tone: 'digit',
});
const del: KeyDef = { id: 'delete', icon: Delete, a11y: k.delete, key: { kind: 'delete' } };
const letters: KeyDef = {
  id: 'keyboard',
  label: 'abc',
  a11y: strings.assessments.keypad.keyboard,
  keyboard: true,
};
const open = { ...insert('(', k.open), id: 'open' };
const close: KeyDef = { id: 'close', label: ')', a11y: k.close, key: { kind: 'close' } };
const plus = insert('+', k.plus);
const minus: KeyDef = {
  id: 'minus',
  label: '−',
  a11y: k.minus,
  key: { kind: 'insert', text: '-' },
};
const plusMinus = { ...insert('±', k.plusMinus), id: 'plus-minus' };
const comma = insert(',', k.comma);
const equals = insert('=', k.equals);
const left: KeyDef = {
  id: 'left',
  icon: ArrowLeft,
  a11y: k.left,
  key: { kind: 'move', by: 'left' },
};
const right: KeyDef = {
  id: 'right',
  icon: ArrowRight,
  a11y: k.right,
  key: { kind: 'move', by: 'right' },
};
const point: KeyDef = { ...insert('.', k.point), id: 'point', tone: 'digit' };

export const KEY_PAGES: Record<KeypadPage, KeyDef[][]> = {
  numbers: [
    [digit('7'), digit('8'), digit('9'), insert('×', k.times), insert('÷', k.divide), del],
    [
      digit('4'),
      digit('5'),
      digit('6'),
      plus,
      minus,
      { id: 'fraction', label: '/', a11y: k.fraction, key: { kind: 'fraction' } },
    ],
    [digit('1'), digit('2'), digit('3'), open, close, plusMinus],
    [
      digit('0'),
      point,
      comma,
      equals,
      { id: 'pi', label: 'π', a11y: k.pi, key: { kind: 'insert', text: 'π' } },
      { id: 'root', label: '√', a11y: k.root, key: { kind: 'root' } },
    ],
    [
      { ...insert('x²', k.squared, '^(2)'), id: 'squared' },
      { id: 'power', label: 'xⁿ', a11y: k.power, key: { kind: 'power' } },
      left,
      right,
      { id: 'page-signs', label: 'xy<', a11y: k.symbols, page: 'signs' },
      letters,
    ],
  ],
  signs: [
    [insert('x'), insert('y'), insert('n'), insert('r'), insert('d'), del],
    [insert('a'), insert('b'), insert('h'), insert('l'), insert('w'), equals],
    [
      insert('<', k.less),
      insert('>', k.greater),
      insert('≤', k.lessOrEqual),
      insert('≥', k.greaterOrEqual),
      insert(':', k.colon),
      { ...insert('′', k.prime, "'"), id: 'prime' },
    ],
    [insert('%', k.percent), insert('°', k.degree), open, close, plus, minus],
    [
      { id: 'page-numbers', label: '123', a11y: k.numbers, page: 'numbers' },
      insert('␣', k.space, ' '),
      left,
      right,
      comma,
      letters,
    ],
  ],
};

export interface MathKeypadProps {
  onKey: (key: KeypadKey) => void;
  onKeyboard: () => void;
  disabled?: boolean;
  /** The page shown first; numbers unless a gallery entry shows the signs. */
  initialPage?: KeypadPage;
}

export function MathKeypad({ onKey, onKeyboard, disabled, initialPage }: MathKeypadProps) {
  const [page, setPage] = useState<KeypadPage>(initialPage ?? 'numbers');
  const { gap, bleed, minKeyWidth } = keypadLayout(useWindowDimensions().width);
  return (
    <View
      style={{ gap, marginHorizontal: -bleed }}
      accessibilityLabel={strings.assessments.keypad.label}
    >
      {KEY_PAGES[page].map((row, r) => (
        <View key={`${page}-${r}`} style={[styles.row, { gap }]}>
          {row.map((def) => (
            <Pressable
              key={def.id}
              testID={`key-${def.id}`}
              disabled={disabled}
              onPress={() => {
                haptics.selection();
                if (def.keyboard) onKeyboard();
                else if (def.page) setPage(def.page);
                else if (def.key) onKey(def.key);
              }}
              accessibilityRole="button"
              accessibilityLabel={def.a11y ?? def.label}
              style={({ pressed }) => [
                styles.key,
                { minWidth: minKeyWidth },
                def.tone === 'digit' ? styles.digit : styles.op,
                pressed && styles.pressed,
              ]}
            >
              {def.icon ? (
                <Icon icon={def.icon} tone="text" size={22} />
              ) : (
                <Text variant="heading" tabular numberOfLines={1} adjustsFontSizeToFit>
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
  row: { flexDirection: 'row' },
  key: {
    flex: 1,
    height: 48,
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
