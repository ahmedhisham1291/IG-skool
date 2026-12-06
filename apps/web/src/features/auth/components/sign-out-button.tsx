'use client';

import { LogOut } from 'lucide-react';
import { useFormStatus } from 'react-dom';

import { Button, type ButtonProps } from '@/ui/button';

/** A button that signs out through a server action. Pass the `signOut` action of this feature. */
function SignOutButton({
  action,
  label,
  icon = false,
  ...props
}: Omit<ButtonProps, 'formAction' | 'type'> & {
  action: () => Promise<void>;
  label: string;
  icon?: boolean;
}) {
  return (
    <form action={action}>
      <Submit label={label} icon={icon} {...props} />
    </form>
  );
}

function Submit({
  label,
  icon,
  ...props
}: Omit<ButtonProps, 'type'> & { label: string; icon: boolean }) {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" loading={pending} {...props}>
      {icon && !pending ? <LogOut strokeWidth={1.5} aria-hidden /> : null}
      {label}
    </Button>
  );
}

export { SignOutButton };
