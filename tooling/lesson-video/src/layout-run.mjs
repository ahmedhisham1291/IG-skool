// Runs the layout check of layout.js over every step of every scene of a loaded capture page:
// each scene is loaded as the renderer loads it, the clock is set just after each step has fully
// appeared, and what is on screen is measured. Optionally writes a still of each step, and
// reports frames with a large mid-tone area (docs/LESSON_PACK.md, "Rules for lesson videos").
import { spawn } from 'node:child_process';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { shot } from './browser.mjs';

/** Mid-tone: grey levels 80 to 176 of 255, the band a light-on-dark or dark-on-light mark loses. */
export const MID_TONE = { low: 80, high: 176, share: 0.08 };

function grey(png) {
  return new Promise((resolve, reject) => {
    const p = spawn(
      'ffmpeg',
      ['-v', 'error', '-i', '-', '-vf', 'scale=192:108,format=gray', '-f', 'rawvideo', '-'],
      {
        stdio: ['pipe', 'pipe', 'ignore'],
      },
    );
    const out = [];
    p.stdout.on('data', (d) => out.push(d));
    p.on('error', reject);
    p.on('close', (code) =>
      code === 0 ? resolve(Buffer.concat(out)) : reject(new Error('ffmpeg_grey')),
    );
    p.stdin.end(png);
  });
}

/** The share of a frame's pixels in the mid-tone band. */
export function midToneShare(pixels, { low, high } = MID_TONE) {
  let n = 0;
  for (const v of pixels) if (v >= low && v <= high) n++;
  return pixels.length ? n / pixels.length : 0;
}

/**
 * Checks every step of `planned` (timing.mjs, plan) on `page`. Answers { findings, allowed,
 * steps, midTone }; a finding is { scene, at, rule, what, detail }.
 */
export async function checkLayout({ page, cdp, planned, slug, stillsDir, midTone = false }) {
  const findings = [];
  const allowed = [];
  const tones = [];
  let steps = 0;
  if (stillsDir) await mkdir(stillsDir, { recursive: true });
  for (const [i, s] of planned.entries()) {
    await page.evaluate(
      ([i, s]) => window.__loadScene(i, s.duration, s.length, s.cues, true, s.anchors, s.scripted),
      [i, s],
    );
    for (const f of await page.evaluate(() => window.__plainSteps()))
      (f.allowed ? allowed : findings).push({ scene: s.number, at: +s.start.toFixed(1), ...f });
    const times = await page.evaluate(() => window.__layoutSteps());
    for (const t of times) {
      steps++;
      await page.evaluate((t) => window.__setTime(t), t);
      const at = +(s.start + t).toFixed(1);
      for (const f of await page.evaluate(() => window.__layoutFindings())) {
        const entry = { scene: s.number, at, ...f };
        (f.allowed ? allowed : findings).push(entry);
      }
      if (!stillsDir && !midTone) continue;
      const png = await shot(cdp, 'png');
      if (stillsDir)
        await writeFile(
          path.join(stillsDir, `${slug}-s${s.number}-${at.toFixed(1).padStart(6, '0')}.png`),
          png,
        );
      if (midTone) {
        const share = midToneShare(await grey(png));
        if (share > MID_TONE.share) tones.push({ scene: s.number, at, share: +share.toFixed(3) });
      }
    }
  }
  const once = (list) => {
    const seen = new Set();
    return list.filter((f) => {
      const k = `${f.scene}|${f.rule}|${f.what}`;
      return seen.has(k) ? false : (seen.add(k), true);
    });
  };
  return { findings: once(findings), allowed: once(allowed), steps, midTone: tones };
}

/** One line per finding, for the log. */
export const describe = (f) =>
  `scene ${f.scene} at ${f.at} s: ${f.rule} ${f.what}${f.detail ? ` (${f.detail})` : ''}${f.allowed ? ` [allowed: ${f.allowed}]` : ''}`;
