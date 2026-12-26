import { Controller, useWatch, type Control, type FieldValues } from 'react-hook-form';
import type { NewPasswordFields as Values, PasswordContext } from '@ig-skool/shared';
import { strings } from '@/strings';
import { PasswordInput } from '@/ui';
import { meterLevel } from '../model/password';

export interface NewPasswordFieldsProps<T extends Values & FieldValues> {
  /** The form's control; its values hold `password` and `confirm`. */
  control: Control<T, unknown, T>;
  label: string;
  /** What the password must not contain, for the meter. */
  context: PasswordContext;
  errors: { password?: { message?: string }; confirm?: { message?: string } };
  onSubmit: () => void;
}

/** A new password, typed twice, on every screen where one is chosen. */
export function NewPasswordFields<T extends Values & FieldValues>(
  props: NewPasswordFieldsProps<T>,
) {
  const { errors } = props;
  // Only the two fields every such form has are used here.
  const control = props.control as unknown as Control<Values>;
  const password = useWatch({ control, name: 'password' });
  return (
    <>
      <Controller
        control={control}
        name="password"
        render={({ field }) => (
          <PasswordInput
            label={props.label}
            purpose="new"
            hint={strings.auth.signUp.passwordHint}
            value={field.value}
            onChangeText={field.onChange}
            onBlur={field.onBlur}
            error={errors.password?.message}
            strength={meterLevel(password ?? '', props.context)}
            returnKeyType="next"
          />
        )}
      />
      <Controller
        control={control}
        name="confirm"
        render={({ field }) => (
          <PasswordInput
            label={strings.password.repeat}
            purpose="new"
            value={field.value}
            onChangeText={field.onChange}
            onBlur={field.onBlur}
            error={errors.confirm?.message}
            returnKeyType="go"
            onSubmitEditing={props.onSubmit}
          />
        )}
      />
    </>
  );
}
