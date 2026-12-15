// Violations: a screen calls the panel's server readers itself (G-8). They read Supabase on the
// server; a route calls them and hands the result down as props. The route table is plain data.
import { getCurrentStaff } from '@/lib/access';
import { requireRole } from '@/lib/access/require-role';
import { featureOn } from '@/lib/feature-switches';
import { ROUTES } from '@/lib/access/routes';

export function StaffScreen() {
  return [getCurrentStaff, requireRole, featureOn, ROUTES];
}
