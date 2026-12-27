// whatsapp-reset: parse, call, respond (see logic.ts). Called with the publishable key and no session.
import { liveDeps } from '../_shared/live.ts';
import { createPublicHandler } from '../_shared/public_handler.ts';
import { spec } from './logic.ts';

Deno.serve(createPublicHandler(spec, liveDeps));
