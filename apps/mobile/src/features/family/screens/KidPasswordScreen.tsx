// Set a new password for a child (update-kid). Their other phones are signed out.
import { useMemo } from 'react';
import { Controller, useWatch } from 'react-hook-form';
import { meterLevel, useZodForm } from '@/features/auth';
import { userMessage } from '@/lib/errors';
import { strings } from '@/strings';
import { Button, Notice, PasswordInput, Screen, toast } from '@/ui';
import { KidGate } from '../components/KidGate';
import { useBack } from '../hooks/useBack';
import { useKid } from '../hooks/useFamily';
import { useResetKidPassword } from '../hooks/useKidActions';
import { familyRoutes } from '../model/routes';
import { kidPasswordSchema, type KidPasswordValues } from '../model/schemas';
import { kidName } from '../model/summary';

const words = strings.family.form;

export interface KidPasswordViewProps {
  name: string;
  username: string;
  onSubmit: (values: KidPasswordValues) => void;
  submitting: boolean;
  error: string | null;
  onBack: () => void;
  initial?: string;
  validateOnMount?: boolean;
}

export function KidPasswordView(props: KidPasswordViewProps) {
  const context = useMemo(
    () => ({ username: props.username, firstName: props.name }),
    [props.username, props.name],
  );
  const form = useZodForm(
    kidPasswordSchema(context),
    { password: props.initial ?? '' },
    props.validateOnMount,
  );
  const password = useWatch({ control: form.control, name: 'password' });
  const submit = () => void form.handleSubmit(props.onSubmit)();
  return (
    <Screen
      testID="kid-password"
      title={words.passwordTitle}
      subtitle={words.passwordSubtitle(props.name)}
      onBack={props.onBack}
      footer={<Button label={words.setPassword} onPress={submit} loading={props.submitting} />}
    >
      {props.error ? <Notice tone="danger" message={props.error} /> : null}
      <Controller
        control={form.control}
        name="password"
        render={({ field }) => (
          <PasswordInput
            label={words.newPassword}
            purpose="new"
            hint={words.passwordHint}
            value={field.value}
            onChangeText={field.onChange}
            onBlur={field.onBlur}
            error={form.formState.errors.password?.message}
            strength={meterLevel(password ?? '', context)}
            returnKeyType="go"
            onSubmitEditing={submit}
          />
        )}
      />
    </Screen>
  );
}

export function KidPasswordScreen({ kidId }: { kidId: string }) {
  const back = useBack(familyRoutes.kid(kidId));
  const query = useKid(kidId);
  const reset = useResetKidPassword(kidId);
  return (
    <KidGate query={query} onBack={back}>
      {(kid) => (
        <KidPasswordView
          name={kidName(kid)}
          username={kid.username}
          submitting={reset.isPending}
          error={reset.error ? userMessage(reset.error) : null}
          onBack={back}
          onSubmit={(values) =>
            reset.mutate(values.password, {
              onSuccess: () => {
                toast.show(words.passwordSet, 'success');
                back();
              },
            })
          }
        />
      )}
    </KidGate>
  );
}
