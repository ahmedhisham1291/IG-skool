// The adult roles, written once: only their sessions are monitored (Sentry and Expo Observe,
// docs/adr/0105) and only they have a second step. A kid's session and a signed-out phone never are.

export const ADULT_ROLES: readonly string[] = ['parent', 'teacher', 'editor', 'admin'];

export function isAdultRole(role: string | null | undefined): boolean {
  return role !== null && role !== undefined && ADULT_ROLES.includes(role);
}
