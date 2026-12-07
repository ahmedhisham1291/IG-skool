// Keeps this phone's push token registered while push is allowed, and removes it before
// sign-out (lib/signOutTasks).
import { toAppError } from '@ig-skool/shared';
import { useEffect } from 'react';
import { logger } from '@/lib/logger';
import { onBeforeSignOut } from '@/lib/signOutTasks';
import { pushDevice } from '../api/device';
import { registerToken, unregisterToken } from '../api/inbox';
import { createTokenKeeper } from '../model/tokenKeeper';

const keeper = createTokenKeeper({
  platform: pushDevice.platform,
  getToken: () => pushDevice.getToken(),
  register: registerToken,
  unregister: unregisterToken,
});

function logFailure(where: string) {
  return (error: unknown) =>
    logger.error('Push token failed', { where, reason: toAppError(error).code });
}

export function usePushToken(granted: boolean): void {
  useEffect(() => onBeforeSignOut(() => keeper.release()), []);
  useEffect(() => {
    if (!granted) return;
    keeper.sync().catch(logFailure('register'));
    return pushDevice.onTokenChange(() => {
      keeper.sync({ force: true }).catch(logFailure('refresh'));
    });
  }, [granted]);
}
