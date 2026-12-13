// Sign-out after 30 idle minutes (CLAUDE.md, "Security rules"). The server keeps the time of the
// last request (panel_access(), adr 0049) and refuses a session that has been quiet for too long;
// the page warns two minutes before and signs out on time even when no request is made.

/** Equal to panel_idle_limit() in SQL; a test reads the migration to keep them together. */
export const IDLE_TIMEOUT_MS = 30 * 60 * 1000;
export const IDLE_WARNING_MS = 2 * 60 * 1000;
/** The browser pings the server at most this often while the user is active. */
export const IDLE_PING_MS = 5 * 60 * 1000;
