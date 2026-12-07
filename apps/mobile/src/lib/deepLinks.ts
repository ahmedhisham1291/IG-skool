// Links that open the app from outside (the igskool:// scheme, a notification, another app) are
// untrusted. The app has no outside entry point but its home: every screen is reached from
// inside, where the guards of each role apply. So any incoming path opens the home screen, and
// the OAuth redirect is left to the sign-in browser session that is waiting for it.

const OAUTH_CALLBACK = /^(?:igskool:\/\/|\/)auth\/callback(?:[?#]|$)/;

/** Where an incoming system path may lead: home, or null to stay put for the OAuth redirect. */
export function safeSystemPath(path: string, initial: boolean): string | null {
  if (OAUTH_CALLBACK.test(path)) return initial ? '/' : null;
  return '/';
}
