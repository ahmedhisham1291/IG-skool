// Violations: packages/shared imports from an app and from React Native.
import { env } from '../../../apps/web/src/lib/env';
import { Platform } from 'react-native';

export const leak = [env, Platform];
