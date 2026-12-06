// Helpers for the one validated env.ts of each app and of the functions (CLAUDE.md,
// "Architecture rules"): a missing variable turns its feature off in env.ts, not in scattered checks.

/** An empty or blank value counts as missing, so `.env.example` copies with empty lines are safe. */
export function presentValue(value: string | undefined): string | undefined {
  const trimmed = value?.trim();
  return trimmed ? trimmed : undefined;
}

/**
 * The variables of one outside service, or `null` when any of them is missing.
 * `null` means the feature behind the service is off; everything else keeps running.
 */
export function serviceConfig<K extends string>(
  values: Readonly<Record<K, string | undefined>>,
): Readonly<Record<K, string>> | null {
  const config = {} as Record<K, string>;
  for (const key of Object.keys(values) as K[]) {
    const value = presentValue(values[key]);
    if (value === undefined) return null;
    config[key] = value;
  }
  return config;
}
