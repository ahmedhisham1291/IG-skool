// Expo Observe (EAS): start-up and performance metrics and native crash reports. Off at launch
// (docs/adr/0105): it runs only in a build made with APP_OBSERVE=on (`extra.observe`) and linked
// to EAS (`extra.eas.projectId`); the privacy policy must be changed before that.
// JavaScript errors go to the logger and Sentry instead, scrubbed (lib/monitoring.ts), because an
// error's message may quote what a user typed. Network traces and route integrations stay off,
// so no address, route parameter or id is recorded.

import Constants from 'expo-constants';
import { Observe } from 'expo-observe';

export { ObserveInteractiveMarker, ObserveRoot } from 'expo-observe';

/** The settings, apart for tests. */
export function observeConfig(projectId: unknown, dev: boolean, enabled: unknown) {
  return {
    environment: dev ? 'development' : 'production',
    dispatchingEnabled: enabled === true && typeof projectId === 'string' && projectId.length > 0,
    errorHandlingEnabled: false,
    networkTraces: false,
  } as const;
}

export function startObserve(): void {
  const extra = Constants.expoConfig?.extra as
    { observe?: unknown; eas?: { projectId?: unknown } } | undefined;
  Observe.configure(observeConfig(extra?.eas?.projectId, __DEV__, extra?.observe));
}
