// Clean: a route reads the signed-in staff member and a feature switch, and passes them down.
import { getCurrentStaff } from '@/lib/access';
import { featureOn } from '@/lib/feature-switches';

export default async function Page() {
  return [await getCurrentStaff(), await featureOn('attachments')];
}
