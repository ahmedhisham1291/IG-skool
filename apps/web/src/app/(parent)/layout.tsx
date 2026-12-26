import { redirect } from 'next/navigation';
import { Suspense } from 'react';

import { IdleGuard, NoticeToast, keepAlive, signOut } from '@/features/auth';
import { ParentShell } from '@/features/parent';
import {
  IDLE_PING_MS,
  IDLE_TIMEOUT_MS,
  IDLE_WARNING_MS,
  ROUTES,
  getCurrentParent,
} from '@/lib/access';

export default async function ParentLayout({ children }: LayoutProps<'/'>) {
  // The proxy guards every route; the layout checks again so no page relies on it alone.
  const parent = await getCurrentParent();
  if (!parent) redirect(ROUTES.signIn);
  return (
    <ParentShell user={parent.displayName || parent.email} signOut={signOut}>
      {children}
      <IdleGuard
        timeoutMs={IDLE_TIMEOUT_MS}
        warningMs={IDLE_WARNING_MS}
        pingMs={IDLE_PING_MS}
        keepAlive={keepAlive}
        signOut={signOut}
      />
      <Suspense fallback={null}>
        <NoticeToast />
      </Suspense>
    </ParentShell>
  );
}
