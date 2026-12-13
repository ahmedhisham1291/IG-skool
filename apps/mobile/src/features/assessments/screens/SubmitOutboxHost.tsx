// Mounted once in the kid's area: sends exam submissions left queued on the phone.
import { useSubmitOutbox } from '../hooks/useSubmitOutbox';

export function SubmitOutboxHost() {
  useSubmitOutbox();
  return null;
}
