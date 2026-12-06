// What an enrolment in progress looks like on the page.

export interface TotpEnrolment {
  factorId: string;
  challengeId: string;
  /** An SVG data URL of the QR code. */
  qrCode: string;
  /** The key for entering by hand, in groups of four. */
  secret: string;
}

export interface PhoneEnrolment {
  factorId: string;
  challengeId: string;
  maskedPhone: string;
}

/** The key in groups of four, as people copy it. */
export function groupSecret(secret: string): string {
  return secret.replace(/\s/g, '').replace(/(.{4})(?=.)/g, '$1 ');
}
