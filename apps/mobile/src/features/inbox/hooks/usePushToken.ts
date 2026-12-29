// Keeps this phone's push token registered while push is allowed. The token is removed when the
// host stops (the `notifications` switch going off, or the layout closing) and before every
// sign-out, whatever the switch says: the sign-out task is added once, for the life of the app,
// so a host that is not mounted cannot leave a token behind for the next person (lib/signOutTasks).
import { toAppError } from '@ig-skool/shared';
import { useEffect } from 'react';
import { logger } from '@/lib/logger';
import { onBeforeSignOut } from '@/lib/signOutTasks';
import { pushDevice, type SystemToken } from '../api/device';
import { hasKeptSession, registerToken, unregisterToken } from '../api/inbox';
import { createTokenKeeper } from '../model/tokenKeeper';

const keeper = createTokenKeeper({
  platform: pushDevice.platform,
  getToken: (system?: SystemToken) => pushDevice.getToken(system),
  register: registerToken,
  unregister: unregisterToken,
  hasSession: hasKeptSession,
});

function logFailure(where: string) {
  return (error: unknown) =>
    logger.error('Push token failed', { where, reason: toAppError(error).code });
}

onBeforeSignOut(() => keeper.release());

export function usePushToken(granted: boolean): void {
  useEffect(() => () => void keeper.release().catch(logFailure('release')), []);
  useEffect(() => {
    if (!granted) return;
    keeper.sync().catch(logFailure('register'));
    return pushDevice.onTokenChange((system) => {
      keeper.sync(system).catch(logFailure('refresh'));
    });
  }, [granted]);
}
