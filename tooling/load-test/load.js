// Load test of the IG Skoool backend with k6 (https://k6.io), for a STAGING project only.
// Not run in CI and never against production: see README.md before running it.
//
//   k6 run -e TARGET_URL=https://<staging-ref>.supabase.co -e ANON_KEY=<publishable key> \
//     -e TOKENS=./tokens.json -e LESSON_ID=<uuid> -e QUIZ_ID=<uuid> -e EXAM_ID=<uuid> \
//     -e STAGING_ONLY=yes load.js
import http from 'k6/http';
import { check, sleep } from 'k6';
import { Counter, Trend } from 'k6/metrics';
import exec from 'k6/execution';

const env = __ENV;
if (env.STAGING_ONLY !== 'yes')
  throw new Error('Set STAGING_ONLY=yes: this script is for a staging project.');
for (const name of ['TARGET_URL', 'ANON_KEY', 'TOKENS', 'LESSON_ID', 'QUIZ_ID', 'EXAM_ID'])
  if (!env[name]) throw new Error(`Missing ${name}`);

// tokens.json: [{ "access_token": "..." }, ...], one signed-in kid each (README.md).
const kids = JSON.parse(open(env.TOKENS));
const PEAK = Number(env.PEAK_VUS || Math.min(kids.length, 500));
const BURST = Number(env.BURST_VUS || Math.min(kids.length, 300));
const HEARTBEAT_S = 30;
const RAMP = env.RAMP || '5m';

export const options = {
  scenarios: {
    // Kids watching, answering quizzes and opening screens, ramping up to PEAK.
    mixed: {
      executor: 'ramping-vus',
      exec: 'mixed',
      startVUs: 0,
      stages: [
        { duration: RAMP, target: PEAK },
        { duration: env.HOLD || '10m', target: PEAK },
        { duration: '1m', target: 0 },
      ],
    },
    // A whole class submitting an exam on the same second (auto-submit at the deadline).
    exam_burst: {
      executor: 'per-vu-iterations',
      exec: 'examBurst',
      vus: BURST,
      iterations: 1,
      startTime: env.BURST_AT || '8m',
      maxDuration: '5m',
    },
  },
  thresholds: {
    http_req_failed: ['rate<0.01'],
    'http_req_duration{fn:save-progress}': ['p(95)<800'],
    'http_req_duration{fn:answer-question}': ['p(95)<1000'],
    'http_req_duration{fn:submit-attempt}': ['p(95)<5000'],
    exam_expired: ['count==0'],
  },
};

const expired = new Counter('exam_expired');
const submitLag = new Trend('exam_submit_lag_ms');

function kid() {
  return kids[(exec.vu.idInTest - 1) % kids.length];
}

function headers(token) {
  return {
    apikey: env.ANON_KEY,
    authorization: `Bearer ${token}`,
    'content-type': 'application/json',
  };
}

function fn(name, body, token) {
  const res = http.post(`${env.TARGET_URL}/functions/v1/${name}`, JSON.stringify(body), {
    headers: headers(token),
    tags: { fn: name },
    timeout: '20s',
  });
  check(res, { [`${name} ok`]: (r) => r.status === 200 });
  return res.status === 200 ? res.json('data') : null;
}

function read(path, token) {
  const res = http.get(`${env.TARGET_URL}/rest/v1/${path}`, {
    headers: headers(token),
    tags: { fn: 'rest' },
  });
  check(res, { 'read ok': (r) => r.status === 200 });
}

// One kid for about 5 minutes: home and lesson reads, video heartbeats, a few quiz answers.
export function mixed() {
  const token = kid().access_token;
  read(`v_lesson_progress?select=lesson_id,watched_pct,completed_at&limit=50`, token);
  read(`lessons?select=id,title,summary&id=eq.${env.LESSON_ID}`, token);
  let watched = Math.floor(Math.random() * 300);
  for (let beat = 0; beat < 10; beat++) {
    sleep(HEARTBEAT_S * (0.9 + Math.random() * 0.2));
    const start = watched;
    watched += HEARTBEAT_S;
    fn(
      'save-progress',
      { lesson_id: env.LESSON_ID, position_s: watched, ranges: [[start, watched]] },
      token,
    );
    if (beat % 4 === 3) quizStep(token);
  }
}

function quizStep(token) {
  const started = fn('start-attempt', { assessment_id: env.QUIZ_ID }, token);
  const question = started && started.questions && started.questions[0];
  if (!question) return;
  const answer = question.type === 'mcq' ? { choice: question.options[0].id } : { text: '1' };
  fn(
    'answer-question',
    { attempt_id: started.attempt.id, question_id: question.question_id, answer },
    token,
  );
}

// Start the exam, wait for the shared deadline-like moment, submit all at once.
export function examBurst() {
  const token = kid().access_token;
  const started = fn('start-attempt', { assessment_id: env.EXAM_ID }, token);
  if (!started) return;
  const answers = started.questions.map((q) => ({
    question_id: q.question_id,
    answer: q.type === 'mcq' ? { choice: q.options[0].id } : { text: '1' },
  }));
  // All VUs started together: line them up on the next whole 30 seconds.
  const now = Date.now();
  sleep((30_000 - (now % 30_000)) / 1000);
  // The phone spreads auto-submits by up to 10 s (SPREAD=0 tests the worst case).
  sleep(Math.random() * Number(env.SPREAD_S ?? 10));
  const sentAt = Date.now();
  const done = fn('submit-attempt', { attempt_id: started.attempt.id, answers }, token);
  submitLag.add(Date.now() - sentAt);
  if (done && done.attempt.status === 'expired') expired.add(1);
}
