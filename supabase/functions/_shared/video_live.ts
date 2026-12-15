// Builds the real video dependencies from the validated environment. Mux parts stay null while
// any Mux variable is missing, and the video functions then answer not_configured. The webhook
// secret is read on its own (env.ts).
import { loadEnv } from './env.ts';
import { MuxRestClient } from './mux.ts';
import { MuxSigner } from './mux_crypto.ts';
import { SupabaseCaptionFiles, SupabaseVideoStore } from './supabase_video.ts';
import { serviceClient } from './supabase_ports.ts';
import type { VideoDeps } from './video_ports.ts';

let cached: VideoDeps | null = null;

export function liveVideoDeps(): VideoDeps {
  if (cached) return cached;
  const env = loadEnv();
  const db = serviceClient(env.supabaseUrl, env.serviceRoleKey);
  const mux = env.mux;
  cached = {
    videos: new SupabaseVideoStore(db),
    captions: new SupabaseCaptionFiles(db),
    mux: mux ? new MuxRestClient(mux) : null,
    signer: mux ? new MuxSigner(mux.signingKeyId, mux.signingPrivateKey) : null,
    webhookSecret: env.muxWebhookSecret,
    uploadCorsOrigin: env.muxUploadCorsOrigin,
  };
  return cached;
}
