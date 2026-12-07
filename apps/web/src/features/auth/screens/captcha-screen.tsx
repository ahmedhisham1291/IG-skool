import { strings } from '@/strings';
import { CaptchaBridge } from '../components/captcha-bridge';

/** /captcha: only the Turnstile widget, sized for the phone app's WebView. */
function CaptchaScreen({ siteKey }: { siteKey: string | null }) {
  return (
    <main id="main" className="flex min-h-dvh items-start justify-center bg-paper p-2">
      <div className="w-full max-w-[400px]">
        {siteKey ? (
          <CaptchaBridge siteKey={siteKey} />
        ) : (
          <p className="text-text-muted type-body">{strings.auth.captchaPage.off}</p>
        )}
      </div>
    </main>
  );
}

export { CaptchaScreen };
