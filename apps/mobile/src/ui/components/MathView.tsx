// Markdown with LaTeX on the phone. Plain text is drawn natively; content with maths goes to a
// WebView that loads one bundled page (KaTeX, fonts as data URIs) and nothing else: navigation,
// links, windows and file access are refused, and the only message read is a checked height.
import { useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { WebView, type WebViewMessageEvent } from 'react-native-webview';
import type { ShouldStartLoadRequest } from 'react-native-webview/lib/WebViewTypes';
import { buildDocument, parseHeightMessage } from '../math/document';
import { INTER_FAMILY } from '../math/interCss.generated';
import { NativeMarkdown } from '../math/NativeMarkdown';
import { usePreparedMath, type MathViewProps } from '../math/useMath';

export type { MathViewProps };

/** The bundled Inter (inlined in the page), with the platform's sans serif only as a fallback. */
const FONT_STACK = `${INTER_FAMILY},-apple-system,system-ui,Roboto,sans-serif`;

/** The page itself loads as about:blank; anything else is a navigation and is refused. */
export function isOwnPage(url: string): boolean {
  return url === 'about:blank' || url.startsWith('data:text/html');
}

function allowLoad(request: ShouldStartLoadRequest): boolean {
  return isOwnPage(request.url);
}

export function MathView({ content, variant = 'bodyLarge', tone = 'text', testID }: MathViewProps) {
  const prepared = usePreparedMath(content, variant, tone, FONT_STACK);
  const [height, setHeight] = useState<number | null>(null);
  const { html: body, style, math, blocks } = prepared;
  const source = useMemo(() => ({ html: buildDocument(body, style) }), [body, style]);

  if (!math) {
    return (
      <View testID={testID}>
        <NativeMarkdown blocks={blocks} variant={variant} tone={tone} />
      </View>
    );
  }

  const onMessage = (event: WebViewMessageEvent) => {
    const next = parseHeightMessage(event.nativeEvent.data);
    if (next !== null && next !== height) setHeight(next);
  };

  return (
    <View testID={testID} style={{ height: height ?? style.lineHeight }}>
      <WebView
        source={source}
        originWhitelist={['about:blank', 'data:*']}
        onShouldStartLoadWithRequest={allowLoad}
        onMessage={onMessage}
        javaScriptEnabled
        scrollEnabled={false}
        nestedScrollEnabled={false}
        allowFileAccess={false}
        allowFileAccessFromFileURLs={false}
        allowUniversalAccessFromFileURLs={false}
        allowsLinkPreview={false}
        setSupportMultipleWindows={false}
        javaScriptCanOpenWindowsAutomatically={false}
        dataDetectorTypes="none"
        cacheEnabled={false}
        incognito
        textZoom={100}
        showsVerticalScrollIndicator={false}
        showsHorizontalScrollIndicator={false}
        style={styles.web}
        containerStyle={styles.web}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  web: { backgroundColor: 'transparent', flex: 1 },
});
