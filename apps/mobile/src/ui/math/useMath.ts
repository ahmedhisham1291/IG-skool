import { useMemo } from 'react';
import { useWindowDimensions } from 'react-native';
import { colors, maxFontScale, type as typeScale, type ColorToken } from '../theme';
import type { MathTextStyle } from './document';
import { blocksToHtml } from './html';
import { hasMath, parseMarkdown, type Block } from './markdown';
import type { MathVariant } from './NativeMarkdown';

export interface MathViewProps {
  /** Markdown with LaTeX between `$...$` (inline) or `$$...$$` (display). Treated as untrusted. */
  content: string;
  /** Type role of the text around the maths: body large (default) or body. */
  variant?: MathVariant;
  /** A text colour token: `text` (default) or `textMuted`. */
  tone?: Extract<ColorToken, 'text' | 'textMuted'>;
  testID?: string;
}

export interface PreparedMath {
  blocks: Block[];
  math: boolean;
  html: string;
  style: MathTextStyle;
}

/** Parses once per content and sizes the text to the device font setting (up to 200%). */
export function usePreparedMath(
  content: string,
  variant: MathVariant,
  tone: ColorToken,
  fontFamily: string,
): PreparedMath {
  const { fontScale } = useWindowDimensions();
  const scale = Math.min(Math.max(fontScale || 1, 1), maxFontScale);
  const blocks = useMemo(() => parseMarkdown(content), [content]);
  const math = useMemo(() => hasMath(blocks), [blocks]);
  const html = useMemo(() => (math ? blocksToHtml(blocks) : ''), [blocks, math]);
  const style = useMemo<MathTextStyle>(() => {
    const base = typeScale[variant];
    return {
      fontSize: Math.round((base.fontSize ?? 17) * scale),
      lineHeight: Math.round((base.lineHeight ?? 26) * scale),
      color: colors[tone],
      fontFamily,
    };
  }, [variant, scale, tone, fontFamily]);
  return { blocks, math, html, style };
}
