// Every actions/setup-node step either comes after pnpm is installed in the same job or turns
// off setup-node's package-manager cache. setup-node v5 turns that cache on from package.json's
// packageManager (pnpm) and fails with "Unable to locate executable file: pnpm" where pnpm is
// missing: the first run by hand of "Production environment" failed so. Read as text like the
// other workflow checks here. Run by CI (the checks job).
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { test } from 'node:test';

const root = new URL('../../.github/', import.meta.url);
const read = (path) => readFileSync(new URL(path, root), 'utf8');

const workflows = readdirSync(new URL('workflows/', root))
  .filter((f) => /\.ya?ml$/.test(f))
  .map((f) => ({ file: `.github/workflows/${f}`, text: read(`workflows/${f}`) }));
const actions = readdirSync(new URL('actions/', root), { withFileTypes: true })
  .filter((d) => d.isDirectory())
  .map((d) => ({
    file: `.github/actions/${d.name}/action.yml`,
    text: read(`actions/${d.name}/action.yml`),
  }));

const SETUP_NODE = /^actions\/setup-node@/;
// Steps that install pnpm before a later setup-node in the same job.
const INSTALLS_PNPM = /^(pnpm\/action-setup@|\.\/\.github\/actions\/setup$)/;
const NO_CACHE = /^\s+package-manager-cache:\s*['"]?false['"]?\s*$/m;

/** The steps of one `steps:` list, each as its text and the action it uses. */
function steps(lines, at) {
  const indent = lines[at].search(/\S/);
  const out = [];
  let item = -1;
  for (let i = at + 1; i < lines.length; i += 1) {
    const line = lines[i];
    if (!line.trim() || line.trim().startsWith('#')) continue;
    const own = line.search(/\S/);
    if (own <= indent && !line.slice(own).startsWith('- ')) break;
    if (own < indent) break;
    if (item < 0 && line.slice(own).startsWith('- ')) item = own;
    if (own === item && line.slice(own).startsWith('- ')) out.push([]);
    else if (own < item) break;
    out.at(-1)?.push(line);
  }
  return out.map((body) => {
    const text = body.join('\n');
    const uses = text.match(/^\s*-?\s*uses:\s*(\S+)/m)?.[1] ?? '';
    return { text, uses };
  });
}

/** Every `steps:` list of a file, named by its job (or "runs" in a composite action). */
function stepLists(text) {
  const lines = text.split('\n');
  const lists = [];
  let job = 'runs';
  let inJobs = false;
  lines.forEach((line, i) => {
    if (/^\S/.test(line)) inJobs = /^jobs:\s*$/.test(line);
    const id = inJobs && line.match(/^ {2}([\w-]+):\s*$/);
    if (id) job = id[1];
    if (/^\s+steps:\s*$/.test(line)) lists.push({ job, steps: steps(lines, i) });
  });
  return lists;
}

/** The setup-node steps that would turn on the pnpm cache without pnpm: "file, job". */
export function badSetupNode(files) {
  const bad = [];
  for (const { file, text } of files) {
    for (const { job, steps: list } of stepLists(text)) {
      let pnpm = false;
      for (const step of list) {
        if (INSTALLS_PNPM.test(step.uses)) pnpm = true;
        if (SETUP_NODE.test(step.uses) && !pnpm && !NO_CACHE.test(step.text)) {
          bad.push(`${file}, job ${job}`);
        }
      }
    }
  }
  return bad;
}

test('the check finds a bare setup-node and accepts the two safe forms', () => {
  const pin = 'actions/setup-node@a0853c24544627f65ddf259abe73b1d18a591444';
  const sample = (body) => ({
    file: 'sample.yml',
    text: `jobs:\n  gate:\n    runs-on: ubuntu-24.04\n    steps:\n${body}`,
  });
  const bare = `      - uses: actions/checkout@x\n      - uses: ${pin} # v5.0.0\n        with:\n          node-version-file: .nvmrc\n      - run: node x.mjs\n`;
  assert.deepEqual(badSetupNode([sample(bare)]), ['sample.yml, job gate']);
  const off = `      - uses: ${pin}\n        with:\n          node-version-file: .nvmrc\n          package-manager-cache: false\n`;
  assert.deepEqual(badSetupNode([sample(off)]), []);
  const after = `      - uses: pnpm/action-setup@x\n      - uses: ${pin}\n        with:\n          cache: pnpm\n`;
  assert.deepEqual(badSetupNode([sample(after)]), []);
  const before = `      - uses: ${pin}\n        with:\n          cache: pnpm\n      - uses: pnpm/action-setup@x\n`;
  assert.deepEqual(badSetupNode([sample(before)]), ['sample.yml, job gate']);
});

test('no workflow or composite action sets up Node with the pnpm cache before pnpm exists', () => {
  const all = [...workflows, ...actions];
  // The walk reaches the steps it must judge: guards against a parser that sees nothing.
  const seen = all.flatMap(({ text }) => stepLists(text).flatMap((l) => l.steps));
  assert.ok(seen.filter((s) => SETUP_NODE.test(s.uses)).length >= 2);
  assert.deepEqual(badSetupNode(all), []);
});

test('the production gate jobs and the CI job that proves them share one Node setup', () => {
  const gates = [
    ['production-environment.yml', 'ci'],
    ['production-follows-ci.yml', 'decide'],
    ['production-panel.yml', 'server'],
    ['ci.yml', 'production-node'],
  ];
  for (const [file, id] of gates) {
    const text = workflows.find((w) => w.file.endsWith(`/${file}`))?.text ?? '';
    const list = stepLists(text).find((l) => l.job === id);
    assert.ok(list, `${file}: no job ${id}`);
    const uses = list.steps.map((s) => s.uses);
    assert.ok(uses.includes('./.github/actions/node-only'), `${file}, job ${id}: not node-only`);
    assert.ok(!uses.some((u) => SETUP_NODE.test(u)), `${file}, job ${id}: its own setup-node`);
    assert.ok(!uses.some((u) => INSTALLS_PNPM.test(u)), `${file}, job ${id}: installs pnpm`);
  }
  const nodeOnly = actions.find((a) => a.file.includes('/node-only/'))?.text ?? '';
  assert.match(nodeOnly, NO_CACHE);
  assert.match(nodeOnly, /node-version-file: \.nvmrc/);
});
