// Design tokens of docs/DESIGN.md. Components use these names, never a hex value: the light and the
// dark theme give each name its colour. The theme is chosen once, as the app starts, and a change
// starts the app again (docs/adr/0166), so a style sheet may read `colors` when it is made.

import type { TextStyle } from 'react-native';
import { readAppearance, themeOf } from '@/lib/appearance';

export const palette = {
  ink: '#0F2542',
  inkDeep: '#0A1A30',
  paper: '#F5F7FA',
  surface: '#FFFFFF',
  line: '#DCE2EA',
  textMuted: '#51607A',
  brass: '#C9A35B',
  brassDeep: '#8A6A24',
  /** Behind a formula box of the notes (docs/DESIGN.md): brass at about 12% on white. */
  brassSoft: '#FAF4E6',
  sky: '#3498DB',
  skyDeep: '#1C6FB7',
  /** Behind a card highlighted in sky: sky at about 20% on white. */
  skySoft: '#D6EBF8',
  success: '#0E7A5B',
  successSoft: '#E3F6EF',
  successOnInk: '#6EE7B7',
  danger: '#C23B3B',
  dangerSoft: '#FBEAEA',
  dangerOnInk: '#FF8585',
  /** The six chart fills of question figures (docs/DESIGN.md, "Question figures"). */
  chartInkSoft: '#E4EBF3',
  chartBrass: '#EAD9B4',
  chartBlue: '#A9C3DD',
  chartGrey: '#C3CBD6',
  chartHead: '#F0F3F7',
  chartRule: '#A9B5C6',
  white: '#FFFFFF',
} as const;

/** The light theme's semantic colours; the palette above is only their source. */
export const lightColors = {
  /** The dark ground of cards, bands and heroes that lead a screen. */
  ink: palette.ink,
  inkDeep: palette.inkDeep,
  /** A control that is filled: a button, a switch that is on, a chosen day. `onInk` is on it. */
  action: palette.ink,
  actionPressed: palette.inkDeep,
  /** The same for an action that destroys something. */
  dangerAction: palette.danger,
  /** White in both themes: the button on ink, and what must stay light, such as a QR code or a
   * picture drawn on white. `onLight` is the ink on it. */
  light: palette.white,
  lightPressed: palette.paper,
  onLight: palette.ink,
  paper: palette.paper,
  surface: palette.surface,
  line: palette.line,
  text: palette.ink,
  textMuted: palette.textMuted,
  brass: palette.brass,
  brassText: palette.brassDeep,
  /** The lit side of the brand mark on ink. */
  markFacet: palette.brassSoft,
  sky: palette.sky,
  link: palette.skyDeep,
  success: palette.success,
  successSoft: palette.successSoft,
  danger: palette.danger,
  dangerSoft: palette.dangerSoft,
  /** A revision card's formula box and its hairline (docs/adr/0112). */
  formulaSurface: palette.brassSoft,
  formulaLine: palette.brass,
  /** A highlighted card (docs/adr/0168, 0182): soft brass with a brass edge, or soft sky with a sky
   * edge. `onLight` is the icon on its disc. */
  highlightSurface: palette.chartBrass,
  highlightLine: palette.brass,
  highlightSkySurface: palette.skySoft,
  highlightSkyLine: palette.sky,
  /** A revision card's "Watch out": the soft danger surface with a danger side line. */
  warningSurface: palette.dangerSoft,
  warningLine: palette.danger,
  /** A letter on a disc of `success` or `danger`. */
  onStatus: palette.white,
  /** Text and icons on ink surfaces. */
  onInk: palette.white,
  onInkMuted: 'rgba(255,255,255,0.72)',
  onInkLine: 'rgba(255,255,255,0.16)',
  /** Construction lines on ink: white at 6%. */
  construction: 'rgba(255,255,255,0.06)',
  /** The username over a video: neutral grey at 70%, faint on purpose over light and dark
   * pictures alike (about 2.3:1 on paper, 2.8:1 on the dark frame). A deterrent mark, not text
   * to read, so text contrast is deliberately not the target. */
  watermark: 'rgba(128,128,128,0.70)',
  linkOnInk: palette.sky,
  successOnInk: palette.successOnInk,
  dangerOnInk: palette.dangerOnInk,
  /** Behind a control drawn over a video, which may be light or dark: ink at 64%, so a white
   * icon on it keeps 4.8:1 even over a white picture. */
  controlOnVideo: 'rgba(15,37,66,0.64)',
  /** Behind a sheet. */
  scrim: 'rgba(10,26,48,0.40)',
  /** Around the place a tour lights up: darker, so that the place stands out (docs/adr/0196). */
  tourScrim: 'rgba(10,26,48,0.64)',
  /** Question figures. Their lines and letters use `text`, `textMuted`, `line`, `link` and, for the
   * second colour, `figureAccent`: brass deep, because brass on white is below 3:1. */
  figureAccent: palette.brassDeep,
  figureRule: palette.chartRule,
  figureFill1: palette.chartInkSoft,
  figureFill2: palette.chartBrass,
  figureFill3: palette.chartBlue,
  figureFill4: palette.chartGrey,
  figureFill5: palette.chartHead,
  /** Skeleton blocks: the line colour, lighter. */
  skeleton: '#E8ECF1',
} as const;

export type ColorToken = keyof typeof lightColors;

/** The dark theme: the same names on a night ground, with text and controls that keep AA contrast. */
export const darkColors: Record<ColorToken, string> = {
  ...lightColors,
  ink: '#1A3152',
  inkDeep: '#070F1C',
  action: '#4772B0',
  actionPressed: '#3F6BA8',
  paper: '#0B1626',
  surface: '#142339',
  line: '#2B3D59',
  text: '#EAF0F8',
  textMuted: '#A5B3C9',
  brassText: '#DDBB78',
  link: '#7ABDEB',
  success: '#6EE7B7',
  successSoft: '#123A30',
  danger: '#FF9A9A',
  dangerSoft: '#42202A',
  onStatus: '#0B1626',
  formulaSurface: '#2A2619',
  highlightSurface: '#4A3D20',
  highlightSkySurface: '#183F60',
  warningSurface: '#42202A',
  warningLine: '#FF9A9A',
  scrim: 'rgba(0,0,0,0.60)',
  tourScrim: 'rgba(0,0,0,0.72)',
  figureAccent: '#DDBB78',
  figureRule: '#50637F',
  figureFill1: '#22344F',
  figureFill2: '#54482C',
  figureFill3: '#2F4B6B',
  figureFill4: '#3B485B',
  figureFill5: '#1D2D45',
  skeleton: '#1E2F49',
};

/** The theme the app started in. */
export const currentTheme = themeOf(readAppearance());
export const isDark = currentTheme === 'dark';

/** Read these in components. */
export const colors: Record<ColorToken, string> = isDark ? darkColors : lightColors;

/** The 4-point grid. `space(6)` is 24. */
export const space = (steps: number) => steps * 4;

export const layout = {
  screenPadding: 24,
  sectionGap: 32,
  itemGap: 12,
  rowPadding: 16,
  /** The content column never grows wider than this (tablets, web). */
  maxContentWidth: 560,
  /** A lesson video never grows wider than this (tablets); see `mediaMaxWidth`. */
  maxMediaWidth: 960,
  tapTarget: 44,
  buttonHeight: 52,
  inputHeight: 52,
  hairline: 1,
} as const;

export const radius = {
  control: 14,
  card: 20,
  sheet: 28,
  round: 999,
} as const;

/** The one elevation, for layers that float: sheet, menu, toast. */
export const elevation = {
  shadowColor: palette.ink,
  shadowOpacity: 0.14,
  shadowOffset: { width: 0, height: 12 },
  shadowRadius: 16,
  elevation: 12,
} as const;

export const motion = {
  press: 180,
  screen: 260,
  arc: 600,
} as const;

export const fonts = {
  jost: 'Jost_500Medium',
  inter: 'Inter_400Regular',
  interMedium: 'Inter_500Medium',
  interSemiBold: 'Inter_600SemiBold',
  /** Letters that stand for numbers on a question's figure. */
  interItalic: 'Inter_400Regular_Italic',
} as const;

export type TypeVariant =
  | 'display'
  | 'title'
  | 'heading'
  | 'numeral'
  | 'button'
  | 'bodyLarge'
  | 'body'
  | 'label'
  | 'caption';

/** The type scale of docs/DESIGN.md (phone sizes). Weights come from the font files. */
export const type: Record<TypeVariant, TextStyle> = {
  display: { fontFamily: fonts.jost, fontSize: 34, lineHeight: 40 },
  title: { fontFamily: fonts.jost, fontSize: 26, lineHeight: 32 },
  heading: { fontFamily: fonts.jost, fontSize: 20, lineHeight: 26 },
  numeral: {
    fontFamily: fonts.jost,
    fontSize: 44,
    lineHeight: 48,
    fontVariant: ['tabular-nums'],
  },
  button: { fontFamily: fonts.jost, fontSize: 17, lineHeight: 24 },
  bodyLarge: { fontFamily: fonts.inter, fontSize: 17, lineHeight: 26 },
  body: { fontFamily: fonts.inter, fontSize: 15, lineHeight: 22 },
  label: { fontFamily: fonts.interMedium, fontSize: 13, lineHeight: 18 },
  caption: { fontFamily: fonts.inter, fontSize: 12, lineHeight: 16 },
};

/** Text follows the device size setting up to 200%. */
export const maxFontScale = 2;

export const icon = { size: 24, stroke: 1.5 } as const;
