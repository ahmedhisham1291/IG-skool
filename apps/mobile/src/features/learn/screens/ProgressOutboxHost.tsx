// Mounted once in the kid's area: sends video progress left unconfirmed on the phone.
import { useProgressOutbox } from '../hooks/useProgressOutbox';

export function ProgressOutboxHost() {
  useProgressOutbox();
  return null;
}
