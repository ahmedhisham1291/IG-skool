// Audit log writes for privileged actions. Never put passwords, codes or full phone numbers in `data`.
import type { Caller } from './guard.ts';
import type { Store } from './ports.ts';

export function audit(
  store: Store,
  caller: Caller,
  action: string,
  entity: string,
  entityId: string | null,
  data: Record<string, unknown> = {},
): Promise<void> {
  return store.audit({ actor_id: caller.id, action, entity, entity_id: entityId, data });
}
