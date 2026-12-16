// The one source of whether WhatsApp is offered (two-step-state, adr 0026). Screens, routes and
// the texts of other features ask here; with the Twilio variables missing it is false (W170).
import type { Gate } from './types';

/** WhatsApp can be added or used only while the server offers it. */
export function whatsappOffered(gate: Gate): boolean {
  return gate.status === 'signedIn' && gate.whatsappAvailable;
}

/**
 * A text may name WhatsApp only while it is offered, or while the person still has a number
 * (it is then listed, removed and deleted with the account).
 */
export function whatsappNamed(gate: Gate): boolean {
  return whatsappOffered(gate) || (gate.status === 'signedIn' && gate.secondStep.hasPhone);
}
