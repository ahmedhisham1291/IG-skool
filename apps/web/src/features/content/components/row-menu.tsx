'use client';

import { Ellipsis } from 'lucide-react';
import { DropdownMenu } from 'radix-ui';

import { cn } from '@/lib/utils';

export interface RowMenuItem {
  label: string;
  onSelect: () => void;
  danger?: boolean;
  /** A short line under the label: what else the action does. */
  hint?: string;
}

/** The "more" button of a row: its less frequent actions, the destructive one last. */
function RowMenu({ label, items }: { label: string; items: RowMenuItem[] }) {
  return (
    <DropdownMenu.Root modal={false}>
      <DropdownMenu.Trigger
        aria-label={label}
        className="flex size-11 shrink-0 items-center justify-center rounded-[10px] text-text-muted transition-colors hover:bg-fill hover:text-ink data-[state=open]:bg-fill data-[state=open]:text-ink"
      >
        <Ellipsis className="size-5" strokeWidth={1.5} aria-hidden />
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content
          align="end"
          sideOffset={4}
          className={cn(
            'z-50 min-w-[200px] rounded-control border border-line bg-surface p-2 shadow-float',
            'data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=closed]:animate-out data-[state=closed]:fade-out-0',
          )}
        >
          {items.map((item) => (
            <DropdownMenu.Item
              key={item.label}
              onSelect={item.onSelect}
              className={cn(
                'flex min-h-11 cursor-pointer flex-col justify-center rounded-[10px] px-3 outline-none type-body data-[highlighted]:bg-fill',
                item.hint ? 'max-w-[320px] py-2' : '',
                item.danger ? 'text-danger' : 'text-ink',
              )}
            >
              {item.label}
              {item.hint ? <span className="text-text-muted type-caption">{item.hint}</span> : null}
            </DropdownMenu.Item>
          ))}
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}

export { RowMenu };
