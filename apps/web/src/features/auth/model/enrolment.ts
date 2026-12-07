// What a set-up in progress looks like on the page. The pending number or secret is kept on the
// server (adr 0026); the page holds only what it shows.

export interface TotpEnrolment {
  /** An SVG data URL of the QR code, made by two-step-app. */
  qrCode: string;
  /** The key for entering by hand, in groups of four. */
  secret: string;
}

export interface PhoneEnrolment {
  maskedPhone: string;
}

/** The key in groups of four, as people copy it. */
export function groupSecret(secret: string): string {
  return secret.replace(/\s/g, '').replace(/(.{4})(?=.)/g, '$1 ');
}

/** The QR code's SVG markup as an image address, so the page shows it in an <img>. */
export function svgDataUrl(svg: string): string {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}
