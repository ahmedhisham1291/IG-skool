// Adding a child: the guardian consent first, then the child's details and create-kid.
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { userMessage } from '@/lib/errors';
import { askForPushAfter } from '@/lib/pushPrompt';
import { strings } from '@/strings';
import { haptics, toast } from '@/ui';
import { ConsentStep } from '../components/ConsentStep';
import { KidDetailsStep } from '../components/KidDetailsStep';
import { useBack } from '../hooks/useBack';
import { useCreateKid } from '../hooks/useKidActions';
import { GUARDIAN_CONSENT_VERSION } from '../model/consent';
import { fieldOfError } from '../model/errors';
import { familyRoutes } from '../model/routes';

export function AddKidScreen() {
  const router = useRouter();
  const back = useBack(familyRoutes.home);
  const [step, setStep] = useState<'consent' | 'details'>('consent');
  const [accepted, setAccepted] = useState(false);
  const create = useCreateKid();

  if (step === 'consent') {
    return (
      <ConsentStep
        accepted={accepted}
        onToggle={() => setAccepted((value) => !value)}
        onContinue={() => setStep('details')}
        onBack={back}
      />
    );
  }

  const field = create.error ? fieldOfError(create.error) : null;
  const message = create.error ? userMessage(create.error) : null;
  return (
    <KidDetailsStep
      submitting={create.isPending}
      error={field ? null : message}
      fieldError={field && message ? { field, message } : null}
      onBack={() => setStep('consent')}
      onSubmit={(values) =>
        create.mutate(
          {
            first_name: values.firstName,
            username: values.username,
            password: values.password,
            consent_text_version: GUARDIAN_CONSENT_VERSION,
          },
          {
            onSuccess: ({ kid }) => {
              haptics.success();
              toast.show(strings.family.form.added(kid.first_name), 'success');
              router.replace(familyRoutes.kid(kid.id));
              askForPushAfter({ kind: 'kid_added', name: kid.first_name });
            },
          },
        )
      }
    />
  );
}
