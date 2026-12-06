/** The setup key in groups of four, easier to type by hand: "AAAA BBBB CCCC DDDD". */
export function groupKey(secret: string): string {
  return secret.replace(/\s/g, '').replace(/(.{4})(?=.)/g, '$1 ');
}

/** Only otpauth links are handed to the system, so a bad value cannot open anything else. */
export function isOtpauthUri(uri: string): boolean {
  return /^otpauth:\/\/totp\//.test(uri);
}
