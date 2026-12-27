// Feature switches (CLAUDE.md, "Architecture rules"): `app_settings` keys named
// `feature.<name>` with a JSON boolean value. This is the one typed helper that reads them.
// A switch that is missing or not a boolean takes its default from the registry below.

/**
 * Every switch the apps know, with its default. Add a line here when a feature gets a switch;
 * remove it with the feature.
 */
export const FEATURE_DEFAULTS = {
  whatsapp_codes: false,
  /**
   * The second step of parents (docs/adr/0132). Off for the launch: a parent signs in with email
   * and password only. A missing row reads as on, so losing it never opens an account.
   */
  parent_second_step: true,
  /** Teachers and classes (docs/adr/0124): off hides every entry point, and the server refuses. */
  teachers: false,
  /** Parents an admin invites (docs/adr/0130): on once the website's parent area is open. */
  parent_invites: false,
  /**
   * Kids and parents see a lesson only when it has a video, notes, a quiz and a lab
   * (docs/adr/0137). The server applies it (complete_lessons_only() in SQL); a missing row is on.
   */
  complete_lessons_only: true,
  /**
   * Figures of questions (docs/adr/0135). Off until the apps can draw them: a pack with a figure is
   * refused, and the attempt functions send none.
   */
  question_figures: false,
  attachments: true,
  teacher_mode: true,
  mini_player: true,
  notifications: true,
  weekly_email: true,
} as const satisfies Record<string, boolean>;

export type FeatureName = keyof typeof FEATURE_DEFAULTS;
export type FeatureSwitches = Readonly<Record<FeatureName, boolean>>;

/** Every switch name, in the order of the registry (the panel lists them in this order). */
export const FEATURE_NAMES = Object.keys(FEATURE_DEFAULTS) as FeatureName[];

const PREFIX = 'feature.';

export function featureKey(name: FeatureName): `feature.${FeatureName}` {
  return `${PREFIX}${name}`;
}

function isFeatureName(value: string): value is FeatureName {
  return Object.prototype.hasOwnProperty.call(FEATURE_DEFAULTS, value);
}

/** One row of `app_settings` as the client reads it. */
export interface AppSettingRow {
  key: string;
  value: unknown;
}

/** Build the switches from `app_settings` rows. Other keys and unknown features are ignored. */
export function readFeatureSwitches(rows: readonly AppSettingRow[]): FeatureSwitches {
  const switches: Record<FeatureName, boolean> = { ...FEATURE_DEFAULTS };
  for (const { key, value } of rows) {
    if (!key.startsWith(PREFIX)) continue;
    const name = key.slice(PREFIX.length);
    if (isFeatureName(name) && typeof value === 'boolean') switches[name] = value;
  }
  return switches;
}

/**
 * Whether a feature is on. Pass `requires: false` when the app's env.ts says the outside
 * service behind it is not configured: a feature without its keys is off whatever the switch.
 */
export function isFeatureOn(
  switches: FeatureSwitches,
  name: FeatureName,
  options: { requires?: boolean } = {},
): boolean {
  return switches[name] && options.requires !== false;
}
