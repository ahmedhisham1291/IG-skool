// Proves that every Edge Function deploys as it is: its module graph resolves with
// supabase/functions/deno.json (which supabase/config.jsonc names for it), every local file it imports lies under supabase/functions (the
// folder the Supabase CLI mounts and uploads), and Deno bundles it into one file.
// It also proves the vendor copy of packages/shared is current (the hash check of W37).
// Run `pnpm functions:sync` first. Usage: node tooling/functions-deploy/check.mjs
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

import { functionNames, root, vendorIsCurrent } from './vendor.mjs';

const functionsDir = join(root, 'supabase', 'functions');
const config = join(functionsDir, 'deno.json');

if (!vendorIsCurrent()) {
  console.error(
    'supabase/functions/_vendor/shared differs from packages/shared/src: run `pnpm functions:sync`.',
  );
  process.exit(1);
}

const names = functionNames(functionsDir);

if (names.length === 0) {
  console.error('No functions found.');
  process.exit(1);
}

// supabase/config.jsonc points every function at functions/deno.json, for serve and deploy.
const settings = readFileSync(join(root, 'supabase', 'config.jsonc'), 'utf8');
const unmapped = names.filter(
  (name) => !settings.includes(`"${name}": { "import_map": "./functions/deno.json"`),
);
if (unmapped.length > 0) {
  console.error(`Add to "functions" in supabase/config.jsonc: ${unmapped.join(', ')}`);
  process.exit(1);
}

const out = mkdtempSync(join(tmpdir(), 'functions-bundle-'));
const failures = [];
for (const name of names) {
  const entry = join(functionsDir, name, 'index.ts');
  try {
    const info = JSON.parse(
      execFileSync('deno', ['info', '--json', '--config', config, entry], {
        encoding: 'utf8',
        maxBuffer: 64 * 1024 * 1024,
      }),
    );
    const outside = info.modules
      .map((m) => m.specifier)
      .filter((s) => s.startsWith('file:'))
      .map((s) => fileURLToPath(s))
      .filter((path) => !path.startsWith(functionsDir + sep));
    if (outside.length > 0) {
      failures.push(
        `${name}: imports files outside supabase/functions:\n  ${outside.join('\n  ')}`,
      );
      continue;
    }
    execFileSync(
      'deno',
      ['bundle', '--quiet', '--config', config, '--output', join(out, `${name}.js`), entry],
      { stdio: ['ignore', 'ignore', 'pipe'] },
    );
    console.log(`ok ${name}`);
  } catch (error) {
    failures.push(`${name}: ${String(error.stderr ?? error.message).slice(0, 2000)}`);
  }
}
rmSync(out, { recursive: true, force: true });

if (failures.length > 0) {
  console.error(failures.join('\n\n'));
  process.exit(1);
}
console.log(`${names.length} functions bundle for deployment.`);
