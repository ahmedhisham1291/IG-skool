import type { ComponentProps } from 'react';

import { ROUTES } from '@/lib/access/routes';
import { AuthFrame } from '../components/auth-frame';
import { SignUpFlow } from '../components/sign-up-flow';

type SignUpScreenProps = Omit<ComponentProps<typeof SignUpFlow>, 'signInHref'>;

/** A parent's new account (docs/adr/0122): the form, then the code from the email. */
function SignUpScreen(props: SignUpScreenProps) {
  return (
    <AuthFrame>
      <SignUpFlow signInHref={ROUTES.signIn} {...props} />
    </AuthFrame>
  );
}

export { SignUpScreen };
