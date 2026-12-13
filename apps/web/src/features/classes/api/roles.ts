// Role lists of the class pages, for staffClient (src/lib/data/staff-client.ts, the one client
// since W37). RLS and the progress functions refuse everyone else too.

import type { StaffRole } from '@/lib/access';

/** Teachers read their own classes; admins may read any. */
export const TEACHING_ROLES = ['teacher', 'admin'] as const satisfies readonly StaffRole[];
export const ADMIN_ROLES = ['admin'] as const satisfies readonly StaffRole[];
