// Adding a child: the guardian consent from the server first, then the child's details and
// create-kid with the version the parent accepted. When the words changed in between,
// create-kid refuses it and the parent reads the new words.
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { showError } from '@/lib/errors';
import { askForPushAfter } from '@/lib/pushPrompt';
import { toViewState } from '@/lib/viewState';
import { strings } from '@/strings';
import { toast } from '@/ui';
import { ConsentStep } from '../components/ConsentStep';
import { KidDetailsStep } from '../components/KidDetailsStep';
import { useBack } from '../hooks/useBack';
import { useGuardianConsent } from '../hooks/useFamily';
import { useCreateKid } from '../hooks/useKidActions';
import { isConsentOutdated } from '../model/consent';
import { fieldOfError } from '../model/errors';
import { familyRoutes } from '../model/routes';

export function AddKidScreen() {
  const router = useRouter();
  const back = useBack(familyRoutes.home);
  const consent = useGuardianConsent();
  const [acceptedVersion, setAcceptedVersion] = useState<string | null>(null);
  const [ticked, setTicked] = useState(false);
  const [changed, setChanged] = useState(false);
  const create = useCreateKid();

  if (acceptedVersion === null) {
    return (
      <ConsentStep
        state={toViewState(consent)}
        accepted={ticked}
        changed={changed}
        onToggle={() => setTicked((value) => !value)}
        onContinue={() => {
          if (consent.data) setAcceptedVersion(consent.data.version);
        }}
        onRetry={() => void consent.refetch()}
        onBack={back}
      />
    );
  }

  const field = create.error ? fieldOfError(create.error) : null;
  const message = create.error ? showError(create.error) : null;
  return (
    <KidDetailsStep
      submitting={create.isPending}
      error={field ? null : message}
      fieldError={field && message ? { field, message: message.message } : null}
      onBack={() => setAcceptedVersion(null)}
      onSubmit={(values) =>
        create.mutate(
          {
            first_name: values.firstName,
            username: values.username,
            school_year: values.schoolYear,
            consent_text_version: acceptedVersion,
          },
          {
            onSuccess: ({ kid }) => {
              toast.show(strings.family.form.added(kid.first_name), 'success');
              router.replace(familyRoutes.kid(kid.id));
              askForPushAfter({ kind: 'kid_added', name: kid.first_name });
            },
            onError: (error) => {
              if (!isConsentOutdated(error)) return;
              create.reset();
              setTicked(false);
              setChanged(true);
              setAcceptedVersion(null);
              void consent.refetch();
            },
          },
        )
      }
    />
  );
}
