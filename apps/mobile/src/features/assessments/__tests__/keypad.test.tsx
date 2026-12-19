import { fireEvent, render, screen } from '@testing-library/react-native';
import { KEYPAD_TEXTS } from '@ig-skool/shared';
import { StyleSheet } from 'react-native';
import { strings } from '@/strings';
import { layout } from '@/ui';
import { KEY_PAGES, MathKeypad, type KeyDef } from '../components/MathKeypad';
import { answerToLatex, applyKey, type KeypadKey } from '../model/keypad';

const keys = strings.assessments.keypad.keys;
const all = (Object.values(KEY_PAGES) as KeyDef[][][]).flat(2);

/** What a key types into an empty answer, or nothing for delete, page and keyboard keys. */
function typed(def: KeyDef): string | null {
  if (!def.key || def.key.kind === 'delete') return null;
  if (def.key.kind === 'close') return ')';
  return applyKey('', def.key);
}

describe('the keypad pages (W180)', () => {
  it('type exactly the shared keypad texts the content check uses', () => {
    const texts = new Set(all.map(typed).filter((t): t is string => t !== null));
    expect([...texts].sort()).toEqual([...KEYPAD_TEXTS].sort());
  });

  it('are six keys wide and four rows tall, each with delete or the page key and abc', () => {
    for (const page of Object.values(KEY_PAGES)) {
      expect(page).toHaveLength(4);
      for (const row of page) expect(row).toHaveLength(6);
      const ids = page.flat().map((d) => d.id);
      expect(ids).toEqual(expect.arrayContaining(['delete', 'keyboard']));
      expect(ids.some((id) => id.startsWith('page-'))).toBe(true);
      expect(new Set(ids).size).toBe(ids.length);
    }
  });

  it('gives every key a spoken name', () => {
    for (const def of all) expect(def.a11y ?? def.label).toBeTruthy();
  });

  it('shows plus or minus on the first page and turns to the signs', async () => {
    const onKey = jest.fn<void, [KeypadKey]>();
    await render(<MathKeypad onKey={onKey} onKeyboard={jest.fn()} />);
    await fireEvent.press(screen.getByRole('button', { name: keys.plusMinus }));
    await fireEvent.press(screen.getByRole('button', { name: keys.symbols }));
    await fireEvent.press(screen.getByRole('button', { name: keys.greaterOrEqual }));
    await fireEvent.press(screen.getByRole('button', { name: keys.numbers }));
    await fireEvent.press(screen.getByTestId('key-5'));
    expect(onKey.mock.calls.map(([key]) => applyKey('', key))).toEqual(['±', '≥', '5']);
  });

  it('previews the new signs as maths', () => {
    expect(answerToLatex('±5')).toBe('\\pm 5');
    expect(answerToLatex('x≥-4')).toBe('x\\ge -4');
    expect(answerToLatex('-3≤w<4.5')).toBe('-3\\le w<4.5');
    expect(answerToLatex('1:9')).toBe('1:9');
    expect(answerToLatex('45°')).toBe('45^{\\circ}');
    expect(answerToLatex('2^(2)×3')).toBe('2^{2}\\times 3');
  });
});

describe('keypad widths', () => {
  /** Width of one of six keys in the footer at a window width; the column is capped on tablets. */
  async function keyWidth(window: number) {
    await render(<MathKeypad onKey={jest.fn()} onKeyboard={jest.fn()} />);
    const row = StyleSheet.flatten(screen.getByTestId('key-7').parent?.parent?.props.style);
    const gap = Number(row?.gap ?? 0);
    const column = Math.min(window, layout.maxContentWidth + 2 * layout.screenPadding);
    return (column - 2 * layout.screenPadding - 5 * gap) / 6;
  }

  it.each([
    ['small Android phone', 360],
    ['iPhone', 390],
    ['large phone', 430],
    ['7-inch tablet', 600],
    ['iPad upright', 1024],
    ['iPad turned', 1366],
  ])('keeps every key a full tap target on a %s (%i points)', async (_, width) => {
    const w = await keyWidth(width);
    expect(w).toBeGreaterThanOrEqual(layout.tapTarget);
    expect(
      StyleSheet.flatten(screen.getByTestId('key-7').props.style).height,
    ).toBeGreaterThanOrEqual(layout.tapTarget);
  });
});
