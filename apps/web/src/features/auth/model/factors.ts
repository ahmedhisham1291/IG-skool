// The second-step methods a user has, in the shape screens need (from two-step-state, adr 0026).

import type { TwoStepStateResponse } from '@ig-skool/shared';

export type MethodKind = 'totp' | 'whatsapp';

export interface Method {
  kind: MethodKind;
  /** For WhatsApp: the number masked by the server, like +20 ••• ••• 4821. */
  maskedPhone?: string;
}

/**
 * The confirmed methods, authenticator app first (it works without a network and costs nothing).
 * A method the server does not offer right now is left out, unless it is the only one.
 */
export function methodsFrom(state: TwoStepStateResponse): Method[] {
  const totp: Method[] = state.methods.totp ? [{ kind: 'totp' }] : [];
  const phone: Method[] = state.methods.whatsapp
    ? [{ kind: 'whatsapp', maskedPhone: state.methods.whatsapp.masked }]
    : [];
  const offered = [
    ...(state.totp_available ? totp : []),
    ...(state.whatsapp_available ? phone : []),
  ];
  return offered.length > 0 ? offered : [...totp, ...phone];
}

/** Every confirmed method, offered or not, for the Security page. */
export function allMethods(state: TwoStepStateResponse): Method[] {
  return [
    ...(state.methods.totp ? [{ kind: 'totp' as const }] : []),
    ...(state.methods.whatsapp
      ? [{ kind: 'whatsapp' as const, maskedPhone: state.methods.whatsapp.masked }]
      : []),
  ];
}
