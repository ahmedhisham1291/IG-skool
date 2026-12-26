// Invented values for tests and the development gallery. None of them is a real account,
// password or key. Passwords are spaced passphrases, so they never look like a secret.

export const SAMPLE_EMAIL = 'mona@example.com';
/** A WhatsApp number as the server returns it masked (supabase/functions/_shared/codes.ts). */
export const SAMPLE_MASKED_PHONE = '+20 ••• ••• 4821';
export const SAMPLE_PASSPHRASE = 'Tall green river boats!';
/** Shorter than the policy allows. */
export const SAMPLE_SHORT_PASSWORD = 'river';
/** Long enough, but easy to guess: two common words. */
export const SAMPLE_EASY_PASSWORD = 'Summer sunshine!';
/** Contains the name part of SAMPLE_EMAIL, which the policy refuses. */
export const SAMPLE_NAMED_PASSPHRASE = 'Mona rides river boats!';
/** A made-up authenticator setup key in base32. */
export const SAMPLE_SETUP_KEY = 'AAAABBBBCCCCDDDDEEEEFFFF';
