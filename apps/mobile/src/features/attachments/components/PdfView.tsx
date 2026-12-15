// A PDF drawn inside the app by the bundled page (docs/adr/0084). The WebView loads that one page,
// built with the file's bytes, and nothing else: navigation, windows, file access, caching and
// link previews are refused, and the only messages read are the page's checked `shown`,
// `progress` and `failed`.
import { useEffect, useMemo } from 'react';
import { StyleSheet } from 'react-native';
import { WebView, type WebViewMessageEvent } from 'react-native-webview';
import type { ShouldStartLoadRequest } from 'react-native-webview/lib/WebViewTypes';
import { colors } from '@/ui';
import { buildPdfPage, parsePdfPageMessage } from '../model/pdfPage';

export interface PdfViewProps {
  /** The file's bytes, base64. */
  base64: string;
  /** What the file is, for screen readers. */
  label: string;
  onShown: (pages: number) => void;
  /** The page is still reading the file: it is slow, not stuck. */
  onProgress: () => void;
  onFailed: () => void;
}

/**
 * The page itself loads as about:blank (or, on some engines, as the HTML data it was given, as
 * MathView's does); anything else is a navigation and is refused.
 */
export function allowPdfLoad(request: Pick<ShouldStartLoadRequest, 'url'>): boolean {
  return request.url === 'about:blank' || request.url.startsWith('data:text/html');
}

export function PdfView({ base64, label, onShown, onProgress, onFailed }: PdfViewProps) {
  const html = useMemo(() => buildPdfPage(base64), [base64]);
  useEffect(() => {
    if (html === null) onFailed();
  }, [html, onFailed]);
  if (html === null) return null;

  const onMessage = (event: WebViewMessageEvent) => {
    const message = parsePdfPageMessage(event.nativeEvent.data);
    if (message?.type === 'shown') onShown(message.pages);
    else if (message?.type === 'progress') onProgress();
    else if (message?.type === 'failed') onFailed();
  };

  return (
    <WebView
      source={{ html }}
      originWhitelist={['about:blank', 'data:*']}
      onShouldStartLoadWithRequest={allowPdfLoad}
      onMessage={onMessage}
      onContentProcessDidTerminate={onFailed}
      onRenderProcessGone={onFailed}
      javaScriptEnabled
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
      setBuiltInZoomControls
      setDisplayZoomControls={false}
      accessibilityLabel={label}
      style={styles.web}
      containerStyle={styles.web}
      testID="pdf-view"
    />
  );
}

const styles = StyleSheet.create({ web: { flex: 1, backgroundColor: colors.paper } });
