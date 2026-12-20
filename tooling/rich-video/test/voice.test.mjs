import assert from 'node:assert/strict';
import path from 'node:path';
import test from 'node:test';
import { checkFrames } from '../src/produce.mjs';
import { fileFor, renderJobs, roots } from '../src/picture.mjs';
import { parseVoice, placeSlices, VoiceError, voiceSeconds } from '../src/voice.mjs';

const base = () => ({
  format: 'ig-skool/rich-voice',
  version: 1,
  take: { sha256: 'a'.repeat(64), decoded_sha256: 'b'.repeat(64), samples: 10 },
  decode: { sample_rate: 44100, sample_format: 's16' },
  fade: { samples: 0, first: 0 },
  slices: [{ from: 2, to: 6, at: 1 }],
  length: 8,
  gain: null,
  encode: { codec: 'aac', bitrate: '192k', sample_rate: null, at: 'track' },
});
const parse = (v) => parseVoice(JSON.stringify(v));
const refused = (change, code) =>
  assert.throws(
    () => {
      const v = base();
      change(v);
      parse(v);
    },
    (e) => e instanceof VoiceError && e.message === code,
  );

test('a valid slice list is read; its length is in seconds of the decode rate', () => {
  const v = parse(base());
  assert.equal(voiceSeconds({ ...v, length: 88200 }), 2);
});

test('a slice list that does not fit its take or timeline is refused', () => {
  refused((v) => (v.format = 'other'), 'voice_json_format');
  refused((v) => (v.take.sha256 = 'not a hash'), 'voice_json_take');
  refused((v) => (v.slices[0].to = 11), 'voice_json_slices');
  refused((v) => (v.slices[0].to = 2), 'voice_json_slices');
  refused((v) => (v.slices[0].at = 5), 'voice_json_slices');
  refused((v) => (v.slices = []), 'voice_json_slices');
  refused((v) => (v.decode.sample_rate = 22050), 'voice_json_decode');
  refused((v) => (v.fade.first = 2), 'voice_json_fade');
  refused((v) => (v.gain = { db: 40, precision: 'float', stage: 'pcm' }), 'voice_json_gain');
  refused((v) => (v.gain = { db: 1, precision: 'float', stage: 'later' }), 'voice_json_gain');
  refused((v) => (v.encode.bitrate = '1000k'), 'voice_json_encode');
  refused((v) => (v.encode.at = 'somewhere'), 'voice_json_encode');
  assert.throws(() => parseVoice('{'), /voice_json_not_json/);
});

test('slices are copied sample for sample onto silence', () => {
  const v = parse(base());
  const take = Buffer.from(new Int16Array([0, 1, 100, -200, 300, -400, 5, 6]).buffer);
  const out = new Int16Array(new Uint8Array(placeSlices(take, v)).buffer);
  assert.deepEqual([...out], [0, 100, -200, 300, -400, 0, 0, 0]);
});

test('a fade weights only the ends of a slice, rounded as 16-bit samples hold it', () => {
  const v = parse({ ...base(), fade: { samples: 2, first: 1 } });
  const take = Buffer.from(new Int16Array([0, 0, 101, 101, 101, 101, 0, 0, 0, 0]).buffer);
  const out = new Int16Array(new Uint8Array(placeSlices(take, v)).buffer);
  // k = 0..3 of n = 4: weights min(1, (k + 1) / 2, (4 - k) / 2) = 0.5, 1, 1, 0.5
  assert.deepEqual([...out], [0, 51, 101, 101, 51, 0, 0, 0]);
});

test('a float timeline keeps float samples; a fade from zero starts at silence', () => {
  const v = parse({
    ...base(),
    decode: { sample_rate: 44100, sample_format: 'f32' },
    fade: { samples: 2, first: 0 },
  });
  const take = Buffer.from(new Float32Array([0, 0, 0.5, 0.5, 0.5, 0.5, 0, 0, 0, 0]).buffer);
  const out = new Float32Array(new Uint8Array(placeSlices(take, v)).buffer);
  assert.deepEqual([...out], [0, 0, 0.25, 0.5, 0.25, 0, 0, 0]);
});

test('the page reads only its folder, the shared cast and the fonts', () => {
  const page = path.resolve('/lessons/a/video-rich');
  const served = roots(page);
  assert.equal(fileFor('http://lesson.local/scenes/s1.js', served), `${page}/scenes/s1.js`);
  assert.match(fileFor('http://lesson.local/cast/cast.js', served), /rich-video\/cast\/cast\.js$/);
  assert.match(
    fileFor('http://lesson.local/fonts/jost/jost-latin-wght-normal.woff2', served),
    /jost-latin-wght-normal\.woff2$/,
  );
  assert.equal(fileFor('http://lesson.local/../secret.js', served), null);
  assert.equal(fileFor('http://lesson.local/%2e%2e/voice.json', served), null);
  assert.equal(fileFor('http://lesson.local/voice.json', served), null, 'not a page file type');
  assert.equal(fileFor('https://cdn.example.com/x.js', served), null);
});

test('the frames checked are the middles of six scenes spread over the video', () => {
  const scenes = [35.0333, 39.7667, 59.9667, 50.1333, 58.3667, 48.5333, 25.3];
  const frames = checkFrames(scenes);
  assert.deepEqual(frames, [525, 1647, 3143, 4795, 6422, 8026]);
  assert.deepEqual(checkFrames([10, 20]), [150, 600]);
});

test('scenes are drawn by one page less than the cores, or as many as RICH_RENDER_JOBS asks', () => {
  assert.equal(renderJobs({}, 4), 3);
  assert.equal(renderJobs({}, 1), 1);
  assert.equal(renderJobs({ RICH_RENDER_JOBS: '2' }, 16), 2);
  assert.equal(renderJobs({ RICH_RENDER_JOBS: 'many' }, 2), 1);
  assert.equal(renderJobs({ RICH_RENDER_JOBS: '50' }, 2), 8);
});
