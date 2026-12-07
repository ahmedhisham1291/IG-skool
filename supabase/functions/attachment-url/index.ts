// attachment-url: guard, parse, call, respond (see logic.ts).
import { liveAttachmentDeps } from '../_shared/attachments_live.ts';
import { createHandler } from '../_shared/handler.ts';
import { liveDeps } from '../_shared/live.ts';
import { makeSpec } from './logic.ts';

Deno.serve(createHandler(makeSpec(liveAttachmentDeps), liveDeps));
