'use client';

import * as React from 'react';
import { Toast as ToastPrimitive } from 'radix-ui';
import { CircleCheck, CircleExclamationPoint, Info, X } from 'lucide-react';

import { cn } from '@/lib/utils';
import { strings } from '@/strings';
import { ErrorCode } from './error-notice';

export type ToastTone = 'success' | 'error' | 'info';

export interface ToastInput {
  title: string;
  description?: string;
  tone?: ToastTone;
  /** The code of an error, for support (docs/ERROR_CODES.md). */
  code?: string;
}

interface ToastItem extends ToastInput {
  id: number;
}

const noopSubscribe = () => () => {};

const ToastContext = React.createContext<((input: ToastInput) => void) | null>(null);

const TONE_ICON: Record<ToastTone, { icon: typeof Info; className: string }> = {
  success: { icon: CircleCheck, className: 'text-success' },
  error: { icon: CircleExclamationPoint, className: 'text-danger' },
  info: { icon: Info, className: 'text-sky-deep' },
};

/** Put once near the root. Toasts float bottom right, last 5 seconds and can be swiped away. */
function ToastProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = React.useState<ToastItem[]>([]);
  const nextId = React.useRef(0);

  const show = React.useCallback((input: ToastInput) => {
    nextId.current += 1;
    const id = nextId.current;
    setItems((current) => [...current.slice(-2), { ...input, id }]);
  }, []);

  // Radix renders the viewport with an inline style attribute, which the CSP forbids in server
  // HTML. Mounting it after hydration lets React set the style through the DOM instead.
  const mounted = React.useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false,
  );

  function remove(id: number) {
    setItems((current) => current.filter((item) => item.id !== id));
  }

  return (
    <ToastContext value={show}>
      <ToastPrimitive.Provider
        swipeDirection="right"
        duration={5000}
        label={strings.ui.toast.region}
      >
        {children}
        {items.map((item) => (
          <ToastCard key={item.id} item={item} onClose={() => remove(item.id)} />
        ))}
        {mounted ? (
          <ToastPrimitive.Viewport className="fixed right-0 bottom-0 z-[60] flex w-full max-w-[420px] flex-col gap-3 p-6 outline-none" />
        ) : null}
      </ToastPrimitive.Provider>
    </ToastContext>
  );
}

function ToastCard({ item, onClose }: { item: ToastItem; onClose: () => void }) {
  const tone = TONE_ICON[item.tone ?? 'info'];
  const Icon = tone.icon;
  return (
    <ToastPrimitive.Root
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
      className={cn(
        'relative flex items-start gap-3 rounded-control border border-line bg-surface py-4 pr-14 pl-4 shadow-float',
        'data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:slide-in-from-bottom-2',
        'data-[state=closed]:animate-out data-[state=closed]:fade-out-0',
        'data-[swipe=move]:translate-x-(--radix-toast-swipe-move-x) data-[swipe=end]:animate-out',
        'duration-(--duration-screen) ease-(--ease-out)',
      )}
    >
      <Icon
        className={cn('mt-0.5 size-5 shrink-0', tone.className)}
        strokeWidth={1.5}
        aria-hidden
      />
      <div className="flex flex-col gap-1">
        <ToastPrimitive.Title className="font-medium text-ink type-body">
          {item.title}
        </ToastPrimitive.Title>
        {item.description ? (
          <ToastPrimitive.Description className="text-text-muted type-body">
            {item.description}
          </ToastPrimitive.Description>
        ) : null}
        {item.code ? <ErrorCode code={item.code} /> : null}
      </div>
      <ToastPrimitive.Close
        aria-label={strings.ui.toast.close}
        className="absolute top-2 right-2 flex size-11 items-center justify-center rounded-[10px] text-text-muted hover:bg-fill hover:text-ink"
      >
        <X className="size-4" strokeWidth={1.5} aria-hidden />
      </ToastPrimitive.Close>
    </ToastPrimitive.Root>
  );
}

/** Show a toast: `const toast = useToast(); toast({ title: 'Saved', tone: 'success' })`. */
function useToast() {
  const show = React.use(ToastContext);
  if (!show) throw new Error('useToast must be used inside ToastProvider');
  return show;
}

export { ToastProvider, useToast };
