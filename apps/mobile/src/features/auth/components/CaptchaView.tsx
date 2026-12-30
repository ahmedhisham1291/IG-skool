import { StyleSheet, View } from 'react-native';
import { WebView, type WebViewMessageEvent } from 'react-native-webview';
import { strings } from '@/strings';
import { Button, Text, space } from '@/ui';
import { addressForLog, allowNavigation, readCaptchaMessage } from '../model/captcha';
import type { Captcha } from '../hooks/useCaptcha';
import { CaptchaRetry } from './CaptchaRetry';

/**
 * The Turnstile widget of a form, from the web panel's /captcha page. It is there only while a
 * request waits for a pass, and out of sight unless Cloudflare asks for a tap (docs/adr/0150).
 */
export function CaptchaView({ captcha }: { captcha: Captcha }) {
  const { config } = captcha;
  if (!config) return null;
  const onMessage = (event: WebViewMessageEvent) => {
    const message = readCaptchaMessage(config, event.nativeEvent);
    if (!message) return;
    if (message.type === 'token') captcha.setToken(message.token);
    else if (message.type === 'interactive') captcha.asksForTap();
    else if (message.type === 'tapped') captcha.tapped();
    else if (message.type === 'reason') captcha.because(message.code);
    else captcha.fail('captcha_failed');
  };
  const mayOpen = (url: string, isTopFrame: boolean) => {
    const allowed = allowNavigation(config, url, isTopFrame);
    if (!allowed && !isTopFrame) captcha.blocked(addressForLog(url));
    return allowed;
  };
  if (captcha.failure) return <CaptchaRetry error={captcha.failure} onRetry={captcha.reload} />;
  if (!captcha.loading) return null;
  const hidden = !captcha.needsTap;
  return (
    <View
      style={hidden ? styles.hidden : styles.box}
      pointerEvents={hidden ? 'none' : 'auto'}
      accessibilityElementsHidden={hidden}
      importantForAccessibility={hidden ? 'no-hide-descendants' : 'auto'}
    >
      <WebView
        key={captcha.round}
        source={{ uri: config.pageUrl }}
        // Every address goes to our own check: the library refuses one outside its list before
        // that and hands it to the system, about:srcdoc of Cloudflare's challenge included.
        originWhitelist={['*']}
        onShouldStartLoadWithRequest={(req) => mayOpen(req.url, req.isTopFrame ?? true)}
        onMessage={onMessage}
        onError={() => captcha.fail('network')}
        onHttpError={({ nativeEvent }) => {
          // The page itself, not a frame of the challenge inside it.
          if (allowNavigation(config, nativeEvent.url, true)) captcha.fail('unavailable');
        }}
        renderError={() => <View style={StyleSheet.absoluteFill} />}
        domStorageEnabled
        // Not incognito: Turnstile needs its cookies and storage to last (docs/adr/0021).
        setSupportMultipleWindows={false}
        allowsLinkPreview={false}
        allowFileAccess={false}
        mixedContentMode="never"
        style={styles.web}
        accessibilityLabel={strings.auth.captcha.label}
      />
      {hidden ? null : (
        <Text variant="caption" tone="textMuted">
          {strings.auth.captcha.tap}
        </Text>
      )}
      {captcha.slow ? (
        <Button label={strings.auth.captcha.retry} variant="text" onPress={captcha.reload} />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { gap: space(2) },
  // The page keeps its full size inside, so the check runs as it would in sight.
  hidden: { position: 'absolute', left: 0, right: 0, height: 1, overflow: 'hidden', opacity: 0.01 },
  // The widget (65) and the page's padding (8 above and below).
  web: { height: 81, backgroundColor: 'transparent' },
});
