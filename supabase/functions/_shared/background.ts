// Work that goes on after the answer has left.

interface Runtime {
  EdgeRuntime?: { waitUntil?: (task: Promise<unknown>) => void };
}

/** Keeps the function alive until the task settles, where the runtime allows it. */
export function inBackground(task: Promise<unknown>): void {
  (globalThis as Runtime).EdgeRuntime?.waitUntil?.(task);
}
