// Both themes keep WCAG AA (docs/DESIGN.md): 4.5 to 1 for text, 3 to 1 for the edge of a control.
import { darkColors, lightColors, type ColorToken } from '@/ui';
import { contrastOver } from '../model/contrast';

const TEXT: [ColorToken, ColorToken[]][] = [
  ['text', ['paper', 'surface', 'formulaSurface', 'warningSurface', 'successSoft', 'dangerSoft']],
  ['text', ['highlightSurface']],
  ['onLight', ['brass']],
  ['textMuted', ['paper', 'surface']],
  ['link', ['paper', 'surface']],
  ['danger', ['paper', 'surface', 'dangerSoft']],
  ['success', ['paper', 'surface', 'successSoft']],
  ['brassText', ['paper', 'surface']],
  ['onInk', ['ink', 'inkDeep', 'action', 'actionPressed', 'dangerAction']],
  ['onLight', ['light', 'lightPressed']],
  ['onStatus', ['success', 'danger']],
];
const FIGURE_FILLS: ColorToken[] = [
  'figureFill1',
  'figureFill2',
  'figureFill3',
  'figureFill4',
  'figureFill5',
];

describe.each([
  ['light', lightColors],
  ['dark', darkColors],
] as const)('the %s theme', (_name, colors) => {
  it.each(TEXT.flatMap(([ink, grounds]) => grounds.map((ground) => [ink, ground] as const)))(
    '%s is readable on %s',
    (ink, ground) => {
      expect(contrastOver(colors[ink], colors[ground])).toBeGreaterThanOrEqual(4.5);
    },
  );

  it.each(FIGURE_FILLS)('letters are readable on %s', (fill) => {
    expect(contrastOver(colors.text, colors[fill])).toBeGreaterThanOrEqual(4.5);
  });

  it('shows where a control is', () => {
    for (const ground of [colors.paper, colors.surface])
      expect(contrastOver(colors.action, ground)).toBeGreaterThanOrEqual(3);
  });
});
