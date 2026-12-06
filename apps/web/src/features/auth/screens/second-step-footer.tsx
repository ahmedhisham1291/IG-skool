import { strings } from '@/strings';
import { SignOutButton } from '../components/sign-out-button';

/** Under the second step: who to ask when both ways are lost, and a way out. */
function SecondStepFooter({ signOut }: { signOut: () => Promise<void> }) {
  const t = strings.auth.verify;
  return (
    <div className="mt-10 flex flex-col items-start gap-2 border-t border-line pt-6">
      <p className="text-text-muted type-body">{t.lost}</p>
      <SignOutButton action={signOut} label={t.signOut} variant="tertiary" />
    </div>
  );
}

export { SecondStepFooter };
