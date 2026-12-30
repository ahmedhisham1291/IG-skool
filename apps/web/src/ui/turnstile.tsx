'use client';

// Cloudflare Turnstile, the bot check of sign-in (CLAUDE.md, "Stack"). The script is added by
// this component, which the page's nonce already trusts, so the CSP's 'strict-dynamic' lets it
// run; its challenge frame is allowed by frame-src in lib/security-headers.ts. Nothing renders
// while no site key is configured.

import * as React from 'react';

import { TURNSTILE_SCRIPT_URL } from './turnstile-script';

interface TurnstileApi {
  render(
    el: HTMLElement,
    options: {
      sitekey: string;
      action?: string;
      theme: 'light';
      size: 'flexible';
      appearance: 'interaction-only';
      'retry-interval': number;
      callback: (token: string) => void;
      'expired-callback': () => void;
      'error-callback': (code?: string) => void;
      'timeout-callback': () => void;
      'before-interactive-callback': () => void;
      'after-interactive-callback': () => void;
    },
  ): string;
  remove(id: string): void;
}

/** The wait before Cloudflare tries a failed check again. */
const RETRY_INTERVAL_MS = 1500;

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
    script.src = TURNSTILE_SCRIPT_URL;
    script.async = true;
    // A failed load is forgotten, so the next widget loads the script again.
    const fail = () => {
      loading = null;
      script.remove();
      reject(new Error('turnstile'));
    };
    script.onload = () => (window.turnstile ? resolve(window.turnstile) : fail());
    script.onerror = fail;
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
  /** So many failed tries are left to Cloudflare's own retry before `onToken(null)`. */
  quietErrors?: number;
  /** Cloudflare's number for a failed check, just before `onToken(null)`. */
  onReason?: (code: string) => void;
  /** Cloudflare's script did not load, so no pass will come. */
  onLoadError?: () => void;
  className?: string;
  label: string;
}

function Turnstile({
  siteKey,
  action,
  onToken,
  onInteractive,
  onTapped,
  quietErrors = 0,
  onReason,
  onLoadError,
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
  const onReasonRef = React.useRef(onReason);
  React.useEffect(() => {
    onReasonRef.current = onReason;
  }, [onReason]);
  const onLoadErrorRef = React.useRef(onLoadError);
  React.useEffect(() => {
    onLoadErrorRef.current = onLoadError;
  }, [onLoadError]);

  React.useEffect(() => {
    let cancelled = false;
    let errors = 0;
    loadTurnstile()
      .then((api) => {
        if (cancelled || !box.current) return;
        widget.current = api.render(box.current, {
          sitekey: siteKey,
          action,
          theme: 'light',
          size: 'flexible',
          // Out of sight unless Cloudflare asks for a tap (docs/adr/0150).
          appearance: 'interaction-only',
          // Cloudflare tries a failed check again by itself; its own wait is 8 seconds.
          'retry-interval': RETRY_INTERVAL_MS,
          callback: (token) => onTokenRef.current(token),
          'expired-callback': () => onTokenRef.current(null),
          'error-callback': (code) => {
            errors += 1;
            if (errors <= quietErrors) return;
            errors = 0;
            if (code) onReasonRef.current?.(String(code));
            onTokenRef.current(null);
          },
          // The tap was asked for and did not come in Cloudflare's time.
          'timeout-callback': () => onTokenRef.current(null),
          'before-interactive-callback': () => onInteractiveRef.current?.(),
          'after-interactive-callback': () => onTappedRef.current?.(),
        });
      })
      .catch(() => {
        if (cancelled) return;
        onTokenRef.current(null);
        onLoadErrorRef.current?.();
      });
    return () => {
      cancelled = true;
      if (widget.current) window.turnstile?.remove(widget.current);
      widget.current = null;
    };
  }, [siteKey, action, quietErrors]);

  return (
    <div ref={box} role="group" aria-label={label} data-testid="turnstile" className={className} />
  );
}

export { Turnstile };
