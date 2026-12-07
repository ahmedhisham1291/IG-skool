'use client';

import { ChevronDown, LogOut, ShieldCheck } from 'lucide-react';
import Link from 'next/link';
import { DropdownMenu } from 'radix-ui';
import * as React from 'react';

import { cn } from '@/lib/utils';
import { strings } from '@/strings';
import { initials } from '../model/nav';

export interface PanelUser {
  displayName: string;
  email: string;
  roleLabel: string;
}

/** The account button in the header: who is signed in, and Sign out. */
function UserMenu({ user, signOut }: { user: PanelUser; signOut: () => Promise<void> }) {
  const [pending, startTransition] = React.useTransition();
  const name = user.displayName || user.email;
  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger
        aria-label={`${name} ${user.roleLabel}, ${strings.panel.accountMenu}`}
        className="flex h-11 items-center gap-3 rounded-control pr-2 pl-1 text-left transition-colors hover:bg-fill data-[state=open]:bg-fill"
      >
        {/* The initials are drawn by CSS, so they are not text that the account name must contain. */}
        <span
          aria-hidden
          data-initials={initials(user.displayName, user.email)}
          className="flex size-9 items-center justify-center rounded-full border border-line bg-surface font-display text-sm font-medium text-ink before:content-[attr(data-initials)]"
        />
        <span className="hidden flex-col sm:flex">
          <span className="font-medium text-ink type-body">{name}</span>
          <span className="text-text-muted type-caption">{user.roleLabel}</span>
        </span>
        <ChevronDown className="size-4 text-text-muted" strokeWidth={1.5} aria-hidden />
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content
          align="end"
          sideOffset={8}
          className={cn(
            'z-50 min-w-[240px] rounded-control border border-line bg-surface p-2 shadow-float',
            'data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=closed]:animate-out data-[state=closed]:fade-out-0',
          )}
        >
          <div className="px-3 py-2">
            <p className="font-medium text-ink type-body">{name}</p>
            <p className="truncate text-text-muted type-caption">{user.email}</p>
          </div>
          <DropdownMenu.Separator className="my-1 h-px bg-line" />
          <DropdownMenu.Item
            asChild
            className="flex h-11 cursor-pointer items-center gap-3 rounded-[10px] px-3 text-ink outline-none type-body data-[highlighted]:bg-fill"
          >
            <Link href="/account/security">
              <ShieldCheck className="size-5 text-text-muted" strokeWidth={1.5} aria-hidden />
              {strings.panel.security}
            </Link>
          </DropdownMenu.Item>
          <DropdownMenu.Item
            disabled={pending}
            onSelect={(event) => {
              event.preventDefault();
              startTransition(() => signOut());
            }}
            className="flex h-11 cursor-pointer items-center gap-3 rounded-[10px] px-3 text-ink outline-none type-body data-[highlighted]:bg-fill"
          >
            <LogOut className="size-5 text-text-muted" strokeWidth={1.5} aria-hidden />
            {strings.panel.signOut}
          </DropdownMenu.Item>
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}

export { UserMenu };
