// The second step of adding a child: first name, username and password.
import { useEffect } from 'react';
import { Controller, useWatch } from 'react-hook-form';
import { StyleSheet, View } from 'react-native';
import { meterLevel, useZodForm } from '@/features/auth';
import { strings } from '@/strings';
import { Button, Input, Notice, PasswordInput, Screen, space } from '@/ui';
import { addKidSchema, type AddKidValues } from '../model/schemas';
import type { KidField } from '../model/errors';

const words = strings.family.form;

export interface KidDetailsStepProps {
  onSubmit: (values: AddKidValues) => void;
  submitting: boolean;
  /** A refusal that belongs to no field. */
  error: string | null;
  /** A refusal that belongs to one field, shown under it. */
  fieldError: { field: KidField; message: string } | null;
  onBack: () => void;
  initial?: Partial<AddKidValues>;
  validateOnMount?: boolean;
}

export function KidDetailsStep(props: KidDetailsStepProps) {
  const form = useZodForm(
    addKidSchema,
    {
      firstName: props.initial?.firstName ?? '',
      username: props.initial?.username ?? '',
      password: props.initial?.password ?? '',
    },
    props.validateOnMount,
  );
  const { setError } = form;
  const { fieldError } = props;
  useEffect(() => {
    if (fieldError) setError(fieldError.field, { message: fieldError.message });
  }, [fieldError, setError]);
  const errors = form.formState.errors;
  const [firstName, username, password] = useWatch({
    control: form.control,
    name: ['firstName', 'username', 'password'],
  });
  const submit = () => void form.handleSubmit(props.onSubmit)();
  return (
    <Screen
      testID="add-kid-details"
      title={words.addTitle}
      subtitle={words.addSubtitle}
      onBack={props.onBack}
      footer={<Button label={words.add} onPress={submit} loading={props.submitting} />}
    >
      {props.error ? <Notice tone="danger" message={props.error} /> : null}
      <View style={styles.form}>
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
              error={errors.firstName?.message}
              autoCapitalize="words"
              autoCorrect={false}
              autoComplete="off"
              textContentType="none"
              returnKeyType="next"
            />
          )}
        />
        <Controller
          control={form.control}
          name="username"
          render={({ field }) => (
            <Input
              label={words.username}
              hint={words.usernameHint}
              value={field.value}
              onChangeText={field.onChange}
              onBlur={field.onBlur}
              error={errors.username?.message}
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="off"
              textContentType="none"
              returnKeyType="next"
            />
          )}
        />
        <Controller
          control={form.control}
          name="password"
          render={({ field }) => (
            <PasswordInput
              label={words.password}
              purpose="new"
              hint={words.passwordHint}
              value={field.value}
              onChangeText={field.onChange}
              onBlur={field.onBlur}
              error={errors.password?.message}
              strength={meterLevel(password ?? '', { username, firstName })}
              returnKeyType="go"
              onSubmitEditing={submit}
            />
          )}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({ form: { gap: space(5) } });
