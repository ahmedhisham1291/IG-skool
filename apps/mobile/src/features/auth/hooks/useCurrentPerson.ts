import { whatsappNamed } from '../model/whatsapp';
import { useSessionGate } from './useSessionGate';

/** The signed-in person's first name for greetings, or null. */
export function useCurrentName(): string | null {
  return useSessionGate().displayName;
}

/** Texts of other features name WhatsApp only when this is true (adr 0026, W170). */
export function useWhatsappNamed(): boolean {
  return whatsappNamed(useSessionGate().gate);
}

/** Whether this person has a second step at all: a parent has none for now (docs/adr/0132). */
export function useHasSecondStep(): boolean {
  const { gate } = useSessionGate();
  return gate.status !== 'signedIn' || gate.secondStep.required;
}

// Infrastructure that other features also read: it lives in src/lib (W37).
export { useCurrentUserId } from '@/lib/session';
