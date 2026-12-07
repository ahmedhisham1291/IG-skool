'use client';

// The Turnstile pass of a WhatsApp code send (adr 0026). While Turnstile is off (no site key),
// `ready` is always true and `token` stays undefined. Each pass works once: `renew` after a try.

import * as React from 'react';

export interface StepCaptcha {
  siteKey: string | null;
  token: string | undefined;
  ready: boolean;
  round: number;
  setToken: (token: string | null) => void;
  renew: () => void;
}

export function useStepCaptcha(siteKey: string | null): StepCaptcha {
  const [token, setToken] = React.useState<string | null>(null);
  const [round, setRound] = React.useState(0);
  const renew = React.useCallback(() => {
    if (!siteKey) return;
    setToken(null);
    setRound((n) => n + 1);
  }, [siteKey]);
  return {
    siteKey,
    token: siteKey && token ? token : undefined,
    ready: !siteKey || token !== null,
    round,
    setToken,
    renew,
  };
}
