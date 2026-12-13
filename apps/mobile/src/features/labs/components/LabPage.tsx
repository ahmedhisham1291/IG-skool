// A bundled lab in a WebView. The page is the bundled HTML with a strict policy added
// (model/page.ts); the WebView may not navigate, open windows, read files or store data, and the
// only message it reads is a checked `lab-progress`.
import { parseLabMessage, type LabProgress } from '@ig-skool/shared';
import { useMemo, useRef } from 'react';
import { StyleSheet } from 'react-native';
import { WebView, type WebViewMessageEvent } from 'react-native-webview';
import type { ShouldStartLoadRequest } from 'react-native-webview/lib/WebViewTypes';
import { colors } from '@/ui';
import { allowLabNavigation, withLabPolicy } from '../model/page';

export interface LabPageProps {
  html: string;
  title: string;
  onProgress: (progress: LabProgress) => void;
  onLoaded: () => void;
  onFailed: () => void;
}

/**
 * Every URL reaches our own check: react-native-webview hands a URL outside `originWhitelist` to
 * the system (a browser, the phone app), so the list lets everything through to
 * `allowLabNavigation`, which refuses all but the page itself.
 */
const PASS_TO_OUR_CHECK = ['*'];

export function LabPage({ html, title, onProgress, onLoaded, onFailed }: LabPageProps) {
  const source = useMemo(() => ({ html: withLabPolicy(html) }), [html]);
  const loaded = useRef(false);

  const allowLoad = (request: ShouldStartLoadRequest) =>
    allowLabNavigation(request.url, loaded.current);
  const onMessage = (event: WebViewMessageEvent) => {
    const progress = parseLabMessage(event.nativeEvent.data);
    if (progress) onProgress(progress);
  };
  const onLoadEnd = () => {
    loaded.current = true;
    onLoaded();
  };

  return (
    <WebView
      source={source}
      originWhitelist={PASS_TO_OUR_CHECK}
      onShouldStartLoadWithRequest={allowLoad}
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
      textZoom={100}
      accessibilityLabel={title}
      style={styles.web}
      containerStyle={styles.web}
    />
  );
}

const styles = StyleSheet.create({
  web: { flex: 1, backgroundColor: colors.paper },
});
