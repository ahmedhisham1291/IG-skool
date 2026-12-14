'use client';

import { useCallback, useLayoutEffect, useRef, useState } from 'react';

/**
 * A key for the editor of a new question or quiz. With cacheComponents, Next.js keeps a page it
 * leaves in a hidden <Activity> and shows it again on the next visit, form and all. Once a create
 * succeeded, the key changes when the page is shown again: <Activity> runs the layout effects
 * then, before paint, so the next "New ..." opens an empty editor. This holds also when the page
 * was left before the create answered. A page left before saving keeps what was typed
 * (docs/adr/0058, 0072).
 */
export function useNewItemRound(isNew: boolean) {
  const [round, setRound] = useState(0);
  const created = useRef(false);

  useLayoutEffect(() => {
    if (!isNew || !created.current) return;
    created.current = false;
    setRound((n) => n + 1);
  }, [isNew]);

  const markCreated = useCallback(() => {
    created.current = true;
  }, []);

  return { round, markCreated };
}
