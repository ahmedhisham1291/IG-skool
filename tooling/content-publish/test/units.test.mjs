import assert from 'node:assert/strict';
import path from 'node:path';
import test from 'node:test';
import { ElevenLabsNarrator, speechSpan } from '../src/elevenlabs.mjs';
import { discover, select, unitOf } from '../src/lessons.mjs';
import { sceneKey, timeline } from '../src/narration.mjs';
import { captionDrift, cues, judge } from '../src/video.mjs';

const content = path.resolve(import.meta.dirname, '..', '..', '..', 'content');
const VOICE = {
  voice_id: 'voice one',
  voice_name: 'Sattar',
  model_id: 'm',
  output_format: 'mp3_44100_128',
  voice_settings: { stability: 0.5 },
  loudness_lufs: -16,
  true_peak_db: -1.5,
};

test('lesson folders are found in course order with their keys', () => {
  const lessons = discover(content).filter((l) => l.year === 8);
  assert.ok(lessons.length >= 4);
  assert.equal(lessons[0].key.split('/')[1], '01-integers');
  assert.deepEqual(lessons[0].unit, { position: 1, title: 'Integers' });
  assert.deepEqual(
    lessons.slice(0, 4).map((l) => l.position),
    [0, 1, 2, 3],
  );
  const recap = lessons.find((l) => l.key === 'year-8/01-integers/1-1-factors-multiples-primes');
  assert.ok(recap.hasLab && recap.hasVideo);
  assert.deepEqual(unitOf('12-ratio-and-proportion'), {
    position: 12,
    title: 'Ratio and proportion',
  });
  // The main book's own chapter titles, commas included (docs/adr/0117).
  const unit2 = lessons.find((l) =>
    l.key.startsWith('year-8/02-expressions-formulae-and-equations/'),
  );
  assert.deepEqual(unit2.unit, { position: 2, title: 'Expressions, formulae and equations' });
  const year7 = discover(content).filter((l) => l.year === 7);
  assert.equal(year7.find((l) => l.unit.position === 15).unit.title, 'Shapes, area and volume');
  assert.equal(select(lessons, { only: [] }).length, 0, 'nothing unless asked');
  assert.equal(select(lessons, { only: ['content/year-8/01-integers/1-4-indices'] }).length, 1);
  assert.equal(
    select(lessons, { only: ['year-8/01-integers'] }).length,
    lessons.filter((l) => l.unit.position === 1).length,
  );
});

test('the timeline places each scene after the last with a pause', () => {
  const { timings, total } = timeline(
    [
      { scene: 1, seconds: 10, speechStart: 0.2, speechEnd: 9.8 },
      { scene: 2, seconds: 5, speechStart: 0.1, speechEnd: 4.9 },
    ],
    { lead: 0.5, pause: 1 },
  );
  assert.deepEqual(timings, [
    { scene: 1, start: 0.7, end: 10.3 },
    { scene: 2, start: 11.6, end: 16.4 },
  ]);
  assert.equal(total, 18);
});

test('a scene is synthesised again only when its text or the voice changes', () => {
  const a = sceneKey('Hello there.', VOICE);
  assert.equal(sceneKey('Hello there.', { ...VOICE }), a);
  assert.notEqual(sceneKey('Hello there!', VOICE), a);
  assert.notEqual(sceneKey('Hello there.', { ...VOICE, model_id: 'other' }), a);
});

test('the speech span skips leading and trailing spaces', () => {
  const span = speechSpan({
    characters: [' ', 'H', 'i', ' '],
    character_start_times_seconds: [0, 0.3, 0.4, 0.5],
    character_end_times_seconds: [0.3, 0.4, 0.5, 0.9],
  });
  assert.deepEqual(span, { speechStart: 0.3, speechEnd: 0.5 });
  assert.throws(() => speechSpan({ characters: [] }), /no_alignment/);
});

function fakeFetch(answers) {
  const calls = [];
  const fn = async (url, init = {}) => {
    calls.push({ url, init });
    const next = answers.shift();
    return { ok: next.status === 200, status: next.status, json: async () => next.body };
  };
  return { fn, calls };
}

test('ElevenLabs: the voice id is checked, the key goes in a header, failures retry', async () => {
  const audio = Buffer.from('mp3 bytes').toString('base64');
  const { fn, calls } = fakeFetch([
    { status: 200, body: { voices: [{ voice_id: 'voice one', name: 'Sattar - warm' }] } },
    { status: 429, body: {} },
    {
      status: 200,
      body: {
        audio_base64: audio,
        alignment: {
          characters: ['a'],
          character_start_times_seconds: [0.1],
          character_end_times_seconds: [0.6],
        },
      },
    },
  ]);
  const narrator = new ElevenLabsNarrator({
    apiKey: 'a test key',
    voice: VOICE,
    fetchFn: fn,
    sleep: async () => {},
  });
  const spoken = await narrator.speak('a');
  assert.equal(spoken.audio.toString(), 'mp3 bytes');
  assert.deepEqual([spoken.speechStart, spoken.speechEnd], [0.1, 0.6]);
  assert.equal(calls.length, 3);
  assert.match(
    calls[2].url,
    /\/v1\/text-to-speech\/voice%20one\/with-timestamps\?output_format=mp3_44100_128$/,
  );
  assert.equal(calls[2].init.headers['xi-api-key'], 'a test key');
  assert.deepEqual(JSON.parse(calls[2].init.body), {
    text: 'a',
    model_id: 'm',
    voice_settings: { stability: 0.5 },
  });
});

test('ElevenLabs: a missing voice and a refused key fail with one clear line', async () => {
  const missing = new ElevenLabsNarrator({
    apiKey: 'k',
    voice: VOICE,
    fetchFn: fakeFetch([
      { status: 200, body: { voices: [] } },
      { status: 200, body: { voices: [] } },
    ]).fn,
  });
  await assert.rejects(missing.resolveVoice(), /voice_not_found: the voice "Sattar"/);
  const refused = new ElevenLabsNarrator({
    apiKey: 'k',
    voice: VOICE,
    fetchFn: fakeFetch([{ status: 401, body: {} }]).fn,
  });
  await assert.rejects(refused.resolveVoice(), /refused_401/);
});

const VTT =
  'WEBVTT\n\n00:00:00.500 --> 00:00:02.000\nTwo buses leave.\n\n00:00:02.000 --> 00:00:04.000\nWhen?\n';
const SCENES = [{ narration: 'Two buses leave. When?' }];
// The voice of VTT: a lead-in, then a pause before "When?".
const PAUSES = [
  { start: 0, end: 0.5 },
  { start: 1.7, end: 2.0 },
];

test('captions are read as cues', () => {
  assert.deepEqual(cues(VTT), [
    { start: 0.5, end: 2, text: 'Two buses leave.' },
    { start: 2, end: 4, text: 'When?' },
  ]);
});

test('the quality bar passes a good video and names each failure', () => {
  const probe = { width: 1920, height: 1080, videoSeconds: 5, audioSeconds: 5.1 };
  const loud = { lufs: -16.3, truePeak: -1.8 };
  const synced = { pauses: PAUSES, stepDrift: 0.02 };
  assert.deepEqual(
    judge({ probe, loud, vtt: VTT, scenes: SCENES, narrated: true, voice: VOICE, ...synced })
      .failures,
    [],
  );
  const bad = judge({
    probe: { width: 1280, height: 720, videoSeconds: 3, audioSeconds: 5 },
    loud: { lufs: -24, truePeak: 0 },
    vtt: VTT,
    scenes: [{ narration: 'Something else.' }],
    narrated: true,
    voice: VOICE,
    pauses: [
      { start: 0, end: 0.5 },
      { start: 3, end: 3.4 },
    ],
    stepDrift: 0.9,
  });
  assert.deepEqual(bad.failures, [
    'not_1080p',
    'captions_differ_from_narration',
    'captions_past_the_end',
    'audio_video_length_differ',
    'captions_off_voice',
    'steps_off_voice',
    'loudness_off_target',
    'peaks_too_high',
  ]);
  const unmeasured = judge({ probe, loud, vtt: VTT, scenes: SCENES, narrated: true, voice: VOICE });
  assert.deepEqual(
    unmeasured.failures,
    ['captions_off_voice', 'steps_off_voice'],
    'a voiced video is refused when its sync was not measured',
  );
  const silent = judge({
    probe: { ...probe, audioSeconds: null },
    loud: null,
    vtt: VTT,
    scenes: SCENES,
    narrated: false,
    voice: VOICE,
  });
  assert.deepEqual(silent.failures, [], 'a video without voice needs no audio');
});

test('a caption shown before its sentence is spoken is measured as that far off the voice', () => {
  // Captions spread over the speech by length put "When?" at 2.0 s; the voice says it at 3.1 s.
  const late = [
    { start: 0, end: 0.5 },
    { start: 2.8, end: 3.1 },
  ];
  assert.equal(captionDrift(cues(VTT), late), 1.1);
  assert.equal(captionDrift(cues(VTT), PAUSES), 0);
  // Only a caption that starts a sentence must start at a pause.
  const split = cues(
    'WEBVTT\n\n00:00:00.500 --> 00:00:02.000\nTwo buses leave,\n\n00:00:02.000 --> 00:00:04.000\nand go.\n',
  );
  assert.equal(captionDrift(split, [{ start: 0, end: 0.5 }]), 0);
});
