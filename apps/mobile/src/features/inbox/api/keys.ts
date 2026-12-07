// Query keys of the inbox feature. A sign-out clears the whole cache.
export const inboxKeys = {
  all: ['inbox'] as const,
  list: () => ['inbox', 'list'] as const,
  unread: () => ['inbox', 'unread'] as const,
  prefs: () => ['inbox', 'prefs'] as const,
  permission: () => ['inbox', 'permission'] as const,
};
