import type { Metadata } from 'next';

import { SetPasswordScreen, getPasswordContext, setPassword } from '@/features/auth';
import { strings } from '@/strings';

export const metadata: Metadata = { title: strings.auth.password.title };

export default async function SetPasswordPage() {
  const context = await getPasswordContext();
  return <SetPasswordScreen action={setPassword} email={context.email} context={context} />;
}
