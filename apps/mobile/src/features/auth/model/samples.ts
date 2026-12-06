// Invented values for tests and the development gallery. None of them is a real account,
// password or key. Passwords are spaced passphrases, so they never look like a secret.

export const SAMPLE_EMAIL = 'mona@example.com';
export const SAMPLE_PASSPHRASE = 'tall green river boats';
/** Shorter than the policy allows. */
export const SAMPLE_SHORT_PASSWORD = 'river';
/** Contains the name part of SAMPLE_EMAIL, which the policy refuses. */
export const SAMPLE_NAMED_PASSPHRASE = 'mona rides river boats';
/** A made-up authenticator setup key in base32. */
export const SAMPLE_SETUP_KEY = 'AAAABBBBCCCCDDDDEEEEFFFF';
