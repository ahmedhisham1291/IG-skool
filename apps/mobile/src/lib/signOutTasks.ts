// Work that must happen while the session still exists, just before a sign-out: a feature
// registers a task (the inbox removes this phone's push token), and the auth feature runs them
// all before it ends the session. A task that fails or hangs never blocks the sign-out.

import { toAppError } from '@ig-skool/shared';
import { logger } from './logger';

export type SignOutTask = () => Promise<void>;

const tasks = new Set<SignOutTask>();

/** Adds a task; the returned function removes it. */
export function onBeforeSignOut(task: SignOutTask): () => void {
  tasks.add(task);
  return () => {
    tasks.delete(task);
  };
}

function withTimeout(task: SignOutTask, ms: number): Promise<void> {
  return new Promise((resolve) => {
    const timer = setTimeout(resolve, ms);
    task()
      .catch((error: unknown) => {
        logger.error('Sign-out task failed', { reason: toAppError(error).code });
      })
      .finally(() => {
        clearTimeout(timer);
        resolve();
      });
  });
}

/** Runs every task at once and waits at most `ms` for them. */
export async function runBeforeSignOut(ms = 3000): Promise<void> {
  await Promise.all([...tasks].map((task) => withTimeout(task, ms)));
}
