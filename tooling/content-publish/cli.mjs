#!/usr/bin/env node
// Publishes lesson folders of content/ to a Supabase project (docs/CONTENT_PIPELINE.md).
//
//   pnpm content:publish <lesson-dir ...> | --all | --year 8   [--publish] [--allow-no-video]
//                        [--plan] [--dry-run] [--no-render] [--wait-minutes 15]
//
//                        [--voice-api] [--replace-manual-videos] [--videos-must-finish]
//
// Environment: CONTENT_PUBLISH_URL (the project address) and CONTENT_PUBLISH_KEY (the key of this
// run, made by the workflow), ELEVENLABS_API_KEY (used only with --voice-api, which
// is off by default: the narration then comes from provided recordings or the video has no voice).
// --dry-run needs none of them: a project in memory, a silent narrator, a real render.
// --videos-must-finish ends the run red while Mux still prepares a video after the wait, so a
// production run is green only when it left nothing to do (docs/adr/0121).
// --plan reads the project's state and says what a run would do, changing nothing.
import { mkdir, mkdtemp } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { parseArgs } from 'node:util';
import { ffmpegTools } from './src/audio.mjs';
import { ElevenLabsNarrator, SilentNarrator } from './src/elevenlabs.mjs';
import { rendererHash } from './src/hash.mjs';
import { discover, examUnits, select } from './src/lessons.mjs';
import { FunctionProject, MockProject } from './src/project.mjs';
import { run, summaryNotes, unfinishedVideos } from './src/publish.mjs';
import { richRendererHash } from './src/rich.mjs';
import { judgeRich, produceRich } from '../rich-video/src/produce.mjs';
import { judge, render } from './src/video.mjs';

const here = import.meta.dirname;
const root = path.resolve(here, '..', '..');
const log = (line) => console.log(line);
const stop = (line) => {
  console.log(`::error title=Publish lessons::${line}`);
  process.exit(1);
};

const { values: opt, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    all: { type: 'boolean', default: false },
    year: { type: 'string' },
    publish: { type: 'boolean', default: false },
    'allow-no-video': { type: 'boolean', default: false },
    plan: { type: 'boolean', default: false },
    'dry-run': { type: 'boolean', default: false },
    'no-render': { type: 'boolean', default: false },
    'wait-minutes': { type: 'string', default: '15' },
    'voice-api': { type: 'boolean', default: false },
    'replace-manual-videos': { type: 'boolean', default: false },
    'videos-must-finish': { type: 'boolean', default: false },
  },
});

const config = JSON.parse(readFileSync(path.join(here, 'config.json'), 'utf8'));
const year = opt.year ? Number(opt.year) : undefined;
if (opt.year && !(year >= 7 && year <= 12)) stop('--year must be 7 to 12.');
const chosen = {
  all: opt.all,
  year,
  only: positionals.map((p) => path.relative(path.join(root, 'content'), path.resolve(p)) || p),
};
const lessons = select(discover(path.join(root, 'content')), chosen);
const trainingUnits = select(examUnits(path.join(root, 'content')), chosen);
if (lessons.length === 0 && trainingUnits.length === 0)
  stop('No lesson folder chosen: name folders, or use --all or --year.');

// The repository's own content checks, where they exist (labs, diagrams; more can be listed).
for (const [script, ...args] of config.checks) {
  if (!existsSync(path.join(root, script))) continue;
  const res = spawnSync(process.execPath, [path.join(root, script), ...args], {
    cwd: root,
    encoding: 'utf8',
  });
  if (res.status !== 0)
    stop(`${script} ${args.join(' ')} failed: ${(res.stderr || res.stdout).trim().slice(0, 400)}`);
  log(`publish.check ok ${script}`);
}

const cache = path.join(root, '.cache', 'content-publish');
// Scratch files of this run: in the workspace, beside (not inside) the cached folder.
const workRoot = path.join(root, '.cache', 'content-publish-work');
await mkdir(workRoot, { recursive: true, mode: 0o700 });
// A private folder of this run, named by mkdtemp: no path part comes from a download or a table.
const work = await mkdtemp(path.join(workRoot, 'run-'));

let project;
let narrator = null;
let narratorKind = 'none';
if (opt['dry-run']) {
  project = new MockProject();
  narrator = new SilentNarrator({ audio: ffmpegTools, workDir: work });
  narratorKind = 'silent-dry-run';
} else {
  const url = process.env.CONTENT_PUBLISH_URL ?? '';
  const key = process.env.CONTENT_PUBLISH_KEY ?? '';
  if (!/^https:\/\/[a-z0-9.-]+$/.test(url) || !/^[0-9a-f]{64}$/.test(key))
    stop(
      'CONTENT_PUBLISH_URL and CONTENT_PUBLISH_KEY are missing or malformed (the workflow sets them).',
    );
  project = new FunctionProject({ url, key });
  const apiKey = process.env.ELEVENLABS_API_KEY ?? '';
  if (apiKey && !opt['voice-api']) {
    log(
      'publish.voice api_off: narration through the ElevenLabs API is switched off (--voice-api turns it on).',
    );
  } else if (apiKey) {
    narrator = new ElevenLabsNarrator({ apiKey, voice: config.narration });
    narratorKind = 'elevenlabs';
    if (!opt.plan) {
      try {
        narrator.voiceId = await narrator.resolveVoice();
      } catch (e) {
        stop(e.message);
      }
    }
  } else {
    log(
      'publish.voice off: ELEVENLABS_API_KEY is not set, so the videos are rendered without narration (captions on).',
    );
  }
}

const report = await run(
  lessons,
  {
    project,
    narrator,
    narratorKind,
    narration: config.narration,
    audio: ffmpegTools,
    render,
    judge,
    rendererHash: rendererHash(path.join(root, 'tooling', 'lesson-video'), [
      path.join(here, 'src', 'scene-split.mjs'),
      path.join(here, 'src', 'line-split.mjs'),
    ]),
    richRendererHash: richRendererHash(path.join(root, 'tooling', 'rich-video')),
    rich: { produce: produceRich, judge: judgeRich },
    paths: { cache, work, renderer: path.join(root, 'tooling', 'lesson-video') },
    config,
    log,
    sleep: (ms) => new Promise((r) => setTimeout(r, ms)),
  },
  {
    publish: opt.publish,
    allowNoVideo: opt['allow-no-video'],
    plan: opt.plan,
    render: !opt['no-render'],
    waitMinutes: Number(opt['wait-minutes']),
    replaceManual: opt['replace-manual-videos'],
    examUnits: trainingUnits,
  },
);

for (const r of report)
  log(`publish.lesson ${r.key} ${r.failed ? `FAILED ${r.failed} ` : ''}${r.steps.join(' ')}`);
for (const line of summaryNotes(report)) log(`publish.note ${line}`);
const failed = report.filter((r) => r.failed).length;
const summary = [
  '## Publish lessons',
  '',
  `Voice: ${narratorKind === 'elevenlabs' ? `ElevenLabs, voice "${config.narration.voice_name}"` : narratorKind === 'none' ? 'recordings handed over (no speech synthesis); a lesson without one gets a video without a voice' : narratorKind}`,
  '',
  '| Lesson | Result |',
  '| --- | --- |',
  ...report.map(
    (r) => `| ${r.key} | ${r.failed ? `**failed** ${r.failed}` : r.steps.join(', ')} |`,
  ),
  ...summaryNotes(report).flatMap((line) => ['', line]),
].join('\n');
if (process.env.GITHUB_STEP_SUMMARY) {
  const { appendFileSync } = await import('node:fs');
  appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${summary}\n`);
}
log(`publish.done lessons=${report.length} failed=${failed}`);
const unfinished = opt['videos-must-finish'] ? unfinishedVideos(report) : [];
if (unfinished.length > 0)
  log(
    `::error title=Publish lessons::Mux still prepares ${unfinished.length} video(s), so their lessons are not published yet: ${unfinished.join(', ')}. The next run publishes them; nothing is uploaded again.`,
  );
process.exit(failed > 0 || unfinished.length > 0 ? 1 : 0);
