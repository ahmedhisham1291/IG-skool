import type { PasswordContext } from '@ig-skool/shared';

import { strings } from '@/strings';
import { AuthFrame, AuthHeading } from '../components/auth-frame';
import { PasswordForm, type SetPasswordAction } from '../components/password-form';
import { type ShownFailure } from '../model/failures';

interface SetPasswordScreenProps {
  action: SetPasswordAction;
  email: string;
  context: PasswordContext;
  initialPassword?: string;
  initialFailure?: ShownFailure;
}

function SetPasswordScreen({ email, ...form }: SetPasswordScreenProps) {
  const t = strings.auth.password;
  return (
    <AuthFrame>
      <AuthHeading title={t.title} body={t.body(email)} />
      <PasswordForm {...form} />
    </AuthFrame>
  );
}

export { SetPasswordScreen };
