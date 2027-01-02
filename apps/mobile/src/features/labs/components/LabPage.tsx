// A bundled lab in a WebView. The page is the bundled HTML with a strict policy added
// (model/page.ts); the WebView may not navigate, open windows, read files or store data, and the
// only message it reads is a checked `lab-progress`. Nothing in it zooms (docs/adr/0082).
import { parseLabMessage, type LabProgress } from '@ig-skool/shared';
import { useMemo } from 'react';
import { StyleSheet } from 'react-native';
import { WebView, type WebViewMessageEvent } from 'react-native-webview';
import type { ShouldStartLoadRequest } from 'react-native-webview/lib/WebViewTypes';
import { colors } from '@/ui';
import { labNavigation, withLabPolicy } from '../model/page';

export interface LabPageProps {
  html: string;
  title: string;
  /** The questions finished before, as '0110'; the page must not get another value while open. */
  tasks?: string | null;
  onProgress: (progress: LabProgress) => void;
  onLoaded: () => void;
  onFailed: () => void;
}

/**
 * Every URL reaches our own check: react-native-webview hands a URL outside `originWhitelist` to
 * the system (a browser, the phone app), so the list lets everything through to
 * `labNavigation`, which refuses all but the page's own first load and jumps inside it.
 */
const PASS_TO_OUR_CHECK = ['*'];

export function LabPage({ html, title, tasks, onProgress, onLoaded, onFailed }: LabPageProps) {
  // One navigation gate per page, so a new page gets its own first load.
  const { source, navigation } = useMemo(
    () => ({ source: { html: withLabPolicy(html, tasks) }, navigation: labNavigation() }),
    [html, tasks],
  );

  const allowLoad = (request: ShouldStartLoadRequest) => navigation.allow(request.url);
  const onMessage = (event: WebViewMessageEvent) => {
    const progress = parseLabMessage(event.nativeEvent.data);
    if (progress) onProgress(progress);
  };
  const onLoadEnd = () => {
    navigation.started();
    onLoaded();
  };

  return (
    <WebView
      source={source}
      originWhitelist={PASS_TO_OUR_CHECK}
      onShouldStartLoadWithRequest={allowLoad}
      onLoadStart={navigation.started}
      onMessage={onMessage}
      onLoadEnd={onLoadEnd}
      onError={onFailed}
      onHttpError={onFailed}
      onRenderProcessGone={onFailed}
      onContentProcessDidTerminate={onFailed}
      javaScriptEnabled
      domStorageEnabled={false}
      allowFileAccess={false}
      allowFileAccessFromFileURLs={false}
      allowUniversalAccessFromFileURLs={false}
      allowsLinkPreview={false}
      allowsBackForwardNavigationGestures={false}
      setSupportMultipleWindows={false}
      javaScriptCanOpenWindowsAutomatically={false}
      mediaPlaybackRequiresUserAction
      geolocationEnabled={false}
      thirdPartyCookiesEnabled={false}
      sharedCookiesEnabled={false}
      mixedContentMode="never"
      dataDetectorTypes="none"
      cacheEnabled={false}
      incognito
      // No zoom (docs/adr/0082): the page's viewport and style do most of it; Android's own pinch
      // zoom and its buttons are off, and neither platform stretches or bounces the page, so a
      // drag that reaches an edge moves nothing. Text size is left as the device sets it.
      setBuiltInZoomControls={false}
      setDisplayZoomControls={false}
      overScrollMode="never"
      bounces={false}
      accessibilityLabel={title}
      style={styles.web}
      containerStyle={styles.web}
    />
  );
}

const styles = StyleSheet.create({
  web: { flex: 1, backgroundColor: colors.paper },
});
