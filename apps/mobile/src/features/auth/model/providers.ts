// Which "Continue with" buttons the sign-up screen shows (docs/adr/0125).
import type { SignInProvider } from '@/lib/env';

export interface OfferedProviders {
  showApple: boolean;
  showGoogle: boolean;
}

/**
 * Apple is offered on the iPhone and iPad only, and Google there only beside Apple (App Review
 * Guideline 4.8).
 */
export function offeredProviders(
  configured: readonly SignInProvider[],
  os: string,
): OfferedProviders {
  const apple = configured.includes('apple');
  const google = configured.includes('google');
  if (os === 'android') return { showApple: false, showGoogle: google };
  return { showApple: apple, showGoogle: google && apple };
}
