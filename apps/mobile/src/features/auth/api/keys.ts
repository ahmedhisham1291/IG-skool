// Query keys of the auth feature. Everything about one person sits under their user id, so a
// sign-out clears it with one call.
export const authKeys = {
  all: ['auth'] as const,
  whatsappOffered: ['auth-offers', 'whatsapp'] as const,
  user: (userId: string) => ['auth', userId] as const,
  profile: (userId: string) => ['auth', userId, 'profile'] as const,
  secondStep: (userId: string) => ['auth', userId, 'second-step'] as const,
  kidSession: (userId: string) => ['auth', userId, 'kid-session'] as const,
  replaced: (userId: string) => ['auth', userId, 'replaced'] as const,
  methods: (userId: string) => ['auth', userId, 'methods'] as const,
};
