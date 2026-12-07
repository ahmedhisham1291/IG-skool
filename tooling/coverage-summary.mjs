// Prints a Markdown coverage table for the CI job summary. A report, never a gate: there is no
// threshold, so nobody is tempted to write tests that only touch lines (docs/OPERATIONS.md).
//
// Usage: node tooling/coverage-summary.mjs "<label>=<file>" ...
// Each file is an Istanbul `coverage-summary.json` (Vitest, Jest) or an `lcov` file (Deno).
// A missing file shows as "no report" instead of failing the job.

import { existsSync, readFileSync } from 'node:fs';

const KINDS = ['lines', 'statements', 'functions', 'branches'];

function fromJsonSummary(text) {
  const total = JSON.parse(text).total;
  return Object.fromEntries(KINDS.map((kind) => [kind, total[kind]]));
}

function fromLcov(text) {
  const sums = { LF: 0, LH: 0, FNF: 0, FNH: 0, BRF: 0, BRH: 0 };
  for (const line of text.split('\n')) {
    const [key, value] = line.split(':');
    if (key in sums) sums[key] += Number(value);
  }
  const part = (total, covered) => ({ total, covered, pct: total ? (100 * covered) / total : 100 });
  return {
    lines: part(sums.LF, sums.LH),
    statements: null,
    functions: part(sums.FNF, sums.FNH),
    branches: part(sums.BRF, sums.BRH),
  };
}

function cell(entry) {
  if (!entry) return '–';
  return `${Number(entry.pct).toFixed(1)}% (${entry.covered}/${entry.total})`;
}

const rows = process.argv.slice(2).map((arg) => {
  const [label, file] = arg.split('=');
  if (!file || !existsSync(file)) return `| ${label} | no report | | | |`;
  const text = readFileSync(file, 'utf8');
  const totals = file.endsWith('.json') ? fromJsonSummary(text) : fromLcov(text);
  return `| ${label} | ${KINDS.map((kind) => cell(totals[kind])).join(' | ')} |`;
});

console.log(
  [
    '### Test coverage',
    '',
    '| Package | Lines | Statements | Functions | Branches |',
    '| --- | --- | --- | --- | --- |',
    ...rows,
    '',
    'A report, not a gate: there is no threshold. Read it to find untested logic, not to chase a number.',
  ].join('\n'),
);
