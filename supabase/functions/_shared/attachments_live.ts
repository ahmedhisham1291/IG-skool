// Builds the real attachment dependencies from the validated environment.
import type { AttachmentDeps } from './attachment_ports.ts';
import { loadEnv } from './env.ts';
import { SupabaseAttachmentFiles, SupabaseAttachmentStore } from './supabase_attachments.ts';
import { serviceClient } from './supabase_ports.ts';

let cached: AttachmentDeps | null = null;

export function liveAttachmentDeps(): AttachmentDeps {
  if (cached) return cached;
  const env = loadEnv();
  const db = serviceClient(env.supabaseUrl, env.serviceRoleKey);
  cached = {
    attachments: new SupabaseAttachmentStore(db),
    files: new SupabaseAttachmentFiles(db),
    newId: () => crypto.randomUUID(),
  };
  return cached;
}
