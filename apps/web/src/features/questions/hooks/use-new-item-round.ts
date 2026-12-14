'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * A key for the editor of a new question or quiz. With cacheComponents, Next.js keeps a page it
 * leaves in a hidden <Activity> and shows it again on the next visit, form and all. Once a create
 * succeeded, the key changes when the page is hidden (its effects are cleaned up), so the next
 * "New ..." opens an empty editor; a page left before saving keeps what was typed (docs/adr/0060).
 */
export function useNewItemRound(isNew: boolean) {
  const [round, setRound] = useState(0);
  const created = useRef(false);

  useEffect(() => {
    if (!isNew) return;
    return () => {
      if (!created.current) return;
      created.current = false;
      setRound((n) => n + 1);
    };
  }, [isNew]);

  const markCreated = useCallback(() => {
    created.current = true;
  }, []);

  return { round, markCreated };
}
