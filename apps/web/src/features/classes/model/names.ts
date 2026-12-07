// How a kid is named on the class pages: their first name, or the username when there is none.

export function kidLabel(kid: { displayName: string | null; username: string }): string {
  return kid.displayName?.trim() || kid.username;
}
