'use client';

// Cloudflare Turnstile, the bot check of sign-in (CLAUDE.md, "Stack"). The script is added by
// this component, which the page's nonce already trusts, so the CSP's 'strict-dynamic' lets it
// run; its challenge frame is allowed by frame-src in lib/security-headers.ts. Nothing renders
// while no site key is configured.

import * as React from 'react';

import { cn } from '@/lib/utils';

const SCRIPT_URL = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';

interface TurnstileApi {
  render(
    el: HTMLElement,
    options: {
      sitekey: string;
      action?: string;
      theme: 'light';
      size: 'flexible';
      callback: (token: string) => void;
      'expired-callback': () => void;
      'error-callback': () => void;
      'timeout-callback': () => void;
      'before-interactive-callback': () => void;
      'after-interactive-callback': () => void;
    },
  ): string;
  reset(id: string): void;
  remove(id: string): void;
}

declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

let loading: Promise<TurnstileApi> | null = null;

function loadTurnstile(): Promise<TurnstileApi> {
  if (window.turnstile) return Promise.resolve(window.turnstile);
  loading ??= new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = SCRIPT_URL;
    script.async = true;
    script.onload = () =>
      window.turnstile ? resolve(window.turnstile) : reject(new Error('turnstile'));
    script.onerror = () => {
      loading = null;
      reject(new Error('turnstile'));
    };
    document.head.appendChild(script);
  });
  return loading;
}

export interface TurnstileProps {
  siteKey: string;
  /** A short label Cloudflare shows in its analytics, such as "sign-in". */
  action?: string;
  /** A new pass, or null when it expired or failed: ask for a new one. */
  onToken: (token: string | null) => void;
  /** Cloudflare is about to ask the person for a tap. */
  onInteractive?: () => void;
  /** The tap is done: Cloudflare checks it now. */
  onTapped?: () => void;
  /** Change it to get a fresh pass (each pass works once). */
  resetKey?: number;
  className?: string;
  label: string;
}

function Turnstile({
  siteKey,
  action,
  onToken,
  onInteractive,
  onTapped,
  resetKey = 0,
  className,
  label,
}: TurnstileProps) {
  const box = React.useRef<HTMLDivElement>(null);
  const widget = React.useRef<string | null>(null);
  const onTokenRef = React.useRef(onToken);
  React.useEffect(() => {
    onTokenRef.current = onToken;
  }, [onToken]);
  const onInteractiveRef = React.useRef(onInteractive);
  React.useEffect(() => {
    onInteractiveRef.current = onInteractive;
  }, [onInteractive]);
  const onTappedRef = React.useRef(onTapped);
  React.useEffect(() => {
    onTappedRef.current = onTapped;
  }, [onTapped]);

  React.useEffect(() => {
    let cancelled = false;
    loadTurnstile()
      .then((api) => {
        if (cancelled || !box.current) return;
        widget.current = api.render(box.current, {
          sitekey: siteKey,
          action,
          theme: 'light',
          size: 'flexible',
          callback: (token) => onTokenRef.current(token),
          'expired-callback': () => onTokenRef.current(null),
          'error-callback': () => onTokenRef.current(null),
          // The tap was asked for and did not come in Cloudflare's time.
          'timeout-callback': () => onTokenRef.current(null),
          'before-interactive-callback': () => onInteractiveRef.current?.(),
          'after-interactive-callback': () => onTappedRef.current?.(),
        });
      })
      .catch(() => onTokenRef.current(null));
    return () => {
      cancelled = true;
      if (widget.current) window.turnstile?.remove(widget.current);
      widget.current = null;
    };
  }, [siteKey, action]);

  React.useEffect(() => {
    if (resetKey === 0 || !widget.current) return;
    onTokenRef.current(null);
    window.turnstile?.reset(widget.current);
  }, [resetKey]);

  return (
    <div
      ref={box}
      role="group"
      aria-label={label}
      data-testid="turnstile"
      className={cn('min-h-[65px]', className)}
    />
  );
}

export { Turnstile };
