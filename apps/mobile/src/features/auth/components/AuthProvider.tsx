import type { ReactNode } from 'react';
import { env } from '@/lib/env';
import { useKidSessionWatch } from '../hooks/useKidSessionWatch';
import { useSessionSync } from '../hooks/useSessionSync';

/** Follows the Supabase session for the whole app. Put inside the query provider. */
export function AuthProvider({ children }: { children: ReactNode }) {
  useSessionSync(env.supabase !== null);
  useKidSessionWatch();
  return <>{children}</>;
}
