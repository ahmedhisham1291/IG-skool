// The second step of adding a child: first name, username and school year. Kids have no password: they
// sign in with a code from the parent's app (adr 0025).
import { useEffect } from 'react';
import { Controller } from 'react-hook-form';
import { StyleSheet, View } from 'react-native';
import { useZodForm } from '@/features/auth';
import { strings } from '@/strings';
import { Button, Input, Notice, Screen, space, type ErrorWords } from '@/ui';
import { addKidSchema, type AddKidValues } from '../model/schemas';
import type { KidField } from '../model/errors';
import { SchoolYearPicker } from './SchoolYearPicker';

const words = strings.family.form;

export interface KidDetailsStepProps {
  onSubmit: (values: AddKidValues) => void;
  submitting: boolean;
  /** A refusal that belongs to no field. */
  error: ErrorWords | null;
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
      schoolYear: props.initial?.schoolYear,
    },
    props.validateOnMount,
  );
  const { setError } = form;
  const { fieldError } = props;
  useEffect(() => {
    if (fieldError) setError(fieldError.field, { message: fieldError.message });
  }, [fieldError, setError]);
  const errors = form.formState.errors;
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
              returnKeyType="done"
            />
          )}
        />
        <Controller
          control={form.control}
          name="schoolYear"
          render={({ field }) => (
            <SchoolYearPicker
              value={field.value}
              onChange={field.onChange}
              error={errors.schoolYear?.message}
            />
          )}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({ form: { gap: space(5) } });
