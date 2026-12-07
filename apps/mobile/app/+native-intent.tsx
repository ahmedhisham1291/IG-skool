// Every link from outside the app is checked before routing (src/lib/deepLinks.ts).
import { safeSystemPath } from '@/lib/deepLinks';

export function redirectSystemPath({ path, initial }: { path: string; initial: boolean }) {
  try {
    return safeSystemPath(path, initial);
  } catch {
    return '/';
  }
}
