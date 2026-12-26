'use client';

import { Check, ChevronDown } from 'lucide-react';
import { DropdownMenu } from 'radix-ui';

import { cn } from '@/lib/utils';
import { strings } from '@/strings';

const t = strings.content.access;

interface AccessMenuProps {
  /** The lesson's title, for the control's name. */
  title: string;
  free: boolean;
  /** Left out for an editor, who sees the label only: an admin decides (docs/adr/0127). */
  onChange?: (free: boolean) => void;
  disabled?: boolean;
}

const chip = (free: boolean) =>
  cn(
    'inline-flex h-6 min-w-[62px] items-center justify-center gap-1 rounded-full px-2.5 type-caption font-medium',
    free ? 'bg-success-soft text-success' : 'bg-fill text-text-muted',
  );

/** "Free" or "Pro" on a lesson: a plain label, and for an admin a menu to change it. */
function AccessMenu({ title, free, onChange, disabled }: AccessMenuProps) {
  if (!onChange) return <span className={cn(chip(free), 'shrink-0')}>{t.label(free)}</span>;
  return (
    <DropdownMenu.Root modal={false}>
      <DropdownMenu.Trigger
        aria-label={t.change(title, free)}
        disabled={disabled}
        className="flex h-11 shrink-0 items-center rounded-[10px] px-1 hover:bg-fill disabled:opacity-50 data-[state=open]:bg-fill"
      >
        <span className={chip(free)}>
          {t.label(free)}
          <ChevronDown className="size-3" strokeWidth={1.5} aria-hidden />
        </span>
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content
          align="end"
          sideOffset={4}
          className="z-50 max-w-[320px] min-w-[240px] rounded-control border border-line bg-surface p-2 shadow-float"
        >
          <DropdownMenu.RadioGroup
            value={free ? 'free' : 'pro'}
            onValueChange={(value) => onChange(value === 'free')}
          >
            {[true, false].map((option) => (
              <DropdownMenu.RadioItem
                key={t.label(option)}
                value={option ? 'free' : 'pro'}
                className="relative flex min-h-11 cursor-pointer flex-col justify-center rounded-[10px] py-2 pr-9 pl-3 text-ink outline-none type-body data-[highlighted]:bg-fill"
              >
                {t.label(option)}
                <span className="text-text-muted type-caption">{t.meaning(option)}</span>
                <DropdownMenu.ItemIndicator className="absolute top-3.5 right-3">
                  <Check className="size-4" strokeWidth={1.5} aria-hidden />
                </DropdownMenu.ItemIndicator>
              </DropdownMenu.RadioItem>
            ))}
          </DropdownMenu.RadioGroup>
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}

export { AccessMenu };
