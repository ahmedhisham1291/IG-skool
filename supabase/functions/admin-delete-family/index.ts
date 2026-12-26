// admin-delete-family: guard, parse, call, respond (see logic.ts).
import { createHandler } from '../_shared/handler.ts';
import { liveDeps } from '../_shared/live.ts';
import { spec } from './logic.ts';

Deno.serve(createHandler(spec, liveDeps));
