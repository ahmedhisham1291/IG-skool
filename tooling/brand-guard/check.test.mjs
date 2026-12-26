import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { test } from 'node:test';
import { check, findForbidden, stripSqlComments } from './check.mjs';

test('finds the curriculum names and codes', () => {
  const words = findForbidden(
    'Cambridge maths\nan IGCSE course\nthe Checkpoint test\nsyllabus 0580\n',
  ).map((h) => h.word);
  assert.deepEqual(words, ['Cambridge', 'IGCSE', 'Checkpoint', '0580']);
});

test('allows IG, IG-Skool, IG schools and ordinary words', () => {
  assert.deepEqual(
    findForbidden('IG-Skool for IG schools\nsave a checkpoint\nrow 10580 and 05800\n'),
    [],
  );
});

test('finds learning objective codes and the curriculum name for a year', () => {
  const words = findForbidden('covers 8Ni.03\nand 9Ae.12\nrecap of Stage 7\n').map((h) => h.word);
  assert.deepEqual(words, ['8Ni.03', '9Ae.12', 'Stage 7']);
  const tags = findForbidden('"tags": ["8ni-02", "integers"]\nsee 9AE.12\n').map((h) => h.word);
  assert.deepEqual(tags, ['8ni-02', '9AE.12']);
  assert.deepEqual(findForbidden('"tags": ["between-50", "cbrt-27", "year 8"]\n'), []);
  assert.deepEqual(findForbidden('a later stage\nversion 1.25\n2.50 pounds\n'), []);
});

test('checks everything under content/: packs, scripts, captions, diagrams and READMEs', () => {
  const root = mkdtempSync(join(tmpdir(), 'brand-guard-'));
  try {
    const lesson = join(root, 'content', 'year-8', 'unit', 'lesson');
    mkdirSync(join(lesson, 'video'), { recursive: true });
    mkdirSync(join(lesson, 'diagrams'), { recursive: true });
    writeFileSync(join(lesson, 'README.md'), 'Follows the Cambridge order\n');
    writeFileSync(join(lesson, 'pack.json'), '{"notes_md": "recap of Stage 7"}\n');
    writeFileSync(join(lesson, 'video', 'script.md'), 'objective (8Ni.05)\n');
    writeFileSync(join(lesson, 'video', 'captions.vtt'), 'WEBVTT\n\nan IGCSE course\n');
    writeFileSync(join(lesson, 'diagrams', 'a.svg'), '<svg><text>Checkpoint</text></svg>\n');
    writeFileSync(join(lesson, 'diagrams', 'a.png'), 'Cambridge');
    assert.deepEqual(check(root).sort(), [
      'content/year-8/unit/lesson/README.md:1: "Cambridge"',
      'content/year-8/unit/lesson/diagrams/a.svg:1: "Checkpoint"',
      'content/year-8/unit/lesson/pack.json:1: "Stage 7"',
      'content/year-8/unit/lesson/video/captions.vtt:3: "IGCSE"',
      'content/year-8/unit/lesson/video/script.md:1: "8Ni.05"',
    ]);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test('checks the Auth email templates', () => {
  const root = mkdtempSync(join(tmpdir(), 'brand-guard-'));
  try {
    mkdirSync(join(root, 'supabase', 'templates'), { recursive: true });
    writeFileSync(join(root, 'supabase', 'templates', 'invite.html'), '<p>Your IGCSE class</p>\n');
    assert.deepEqual(check(root), ['supabase/templates/invite.html:1: "IGCSE"']);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test('checks the strings of migrations, such as the consent text, but not their comments', () => {
  const root = mkdtempSync(join(tmpdir(), 'brand-guard-'));
  try {
    mkdirSync(join(root, 'supabase', 'migrations'), { recursive: true });
    writeFileSync(
      join(root, 'supabase', 'migrations', '1_consent.sql'),
      [
        '-- Follows the Cambridge order (a comment: not shown)',
        "insert into t values ('-- not a comment', 'it''s fine'); /* Stage 7",
        'still a comment */ select 1; -- IGCSE',
        "insert into t values ('text', 'the Cambridge course');",
        "select $$ a body's 8Ni.03 $$;",
      ].join('\n'),
    );
    assert.deepEqual(check(root), [
      'supabase/migrations/1_consent.sql:4: "Cambridge"',
      'supabase/migrations/1_consent.sql:5: "8Ni.03"',
    ]);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test('strips SQL comments and keeps strings and line numbers', () => {
  const sql = "a -- x\n'b -- c' /* d\n e */ f\nE'g\\' -- h' i";
  assert.equal(stripSqlComments(sql), "a \n'b -- c' \n f\nE'g\\' -- h' i");
});

test('the user-facing files of the repository are clean', () => {
  assert.deepEqual(check(resolve(import.meta.dirname, '..', '..')), []);
});

test('checks the rich videos and the lab kit, whose words reach kids inside videos and labs', () => {
  // Built from parts, so that the guard's own search never meets the whole name in this file.
  const board = ['Cam', 'bridge'].join('');
  const root = mkdtempSync(join(tmpdir(), 'brand-guard-'));
  try {
    for (const dir of ['tooling/rich-video/src', 'tooling/rich-video/cast', 'tooling/labs/kit'])
      mkdirSync(join(root, dir), { recursive: true });
    writeFileSync(join(root, 'tooling/rich-video/src', 'page.mjs'), `const t = '${board}';\n`);
    writeFileSync(join(root, 'tooling/rich-video/cast', 'title.js'), `\nshow('${board} maths');\n`);
    writeFileSync(join(root, 'tooling/labs/kit', 'kit.css'), `/* ${board} */\n`);
    writeFileSync(join(root, 'tooling/labs/kit', 'kit.js'), 'export const ok = 1;\n');
    assert.deepEqual(check(root).sort(), [
      `tooling/labs/kit/kit.css:1: "${board}"`,
      `tooling/rich-video/cast/title.js:2: "${board}"`,
      `tooling/rich-video/src/page.mjs:1: "${board}"`,
    ]);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test('refuses the former trade name in the apps, not in merged migrations', () => {
  const root = mkdtempSync(join(tmpdir(), 'brand-guard-'));
  try {
    mkdirSync(join(root, 'docs', 'store'), { recursive: true });
    mkdirSync(join(root, 'supabase', 'migrations'), { recursive: true });
    writeFileSync(join(root, 'docs', 'store', 'listing.md'), 'by VehicleCoders\n');
    writeFileSync(join(root, 'supabase', 'migrations', '1.sql'), "select 'vehiclecoders';\n");
    assert.deepEqual(check(root), ['docs/store/listing.md:1: "VehicleCoders"']);
  } finally {
    rmSync(root, { recursive: true });
  }
});
