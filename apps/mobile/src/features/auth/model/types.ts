import type { Role } from '@ig-skool/shared';

export type Aal = 'aal1' | 'aal2';

/** What the server knows about the second step of an adult. */
export interface SecondStep {
  current: Aal;
  /** `aal2` when a verified factor exists and the session has not used it yet. */
  next: Aal;
  hasPhone: boolean;
  hasTotp: boolean;
  /** Masked WhatsApp number of the verified phone factor, for "We sent a code to ...". */
  maskedPhone: string | null;
}

export type KidDevice =
  | { status: 'registered' }
  | { status: 'code_required'; whatsappAvailable: boolean; sentTo: string | null };

/** Everything the app needs to decide where a person may be. */
export type Gate =
  | { status: 'loading' }
  | { status: 'signedOut' }
  | {
      status: 'signedIn';
      role: Role;
      secondStep: SecondStep;
      /** Kids only: whether this device is the registered one. */
      device: KidDevice | null;
      /** The WhatsApp channel is configured and switched on. */
      whatsappAvailable: boolean;
    };

export type RoleGroup = 'kid' | 'parent' | 'teacher';

/** What the app keeps of a Supabase session: tokens stay inside the client and the keychain. */
export interface SessionInfo {
  userId: string;
}
