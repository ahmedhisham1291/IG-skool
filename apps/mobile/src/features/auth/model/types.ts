import type { Role } from '@ig-skool/shared';

/** What the server knows about the second step of an adult (two-step-state, adr 0026). */
export interface SecondStep {
  /** The server lets this session read what its person may (strong_session()). */
  strong: boolean;
  /** False for a parent while parents have no second step (docs/adr/0132). */
  required: boolean;
  hasPhone: boolean;
  hasTotp: boolean;
  /** The verified WhatsApp number, masked by the server, for "We sent a code to ...". */
  maskedPhone: string | null;
  /** This session began with a code by email: a lost number may be replaced (docs/adr/0131). */
  canReplaceNumber: boolean;
  /** WhatsApp codes are set up on the server and switched on. */
  whatsappAvailable: boolean;
  /** The authenticator app is set up on the server. */
  totpAvailable: boolean;
}

/** Everything the app needs to decide where a person may be. */
export type Gate =
  | { status: 'loading' }
  | { status: 'signedOut' }
  | {
      status: 'signedIn';
      role: Role;
      secondStep: SecondStep;
      /** The WhatsApp channel is configured and switched on (from two-step-state). */
      whatsappAvailable: boolean;
    };

export type RoleGroup = 'kid' | 'parent' | 'teacher';

/** What the app keeps of a Supabase session: tokens stay inside the client and the keychain. */
export type { SessionInfo } from '@/lib/session';
