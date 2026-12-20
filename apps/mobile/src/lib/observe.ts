// Expo Observe (EAS): start-up and performance metrics and native crash reports. Off at launch
// (docs/adr/0105): it runs only in a build made with APP_OBSERVE=on and linked to EAS (both read
// in lib/env.ts as `build`); the privacy policy must be changed before that.
// Even then it measures only an adult's session. The config plugin's consent is always
// 'not-granted', so nothing is collected before the role is known; `startObserve()` keeps
// dispatching off, and `observeForRole()` grants consent and dispatches only once an adult is
// signed in. A kid's session or a signed-out phone revokes consent, which deletes what the phone
// had collected. Observe starts collection at most once per launch: after a revoke, an adult who
// signs in during the same launch is measured from the next launch (docs/adr/0105, addendum).
// JavaScript errors go to the logger and Sentry instead, scrubbed (lib/monitoring.ts), because an
// error's message may quote what a user typed. Network traces and route integrations stay off,
// so no address, route parameter or id is recorded.

import { Observe } from 'expo-observe';
import { build } from './env';
import { isAdultRole } from './roles';

export { ObserveInteractiveMarker, ObserveRoot } from 'expo-observe';

/** The settings, apart for tests. `configure` replaces the whole config, so each call sends all. */
export function observeConfig(projectId: unknown, dev: boolean, enabled: unknown) {
  return {
    environment: dev ? 'development' : 'production',
    dispatchingEnabled: enabled === true && typeof projectId === 'string' && projectId.length > 0,
    errorHandlingEnabled: false,
    networkTraces: false,
  } as const;
}

/** At launch, before anyone's role is known: never dispatch (a saved adult grant stays idle). */
export function startObserve(): void {
  Observe.configure(observeConfig(build.easProjectId, __DEV__, false));
}

/** The last answer of observeForRole: whether this session is measured. */
let measured: boolean | null = null;

/**
 * Follows the signed-in role: null once the session is known to be signed out. Measures an
 * adult's session in a build with Observe on; otherwise stops dispatching and revokes consent.
 * Repeating the same answer makes no call.
 */
export function observeForRole(role: string | null): void {
  const allowed = observeConfig(build.easProjectId, false, build.observe).dispatchingEnabled;
  const on = allowed && isAdultRole(role);
  if (measured === on) return;
  measured = on;
  // On Android a failed save rejects, but a revoke still applies; the app never waits on Observe.
  if (on) {
    Observe.setConsent('granted').catch(() => undefined);
    Observe.configure(observeConfig(build.easProjectId, __DEV__, true));
  } else {
    Observe.configure(observeConfig(build.easProjectId, __DEV__, false));
    Observe.setConsent('not-granted').catch(() => undefined);
  }
}
