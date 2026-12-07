import { Redirect, Stack, usePathname } from 'expo-router';
import type { ReactNode } from 'react';
import { strings } from '@/strings';
import { userMessage } from '@/lib/errors';
import { Button, ErrorState, Screen } from '@/ui';
import { isAppError } from '@ig-skool/shared';
import { useSignOut } from '../hooks/useAuthActions';
import { useSessionGate } from '../hooks/useSessionGate';
import { canEnter, canOpenSecurity, isAllowedAuthRoute, routeFor } from '../model/route';
import type { RoleGroup } from '../model/types';
import { Splash } from './Splash';

function GateError({ error, retry }: { error: unknown; retry: () => void }) {
  const signOut = useSignOut();
  const offline = isAppError(error) && error.code === 'network';
  return (
    <Screen
      footer={
        <Button
          label={strings.home.signOut}
          variant="text"
          onPress={() => signOut.mutate()}
          loading={signOut.isPending}
        />
      }
    >
      <ErrorState offline={offline} message={userMessage(error)} onRetry={retry} />
    </Screen>
  );
}

/** `app/index.tsx`: sends a person to where their session belongs. */
export function SessionRedirect() {
  const { gate, error, retry } = useSessionGate();
  if (error) return <GateError error={error} retry={retry} />;
  const target = routeFor(gate);
  if (!target) return <Splash />;
  return <Redirect href={target} />;
}

/** `(auth)/_layout.tsx`: keeps a session on the sign-in step it has to finish. */
export function AuthGroupLayout() {
  const pathname = usePathname();
  const { gate, error, retry } = useSessionGate();
  if (error && gate.status === 'loading') return <GateError error={error} retry={retry} />;
  const target = routeFor(gate);
  if (target && !isAllowedAuthRoute(pathname, gate)) return <Redirect href={target} />;
  return <Stack screenOptions={{ headerShown: false, animation: 'fade' }} />;
}

/** `app/security/_layout.tsx`: only a strong parent or teacher opens the Security screens. */
export function SecurityGuard({ children }: { children: ReactNode }) {
  const { gate, error, retry } = useSessionGate();
  if (error && gate.status === 'loading') return <GateError error={error} retry={retry} />;
  const target = routeFor(gate);
  if (!target) return <Splash />;
  if (!canOpenSecurity(gate)) return <Redirect href={target} />;
  return <>{children}</>;
}

/** `(kid)`, `(parent)` and `(teacher)` layouts: only a strong session of that role enters. */
export function RoleGroupGuard({ group, children }: { group: RoleGroup; children: ReactNode }) {
  const { gate, error, retry } = useSessionGate();
  if (error && gate.status === 'loading') return <GateError error={error} retry={retry} />;
  const target = routeFor(gate);
  if (!target) return <Splash />;
  if (!canEnter(group, gate)) return <Redirect href={target} />;
  return <>{children}</>;
}
