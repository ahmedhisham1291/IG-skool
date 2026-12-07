// Expo Observe (EAS): start-up and performance metrics and native crash reports, sent only from
// release builds of a project linked to EAS (`extra.eas.projectId`, set up in docs/SETUP.md).
// JavaScript errors go to the logger and Sentry instead, scrubbed (lib/monitoring.ts), because an
// error's message may quote what a user typed. Network traces and route integrations stay off,
// so no address, route parameter or id is recorded.

import Constants from 'expo-constants';
import { Observe } from 'expo-observe';

export { ObserveInteractiveMarker, ObserveRoot } from 'expo-observe';

/** The settings, apart for tests. */
export function observeConfig(projectId: unknown, dev: boolean) {
  return {
    environment: dev ? 'development' : 'production',
    dispatchingEnabled: typeof projectId === 'string' && projectId.length > 0,
    errorHandlingEnabled: false,
    networkTraces: false,
  } as const;
}

export function startObserve(): void {
  const extra = Constants.expoConfig?.extra as { eas?: { projectId?: unknown } } | undefined;
  Observe.configure(observeConfig(extra?.eas?.projectId, __DEV__));
}
