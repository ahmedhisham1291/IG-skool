// The one way to deploy the Edge Functions (W37): copies packages/shared next to the functions,
// refuses to go on unless that copy matches the package (a hash check), then runs
// `supabase functions deploy`. Arguments that name a function folder choose the functions (all
// of them when none does); every other argument goes to the Supabase CLI as it is.
// Usage: pnpm functions:deploy [name ...] [--project-ref <ref>] [--use-api] [...]
import { execFileSync } from 'node:child_process';

import { functionNames, syncVendor, vendorIsCurrent } from './vendor.mjs';

/** Splits the arguments into chosen function names and the flags for the CLI. */
export function deployArgs(args, known) {
  const names = args.filter((a) => known.includes(a));
  const rest = args.filter((a) => !known.includes(a));
  return ['functions', 'deploy', ...(names.length > 0 ? names : known), ...rest];
}

function main() {
  syncVendor();
  if (!vendorIsCurrent()) {
    console.error(
      'functions:deploy: supabase/functions/_vendor/shared differs from packages/shared/src. Nothing was deployed.',
    );
    process.exit(1);
  }
  const known = functionNames();
  const args = deployArgs(process.argv.slice(2), known);
  console.log(`functions:deploy: vendor copy is current; supabase ${args.join(' ')}`);
  // DRY_RUN=1 (scripts/test-env/configure.sh in CI): the command above is printed, not run.
  if (process.env.DRY_RUN === '1') return;
  execFileSync('supabase', args, { stdio: 'inherit' });
}

if (process.argv[1] === import.meta.filename) main();
