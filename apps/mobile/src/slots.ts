// The slots of src/ui/slots.tsx, filled once (ADR 0043). A feature that shows its views inside
// other features' screens adds its fills here; removing the feature removes its line.
import { attachmentSlots } from '@/features/attachments';
import { labSlots } from '@/features/labs';
import { registerSlots } from '@/ui';

registerSlots(attachmentSlots);
registerSlots(labSlots);
