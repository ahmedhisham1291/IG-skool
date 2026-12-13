// Copies packages/shared/src into supabase/functions/_vendor/shared, so every Edge Function and
// all it imports live under supabase/functions: what `supabase functions serve` mounts and what
// `supabase functions deploy` bundles. supabase/functions/deno.json maps `@ig-skool/shared` there.
// The copy is generated (git ignores it): run `pnpm functions:sync` before serving or testing
// the functions; `pnpm functions:deploy` runs it itself. Test files are left out.
// Usage: node tooling/functions-deploy/sync.mjs
import { relative } from 'node:path';

import { root, syncVendor, vendorDir } from './vendor.mjs';

const count = syncVendor();
console.log(`functions:sync copied ${count} files to ${relative(root, vendorDir)}`);
