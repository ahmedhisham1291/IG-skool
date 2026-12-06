import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect } from 'react';
import { useForm, type DefaultValues, type FieldValues } from 'react-hook-form';
import type { z } from 'zod';

/**
 * A react-hook-form form on a zod schema: checked when a field is left, then on every change.
 * `validateOnMount` shows the errors at once (gallery states).
 */
export function useZodForm<S extends z.ZodType<FieldValues, FieldValues>>(
  schema: S,
  defaultValues: DefaultValues<z.input<S>>,
  validateOnMount = false,
) {
  const form = useForm<z.input<S>, unknown, z.output<S>>({
    resolver: zodResolver(schema),
    defaultValues,
    mode: 'onTouched',
  });
  const { trigger } = form;
  useEffect(() => {
    if (validateOnMount) void trigger();
  }, [validateOnMount, trigger]);
  return form;
}
