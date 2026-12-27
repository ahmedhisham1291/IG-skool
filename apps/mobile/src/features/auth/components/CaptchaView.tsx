import { StyleSheet, View } from 'react-native';
import { WebView, type WebViewMessageEvent } from 'react-native-webview';
import { strings } from '@/strings';
import { Text, space } from '@/ui';
import { allowNavigation, readCaptchaMessage, TURNSTILE_ORIGIN } from '../model/captcha';
import type { Captcha } from '../hooks/useCaptcha';
import { CaptchaRetry } from './CaptchaRetry';

/** The Turnstile widget of a form, from the web panel's /captcha page. Nothing while off. */
export function CaptchaView({ captcha }: { captcha: Captcha }) {
  const { config } = captcha;
  if (!config) return null;
  const onMessage = (event: WebViewMessageEvent) => {
    const message = readCaptchaMessage(config, event.nativeEvent);
    if (!message) return;
    if (message.type === 'token') captcha.setToken(message.token);
    else captcha.fail();
  };
  if (captcha.failed) return <CaptchaRetry onRetry={captcha.renew} />;
  return (
    <View style={styles.box}>
      <WebView
        key={captcha.round}
        source={{ uri: config.pageUrl }}
        originWhitelist={[config.origin, TURNSTILE_ORIGIN]}
        onShouldStartLoadWithRequest={(req) =>
          allowNavigation(config, req.url, req.isTopFrame ?? true)
        }
        onMessage={onMessage}
        onError={captcha.fail}
        onHttpError={({ nativeEvent }) => {
          // The page itself, not a frame of the challenge inside it.
          if (allowNavigation(config, nativeEvent.url, true)) captcha.fail();
        }}
        renderError={() => <View style={StyleSheet.absoluteFill} />}
        incognito
        cacheEnabled={false}
        setSupportMultipleWindows={false}
        allowsLinkPreview={false}
        allowFileAccess={false}
        mixedContentMode="never"
        style={styles.web}
        accessibilityLabel={strings.auth.captcha.label}
      />
      {captcha.ready ? null : (
        <Text variant="caption" tone="textMuted">
          {strings.auth.captcha.wait}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { gap: space(2) },
  web: { height: 72, backgroundColor: 'transparent' },
});
