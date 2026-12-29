// Push on this phone, behind one small interface: permission, the Expo push token, and the
// pushes the person taps. The real implementation wraps expo-notifications on iOS and Android;
// the web build (gallery and screenshots) and a build without an EAS project id get the
// unsupported one, so push is off there and everything else runs.
import * as Notifications from 'expo-notifications';
import { AndroidImportance } from 'expo-notifications';
import { Linking, Platform } from 'react-native';
import { build } from '@/lib/env';
import { toPushPermission, type PushPermission } from '../model/permission';

export interface OpenedPush {
  /** The system's id of the notification, so one tap is handled once. */
  id: string;
  /** The push's data, unchecked: read it with readPushData. */
  data: unknown;
}

/** The token of Apple or Google that the Expo push token stands for. */
export type SystemToken = Notifications.DevicePushToken;

export interface PushDevice {
  platform: 'ios' | 'android' | null;
  getPermission(): Promise<PushPermission>;
  /** Shows the system dialog when it still can, and answers the state after it. */
  requestPermission(): Promise<PushPermission>;
  /**
   * The Expo push token of this install. Without `system` the phone is asked for its own token
   * first, and that alone calls the listeners of onTokenChange: a listener passes on what it got.
   */
  getToken(system?: SystemToken): Promise<string>;
  /** The system gave the app a token, new or not. */
  onTokenChange(listener: (system: SystemToken) => void): () => void;
  /** The person tapped a push. */
  onOpen(listener: (push: OpenedPush) => void): () => void;
  /** The push that opened the app from closed, if any. */
  lastOpened(): OpenedPush | null;
  /** A push arrived while the app was open. */
  onReceive(listener: () => void): () => void;
  openSettings(): Promise<void>;
}

const none = () => () => undefined;

export const unsupportedDevice: PushDevice = {
  platform: null,
  getPermission: async () => 'unsupported',
  requestPermission: async () => 'unsupported',
  getToken: async () => {
    throw new Error('push is not available on this device');
  },
  onTokenChange: none,
  onOpen: none,
  lastOpened: () => null,
  onReceive: none,
  openSettings: async () => undefined,
};

function opened(response: Notifications.NotificationResponse): OpenedPush {
  return {
    id: response.notification.request.identifier,
    data: response.notification.request.content.data,
  };
}

/** The Android channel pushes land in when the server names none. */
async function ensureChannel(): Promise<void> {
  if (Platform.OS !== 'android') return;
  await Notifications.setNotificationChannelAsync('default', {
    name: 'Default',
    importance: AndroidImportance.HIGH,
  });
}

function expoDevice(projectId: string, platform: 'ios' | 'android'): PushDevice {
  // A push that arrives while the app is open shows as a banner, quietly.
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: false,
      shouldSetBadge: false,
    }),
  });
  return {
    platform,
    getPermission: async () => toPushPermission(await Notifications.getPermissionsAsync()),
    requestPermission: async () => {
      await ensureChannel();
      const current = toPushPermission(await Notifications.getPermissionsAsync());
      if (current === 'granted' || current === 'blocked') return current;
      return toPushPermission(
        await Notifications.requestPermissionsAsync({
          ios: { allowAlert: true, allowBadge: false, allowSound: true },
        }),
      );
    },
    getToken: async (system) => {
      await ensureChannel();
      return (await Notifications.getExpoPushTokenAsync({ projectId, devicePushToken: system }))
        .data;
    },
    onTokenChange: (listener) => {
      const subscription = Notifications.addPushTokenListener(listener);
      return () => subscription.remove();
    },
    onOpen: (listener) => {
      const subscription = Notifications.addNotificationResponseReceivedListener((response) =>
        listener(opened(response)),
      );
      return () => subscription.remove();
    },
    lastOpened: () => {
      const response = Notifications.getLastNotificationResponse();
      return response ? opened(response) : null;
    },
    onReceive: (listener) => {
      const subscription = Notifications.addNotificationReceivedListener(() => listener());
      return () => subscription.remove();
    },
    openSettings: () => Linking.openSettings(),
  };
}

function makeDevice(): PushDevice {
  const projectId = build.easProjectId;
  if (!projectId) return unsupportedDevice;
  if (Platform.OS === 'ios' || Platform.OS === 'android') return expoDevice(projectId, Platform.OS);
  return unsupportedDevice;
}

export const pushDevice: PushDevice = makeDevice();
