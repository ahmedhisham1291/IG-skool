// Decides when the app offers push notifications (model/prompt.ts) and remembers "Not now".
import { toAppError } from '@ig-skool/shared';
import { useEffect, useState } from 'react';
import { logger } from '@/lib/logger';
import { usePushPromptStore } from '@/lib/pushPrompt';
import { readPromptRecord, writePromptRecord } from '../api/promptRecord';
import type { PushPermission } from '../model/permission';
import {
  dismissed,
  shouldOffer,
  startRecord,
  type PromptReason,
  type PromptRecord,
} from '../model/prompt';

const LATER: PromptReason = { kind: 'later_visit' };

function save(record: PromptRecord) {
  writePromptRecord(record).catch((error: unknown) =>
    logger.error('Saving the push offer failed', { reason: toAppError(error).code }),
  );
}

export interface PushOffer {
  reason: PromptReason | null;
  /** The person said "Not now". */
  dismiss: () => void;
  /** The offer is answered (the system dialog follows). */
  close: () => void;
}

export function usePushOffer(permission: PushPermission | undefined): PushOffer {
  const moment = usePushPromptStore((s) => s.moment);
  const clearMoment = usePushPromptStore((s) => s.clear);
  const [record, setRecord] = useState<PromptRecord | null>(null);
  /** The later-visit offer comes at most once while the role's screens are open. */
  const [answered, setAnswered] = useState(false);

  useEffect(() => {
    let active = true;
    readPromptRecord()
      .catch(() => null)
      .then((stored) => {
        const next = startRecord(stored, new Date());
        if (!stored) save(next);
        if (active) setRecord(next);
      });
    return () => {
      active = false;
    };
  }, []);

  let reason: PromptReason | null = null;
  if (record && permission) {
    const now = new Date();
    if (moment && shouldOffer({ permission, record, now, reason: moment })) reason = moment;
    else if (!answered && shouldOffer({ permission, record, now, reason: LATER })) reason = LATER;
  }

  // A moment that does not lead to an offer is dropped, so it cannot surface later.
  useEffect(() => {
    if (moment && record && permission && reason !== moment) clearMoment();
  }, [moment, record, permission, reason, clearMoment]);

  const close = () => {
    setAnswered(true);
    clearMoment();
  };
  return {
    reason,
    dismiss: () => {
      close();
      if (!record) return;
      const next = dismissed(record, new Date());
      setRecord(next);
      save(next);
    },
    close,
  };
}
