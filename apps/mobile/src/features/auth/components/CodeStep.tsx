import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { strings } from '@/strings';
import { Button, CodeInput, space } from '@/ui';
import { codeSchema } from '../model/schemas';

export interface CodeStepProps {
  label: string;
  submitLabel: string;
  onSubmit: (code: string) => void;
  submitting: boolean;
  initialCode?: string;
  autoFocus?: boolean;
}

/** A 6-digit code with its submit button. Submits by itself when the last digit arrives. */
export function CodeStep({
  label,
  submitLabel,
  onSubmit,
  submitting,
  initialCode,
  autoFocus = true,
}: CodeStepProps) {
  const [code, setCode] = useState(initialCode ?? '');
  const [touched, setTouched] = useState(false);
  const valid = codeSchema.safeParse(code).success;
  const submit = (value = code) => {
    setTouched(true);
    if (codeSchema.safeParse(value).success) onSubmit(value);
  };
  return (
    <View style={styles.wrap}>
      <CodeInput
        label={label}
        value={code}
        onChangeText={setCode}
        onComplete={submit}
        autoFocus={autoFocus}
        editable={!submitting}
        error={touched && !valid ? strings.auth.validation.code : undefined}
      />
      <Button label={submitLabel} onPress={() => submit()} loading={submitting} />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: space(5) },
});
