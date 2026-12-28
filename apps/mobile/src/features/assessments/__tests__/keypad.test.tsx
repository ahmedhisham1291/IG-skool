import { fireEvent, render, screen } from '@testing-library/react-native';
import { KEYPAD_TEXTS, mark } from '@ig-skool/shared';
import { StyleSheet } from 'react-native';
import { strings } from '@/strings';
import { layout } from '@/ui';
import { KEY_PAGES, MathKeypad, type KeyDef } from '../components/MathKeypad';
import { answerToLatex } from '../model/answerLatex';
import { pressKey, type KeypadKey, type TypedAnswer } from '../model/keypad';

let mockWindow = { width: 390, height: 844, scale: 2, fontScale: 1 };
jest.mock('react-native/Libraries/Utilities/useWindowDimensions', () => ({
  __esModule: true,
  default: () => mockWindow,
}));

const keys = strings.assessments.keypad.keys;
const all = (Object.values(KEY_PAGES) as KeyDef[][][]).flat(2);

/** What a key types into an empty answer, or nothing for delete, page and keyboard keys. */
function typed(def: KeyDef): string | null {
  if (!def.key || def.key.kind === 'delete' || def.key.kind === 'move') return null;
  if (def.key.kind === 'close') return ')';
  return pressKey({ text: '' }, def.key).text;
}

describe('the keypad pages (W180)', () => {
  it('type exactly the shared keypad texts the content check uses', () => {
    const texts = new Set(all.map(typed).filter((t): t is string => t !== null));
    expect([...texts].sort()).toEqual([...KEYPAD_TEXTS].sort());
  });

  it('are six keys wide and five rows tall, each with delete or the page key and abc', () => {
    for (const page of Object.values(KEY_PAGES)) {
      expect(page).toHaveLength(5);
      for (const row of page) expect(row).toHaveLength(6);
      const ids = page.flat().map((d) => d.id);
      expect(ids).toEqual(expect.arrayContaining(['delete', 'keyboard']));
      expect(ids.some((id) => id.startsWith('page-'))).toBe(true);
      expect(new Set(ids).size).toBe(ids.length);
    }
  });

  it('shows times, divide and / on the first page, and the letters of formulas on the second', () => {
    const page = (name: 'numbers' | 'signs') => KEY_PAGES[name].flat().map(typed);
    for (const sign of ['+', '-', '×', '÷', '/', '(', ')', '.', ',', '=', '±', 'π', '√(', '^(2)'])
      expect(page('numbers')).toContain(sign);
    for (const sign of ['x', 'y', 'n', 'r', 'd', 'a', 'b', 'h', 'l', 'w', '%', '°', ' ', "'"])
      expect(page('signs')).toContain(sign);
  });

  it('types the owner’s answers with the keys', async () => {
    let answer: TypedAnswer = { text: '' };
    const onKey = (key: KeypadKey) => (answer = pressKey(answer, key));
    await render(<MathKeypad onKey={onKey} onKeyboard={jest.fn()} />);
    for (const id of ['1', '0', 'ins-×', '1', '0', 'ins-×', '3', 'point', '1', '4'])
      await fireEvent.press(screen.getByTestId(`key-${id}`));
    expect(answer.text).toBe('10×10×3.14');
    expect(mark({ type: 'numeric', marks: 1 }, { value: 314 }, answer).isCorrect).toBe(true);

    answer = { text: '' };
    await fireEvent.press(screen.getByTestId('key-pi'));
    await fireEvent.press(screen.getByTestId('key-ins-×'));
    await fireEvent.press(screen.getByTestId('key-page-signs'));
    await fireEvent.press(screen.getByTestId('key-ins-r'));
    await fireEvent.press(screen.getByTestId('key-page-numbers'));
    await fireEvent.press(screen.getByTestId('key-squared'));
    expect(answer.text).toBe('π×r^(2)');
    expect(mark({ type: 'exact', marks: 1 }, { accepted: ['pir^2'] }, answer).isCorrect).toBe(true);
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
    expect(onKey.mock.calls.map(([key]) => pressKey({ text: '' }, key).text)).toEqual([
      '±',
      '≥',
      '5',
    ]);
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
    mockWindow = { ...mockWindow, width: window };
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

describe('keypad on a narrow window (docs/adr/0081)', () => {
  /** What the keypad gives its keys at a window width, read from the rendered styles. */
  async function keypadAt(window: number, initialPage: 'numbers' | 'signs') {
    mockWindow = { ...mockWindow, width: window };
    await render(<MathKeypad onKey={jest.fn()} onKeyboard={jest.fn()} initialPage={initialPage} />);
    const first = initialPage === 'numbers' ? 'key-7' : 'key-ins-x';
    const row = screen.getByTestId(first).parent;
    const pad = row?.parent;
    const bleed = 0 - Number(StyleSheet.flatten(pad?.props.style)?.marginHorizontal ?? 0);
    const gap = Number(StyleSheet.flatten(row?.props.style)?.gap ?? 0);
    const room =
      Math.min(window - 2 * layout.screenPadding, layout.maxContentWidth) + 2 * Math.max(0, bleed);
    const ids = KEY_PAGES[initialPage].flat().map((d) => `key-${d.id}`);
    const styles = ids.map((id) => StyleSheet.flatten(screen.getByTestId(id).props.style));
    return { bleed, gap, room, styles, even: (room - 5 * gap) / 6 };
  }

  it.each(['numbers', 'signs'] as const)(
    'keeps six full tap targets inside the screen at 320 points (%s)',
    async (page) => {
      const { bleed, gap, room, styles, even } = await keypadAt(320, page);
      expect(bleed).toBeLessThanOrEqual(layout.screenPadding);
      expect(room).toBeLessThanOrEqual(320);
      for (const style of styles) {
        expect(style.flex).toBe(1);
        expect(style.height).toBe(48);
        expect(6 * Number(style.minWidth) + 5 * gap).toBeLessThanOrEqual(room);
      }
      expect(even).toBeGreaterThanOrEqual(layout.tapTarget);
    },
  );

  it.each(['numbers', 'signs'] as const)(
    'shares 300 points evenly with nothing off the screen (%s)',
    async (page) => {
      const { gap, room, styles } = await keypadAt(300, page);
      expect(room).toBeLessThanOrEqual(300);
      const widths = new Set(styles.map((s) => s.minWidth));
      expect(widths.size).toBe(1);
      for (const style of styles) {
        expect(style.flex).toBe(1);
        expect(style.height).toBe(48);
        expect(6 * Number(style.minWidth) + 5 * gap).toBeLessThanOrEqual(room);
      }
    },
  );

  it.each([342, 390])('keeps today’s keypad at %i points', async (window) => {
    const { bleed, gap, styles } = await keypadAt(window, 'numbers');
    expect(bleed).toBe(0);
    expect(gap).toBe(6);
    for (const style of styles) {
      expect(style).toMatchObject({ flex: 1, height: 48, minWidth: layout.tapTarget });
    }
  });
});
