#!/usr/bin/env node
// Checks the layout of lesson videos at every step of every scene, without rendering a video:
// text over text or over a shape, a line through text, anything past the frame or under the
// caption band, text too small (src/layout.js). Fails when it finds anything not allowed.
//
//   node check-layout.mjs <lesson-dir> [...] [--stills dir] [--allowed] [--mid-tone]
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { parseArgs } from 'node:util';
import { openPage } from './src/browser.mjs';
import { checkLayout, describe } from './src/layout-run.mjs';
import { parseScript } from './src/script.mjs';
import { plan } from './src/timing.mjs';

const { values: opt, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    stills: { type: 'string' },
    allowed: { type: 'boolean', default: false },
    'mid-tone': { type: 'boolean', default: false },
  },
});
if (positionals.length === 0) {
  console.error(
    'usage: node check-layout.mjs <lesson-dir> [...] [--stills dir] [--allowed] [--mid-tone]',
  );
  process.exit(2);
}

let failed = 0;
for (const dir of positionals) {
  const lessonDir = path.resolve(dir);
  const slug = path.basename(lessonDir);
  const scenes = parseScript(await readFile(path.join(lessonDir, 'video', 'script.md'), 'utf8'));
  const { browser, page, cdp } = await openPage(
    await readFile(path.join(lessonDir, 'video', 'scenes.js'), 'utf8'),
  );
  try {
    const result = await checkLayout({
      page,
      cdp,
      planned: plan(scenes),
      slug,
      stillsDir: opt.stills ? path.resolve(opt.stills) : undefined,
      midTone: opt['mid-tone'],
    });
    for (const f of result.findings) console.log(`layout.${slug} ${describe(f)}`);
    if (opt.allowed) for (const f of result.allowed) console.log(`layout.${slug} ${describe(f)}`);
    for (const m of result.midTone)
      console.log(
        `layout.${slug} warning scene ${m.scene} at ${m.at} s: mid_tone_area ${Math.round(m.share * 100)}% of the frame`,
      );
    console.log(
      `layout.${slug} ${result.findings.length ? 'FAILED' : 'ok'} steps=${result.steps} findings=${result.findings.length} allowed=${result.allowed.length}`,
    );
    if (result.findings.length) failed++;
  } finally {
    await browser.close();
  }
}
process.exit(failed ? 1 : 0);
