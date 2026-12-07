// The phone's push permission, reduced to the states the app acts on.

/**
 * - `granted`: pushes arrive (iOS provisional and ephemeral count too).
 * - `undetermined`: never asked; the system dialog can be shown.
 * - `denied`: refused, but the system dialog can be shown again (Android).
 * - `blocked`: refused for good; only the phone's settings can change it.
 * - `unsupported`: no push on this device (the web build, or push not set up).
 */
export type PushPermission = 'granted' | 'undetermined' | 'denied' | 'blocked' | 'unsupported';

/** What expo-notifications answers, in the parts the app reads. */
export interface OsPermission {
  status: 'granted' | 'denied' | 'undetermined';
  canAskAgain: boolean;
  /** iOS authorization status: 2 authorized, 3 provisional, 4 ephemeral. */
  ios?: { status: number };
}

const IOS_ALLOWED = new Set([2, 3, 4]);

export function toPushPermission(os: OsPermission): PushPermission {
  if (os.status === 'granted' || (os.ios && IOS_ALLOWED.has(os.ios.status))) return 'granted';
  if (os.status === 'undetermined') return os.canAskAgain ? 'undetermined' : 'blocked';
  return os.canAskAgain ? 'denied' : 'blocked';
}

/** The system dialog may still be shown. */
export function canAsk(permission: PushPermission): boolean {
  return permission === 'undetermined' || permission === 'denied';
}

/** How the push switch in the settings reads, from the phone and the saved preference. */
export type PushSetting =
  | { kind: 'on' }
  | { kind: 'off' }
  | { kind: 'ask' }
  | { kind: 'blocked' }
  | { kind: 'unsupported' };

export function pushSetting(permission: PushPermission, wanted: boolean): PushSetting {
  if (permission === 'unsupported') return { kind: 'unsupported' };
  if (permission === 'blocked') return { kind: 'blocked' };
  if (!wanted) return { kind: 'off' };
  if (permission === 'granted') return { kind: 'on' };
  return { kind: 'ask' };
}

/** What turning the push switch on or off does. */
export interface PushToggle {
  /** The preference to save. */
  save: boolean;
  /** Show the system dialog after saving. */
  request: boolean;
}

export function pushToggle(permission: PushPermission, next: boolean): PushToggle {
  return { save: next, request: next && canAsk(permission) };
}
