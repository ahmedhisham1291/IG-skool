// Change a child's first name (update-kid).
import { Controller } from 'react-hook-form';
import { useZodForm } from '@/features/auth';
import { userMessage } from '@/lib/errors';
import { strings } from '@/strings';
import { Button, Input, Notice, Screen, toast } from '@/ui';
import { KidGate } from '../components/KidGate';
import { useBack } from '../hooks/useBack';
import { useKid } from '../hooks/useFamily';
import { useRenameKid } from '../hooks/useKidActions';
import { familyRoutes } from '../model/routes';
import { editKidSchema, type EditKidValues } from '../model/schemas';

const words = strings.family.form;

export interface EditKidViewProps {
  firstName: string;
  onSubmit: (values: EditKidValues) => void;
  submitting: boolean;
  error: string | null;
  onBack: () => void;
  validateOnMount?: boolean;
}

export function EditKidView(props: EditKidViewProps) {
  const form = useZodForm(editKidSchema, { firstName: props.firstName }, props.validateOnMount);
  const submit = () => void form.handleSubmit(props.onSubmit)();
  return (
    <Screen
      testID="edit-kid"
      title={words.editTitle}
      onBack={props.onBack}
      footer={<Button label={words.save} onPress={submit} loading={props.submitting} />}
    >
      {props.error ? <Notice tone="danger" message={props.error} /> : null}
      <Controller
        control={form.control}
        name="firstName"
        render={({ field }) => (
          <Input
            label={words.firstName}
            hint={words.firstNameHint}
            value={field.value}
            onChangeText={field.onChange}
            onBlur={field.onBlur}
            error={form.formState.errors.firstName?.message}
            autoCapitalize="words"
            autoCorrect={false}
            autoComplete="off"
            returnKeyType="done"
            onSubmitEditing={submit}
          />
        )}
      />
    </Screen>
  );
}

export function EditKidScreen({ kidId }: { kidId: string }) {
  const back = useBack(familyRoutes.kid(kidId));
  const query = useKid(kidId);
  const rename = useRenameKid(kidId);
  return (
    <KidGate query={query} onBack={back}>
      {(kid) => (
        <EditKidView
          firstName={kid.display_name ?? ''}
          submitting={rename.isPending}
          error={rename.error ? userMessage(rename.error) : null}
          onBack={back}
          onSubmit={(values) =>
            rename.mutate(values.firstName, {
              onSuccess: () => {
                toast.show(words.saved, 'success');
                back();
              },
            })
          }
        />
      )}
    </KidGate>
  );
}
