'use client';

import { MessageCircle, Smartphone } from 'lucide-react';

import { cn } from '@/lib/utils';
import { strings } from '@/strings';
import type { MethodKind } from '../model/factors';

// Two rows separated by space, each a large radio target with an icon, a title and one line.

interface MethodChoiceProps {
  value: MethodKind;
  onChange: (value: MethodKind) => void;
  whatsappOn: boolean;
}

function MethodChoice({ value, onChange, whatsappOn }: MethodChoiceProps) {
  const t = strings.auth.setup;
  const options: Array<{
    kind: MethodKind;
    title: string;
    body: string;
    icon: typeof Smartphone;
    badge?: string;
  }> = [
    { kind: 'totp', title: t.totpTitle, body: t.totpBody, icon: Smartphone, badge: t.recommended },
  ];
  if (whatsappOn) {
    options.push({
      kind: 'whatsapp',
      title: t.whatsappTitle,
      body: t.whatsappBody,
      icon: MessageCircle,
    });
  }
  return (
    <fieldset className="flex flex-col gap-3">
      <legend className="sr-only">{t.title}</legend>
      {options.map(({ kind, title, body, icon: Icon, badge }) => {
        const checked = value === kind;
        return (
          <label
            key={kind}
            className={cn(
              'relative flex cursor-pointer items-start gap-4 rounded-card border bg-surface p-5',
              'transition-[border-color,box-shadow] duration-(--duration-press) ease-(--ease-out)',
              'has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-sky-deep',
              checked
                ? 'border-ink shadow-[inset_0_0_0_1px_var(--ink)]'
                : 'border-line hover:border-ink/30',
            )}
          >
            <input
              type="radio"
              name="method"
              value={kind}
              checked={checked}
              onChange={() => onChange(kind)}
              className="peer sr-only"
            />
            <span className="flex size-11 shrink-0 items-center justify-center rounded-full border border-line bg-paper">
              <Icon className="size-5 text-ink" strokeWidth={1.5} aria-hidden />
            </span>
            <span className="flex flex-1 flex-col gap-1">
              <span className="flex items-center gap-2">
                <span className="font-medium text-ink type-body-lg">{title}</span>
                {badge ? (
                  <span className="rounded-full border border-brass/40 px-2 py-0.5 text-brass-deep type-caption">
                    {badge}
                  </span>
                ) : null}
              </span>
              <span className="text-text-muted type-body">{body}</span>
            </span>
            <span
              aria-hidden
              className={cn(
                'mt-1 flex size-5 shrink-0 items-center justify-center rounded-full border',
                checked ? 'border-ink' : 'border-line',
              )}
            >
              {checked ? <span className="size-2.5 rounded-full bg-ink" /> : null}
            </span>
          </label>
        );
      })}
    </fieldset>
  );
}

export { MethodChoice };
