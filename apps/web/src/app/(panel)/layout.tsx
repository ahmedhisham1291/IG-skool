import { redirect } from 'next/navigation';
import { Suspense } from 'react';

import {
  IDLE_PING_MS,
  IDLE_TIMEOUT_MS,
  IDLE_WARNING_MS,
  ROUTES,
  canReach,
  getCurrentStaff,
} from '@/lib/access';
import { IdleGuard, NoticeToast, keepAlive, signOut } from '@/features/auth';
import { PanelShell, allNavItems, navFor } from '@/features/panel';
import { currentFeatureSwitches } from '@/lib/feature-switches';
import { strings } from '@/strings';

export default async function PanelLayout({ children }: LayoutProps<'/'>) {
  // The proxy guards every route; the layout checks again so no page relies on it alone.
  const staff = await getCurrentStaff();
  if (!staff) redirect(ROUTES.signIn);

  const switches = await currentFeatureSwitches();
  const items = navFor(
    allNavItems(strings.panel.nav),
    (href) => canReach(staff.role, href),
    switches,
  );
  return (
    <PanelShell
      items={items}
      user={{
        displayName: staff.displayName,
        email: staff.email,
        roleLabel: strings.panel.roles[staff.role],
      }}
      signOut={signOut}
    >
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
    </PanelShell>
  );
}
