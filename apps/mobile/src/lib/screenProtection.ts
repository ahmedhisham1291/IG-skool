// Screenshots and screen recording are blocked on every screen (CLAUDE.md, "Product rules").
// On iOS the app switcher shows a blur instead of the screen; Android's secure flag also hides
// the recent-apps preview.

import * as ScreenCapture from 'expo-screen-capture';
import { useEffect } from 'react';
import { Platform } from 'react-native';
import { logger } from './logger';

const KEY = 'app';

export function useScreenProtection(): void {
  useEffect(() => {
    if (Platform.OS !== 'ios' && Platform.OS !== 'android') return;
    ScreenCapture.preventScreenCaptureAsync(KEY).catch(() =>
      logger.error('Screen capture protection failed', { where: 'preventScreenCapture' }),
    );
    if (Platform.OS === 'ios') {
      ScreenCapture.enableAppSwitcherProtectionAsync(0.9).catch(() =>
        logger.error('App switcher protection failed', { where: 'appSwitcherProtection' }),
      );
    }
  }, []);
}
