import { redirect } from 'next/navigation';

import { ROUTES } from '@/features/access';

// The proxy sends a signed-in staff member to their home before this runs.
export default function Root() {
  redirect(ROUTES.signIn);
}
