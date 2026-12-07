// The web export (gallery and screenshots) renders the same sanitised HTML straight into the
// page, with the bundled KaTeX style sheet added to the document once.
import { createElement, useEffect } from 'react';
import { View } from 'react-native';
import { fonts } from '../theme';
import { contentCss } from '../math/document';
import { KATEX_CSS } from '../math/katexCss.generated';
import { NativeMarkdown } from '../math/NativeMarkdown';
import { usePreparedMath, type MathViewProps } from '../math/useMath';

export type { MathViewProps };

const STYLE_ID = 'ig-katex';

function useKatexStyles() {
  useEffect(() => {
    if (typeof document === 'undefined' || document.getElementById(STYLE_ID)) return;
    const el = document.createElement('style');
    el.id = STYLE_ID;
    el.textContent = KATEX_CSS;
    document.head.appendChild(el);
  }, []);
}

export function MathView({ content, variant = 'bodyLarge', tone = 'text', testID }: MathViewProps) {
  useKatexStyles();
  const { html, style, math, blocks } = usePreparedMath(content, variant, tone, fonts.inter);
  if (!math) {
    return (
      <View testID={testID}>
        <NativeMarkdown blocks={blocks} variant={variant} tone={tone} />
      </View>
    );
  }
  const scope = `ig-math-${variant}-${tone}-${style.fontSize}`;
  return (
    <View testID={testID}>
      {createElement('style', null, contentCss(`.${scope}`, style))}
      {createElement('div', { className: scope, dangerouslySetInnerHTML: { __html: html } })}
    </View>
  );
}
