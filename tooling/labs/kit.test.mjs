import assert from 'node:assert/strict';
import { test } from 'node:test';

import { portraits, share } from './cast.mjs';
import { buildLab } from './kit.mjs';
import './algebra-check.test.mjs';
import { labProblems } from './labs.mjs';
import { namelessBoxes } from './plain-check.mjs';

const src =
  '<!doctype html><html lang="en"><head><title>t</title><!-- lab-kit: css --></head>' +
  '<body><!-- lab-kit: js --><script>Kit.$("x")</script></body></html>';

test('the kit goes in place of the two markers', () => {
  const out = buildLab(src, 'p{color:red}', 'var Kit = {};');
  assert.match(out, /<style>\n {6}p\{color:red\}\n {4}<\/style>/);
  assert.match(out, /<script>\n {6}var Kit = \{\};\n {4}<\/script><script>Kit/);
  assert.doesNotMatch(out, /lab-kit: (css|js) -->/);
  assert.deepEqual(labProblems(out), []);
});

test('a source without both markers, or with one twice, is refused', () => {
  assert.throws(() => buildLab(src.replace('<!-- lab-kit: js -->', ''), '', ''), /js/);
  assert.throws(() => buildLab(src + '<!-- lab-kit: css -->', '', ''), /css/);
});

test('a replacement pattern in the kit is inserted as written', () => {
  assert.match(buildLab(src, '', "s.replace(/a/, '$&$1')"), /'\$&\$1'/);
});

/** A small stand-in for the page: elements keep children and text; any markup parsing fails. */
function fakeDocument() {
  const node = (tag) => {
    const n = {
      tag,
      children: [],
      attrs: {},
      className: '',
      appendChild: (c) => (n.children.push(c), c),
      setAttribute: (k, v) => (n.attrs[k] = String(v)),
      insertAdjacentHTML: (_, html) => n.children.unshift({ tag: '#markup', html }),
      get textContent() {
        return n.children.map((c) => c.textContent ?? '').join('');
      },
      set textContent(v) {
        n.children = v ? [{ tag: '#text', textContent: String(v) }] : [];
      },
    };
    Object.defineProperty(n, 'innerHTML', {
      set() {
        throw new Error('innerHTML used');
      },
    });
    return n;
  };
  const byId = {};
  return {
    byId,
    document: {
      getElementById: (id) => (byId[id] ??= node('div')),
      createElement: node,
      createTextNode: (t) => ({ tag: '#text', textContent: t }),
    },
  };
}

async function loadKit() {
  const { readFileSync } = await import('node:fs');
  const { runInNewContext } = await import('node:vm');
  const src = readFileSync(new URL('./kit/kit.js', import.meta.url), 'utf8');
  const fake = fakeDocument();
  const sandbox = { window: {}, document: fake.document };
  runInNewContext(`${src}\nthis.Kit = Kit;`, sandbox);
  return { Kit: sandbox.Kit, byId: fake.byId };
}

const NASTY = '<scr<script>ipt>alert(1)</script> and <img src=x onerror="go()">';

test('typed or built text is shown as text: feedback, bubble and working never parse markup', async () => {
  const { Kit, byId } = await loadKit();
  Kit.feedback(NASTY, 'bad');
  assert.equal(byId.feedback.textContent, NASTY);
  Kit.say('omar', 'happy', NASTY);
  const markup = byId.say.children.filter((c) => c.tag === '#markup');
  assert.equal(markup.length, 1);
  assert.doesNotMatch(markup[0].html, /script|onerror/);
  assert.equal(byId.say.textContent, `Omar: ${NASTY}`);
  Kit.work(
    [
      { l: NASTY, r: '5' },
      { row: NASTY, ans: true },
    ],
    NASTY,
  );
  assert.equal(byId.work.textContent, `${NASTY}=5${NASTY}${NASTY}`);
  Kit.show(Kit.$('eq'), ['3', Kit.X, ' ', { cls: 'rel-bad', t: '<' }, ' 19']);
  const italic = byId.eq.children.find((c) => c.tag === 'i');
  assert.equal(italic.textContent, 'x');
  assert.equal(byId.eq.textContent, '3x < 19');
});

test('the kit escapes text: a tag inside a label stays text', async () => {
  const { Kit } = await loadKit();
  const nasty = NASTY;
  const out = Kit.esc(nasty);
  assert.doesNotMatch(out, /[<>"]/);
  assert.equal(
    out.replace(
      /&lt;|&gt;|&quot;|&#39;|&amp;/g,
      (m) => ({ '&lt;': '<', '&gt;': '>', '&quot;': '"', '&#39;': "'", '&amp;': '&' })[m],
    ),
    nasty,
  );
  const attrs = Kit.piece('block', '1" onclick="x', nasty);
  assert.doesNotMatch(attrs, /<|onclick="x/);
  assert.match(attrs, /aria-label="&lt;scr&lt;script&gt;ipt&gt;/);
});

test('a story marker adds the story part and the portraits of the kids it names, once', () => {
  const marker = '<!-- lab-kit: story yassin hadeer -->';
  const told = src.replace('<script>Kit', `${marker}<script>Kit`);
  const story = { css: 'b{margin:0}', js: 'var Story = {};' };
  const out = buildLab(told, 'p{color:red}', 'var Kit = {};', story);
  assert.match(out, /p\{color:red\}\n {6}b\{margin:0\}/);
  assert.match(out, /var Kit = \{\};\n {6}var LabCast = .*;\n {6}var Story = \{\};/);
  assert.doesNotMatch(out, /lab-kit: story/);
  assert.deepEqual(labProblems(out), []);
  const plain = buildLab(src, 'p{color:red}', 'var Kit = {};', story);
  assert.doesNotMatch(plain, /LabCast|Story|margin:0/);
  assert.throws(() => buildLab(told + marker, '', '', story), /at most one/);
  assert.throws(() => buildLab(told.replace('hadeer', 'nobody'), '', '', story), /nobody/);
});

test('portraits: every mood is a full drawing of the kid, and the moods differ', () => {
  const { yassin } = portraits(['yassin']);
  assert.equal(yassin.name, 'Yassin');
  const faces = Object.values(yassin.moods).map((m) => yassin.start + m + yassin.end);
  assert.deepEqual(Object.keys(yassin.moods), ['calm', 'happy', 'think', 'wow']);
  assert.equal(new Set(faces).size, 4);
  for (const svg of faces) {
    assert.equal(svg.match(/<g[\s>]/g).length, svg.match(/<\/g>/g).length);
    assert.doesNotMatch(svg, /<script|\son[a-z]+=|https?:/);
  }
  assert.throws(() => portraits(['../omar']), /not a kid/);
});

test('texts that share a start and an end are kept once', () => {
  assert.deepEqual(share(['abXcd', 'abYYcd']), ['ab', ['X', 'YY'], 'cd']);
  assert.deepEqual(share(['aa', 'aaa']), ['aa', ['', 'a'], '']);
});

test('a plain lab gets the plain part, and never together with a story', () => {
  const quiet = src.replace('<script>', '<!-- lab-kit: plain --><script>');
  const plain = { css: '.q{}', js: 'var Lab = {};' };
  const out = buildLab(quiet, 'p{}', 'var Kit = {};', undefined, plain);
  assert.match(out, /\.q\{\}/);
  assert.match(out, /var Kit = \{\};\n\s*var Lab = \{\};/);
  assert.doesNotMatch(out, /lab-kit: plain/);
  assert.doesNotMatch(buildLab(src, '', '', undefined, plain), /var Lab/);
  const both = quiet.replace('<script>', '<!-- lab-kit: story aya --><script>');
  assert.throws(() => buildLab(both, '', '', undefined, plain), /not both/);
});

test('a plain lab may add the drawings of its chapter', () => {
  const quiet = src.replace(
    '<script>',
    '<!-- lab-kit: plain --><!-- lab-kit: with charts --><script>',
  );
  const plain = {
    css: '',
    js: 'var Lab = {};',
    extras: { charts: { css: '.d{}', js: 'var Charts = {};' } },
  };
  const out = buildLab(quiet, '', 'var Kit = {};', undefined, plain);
  assert.match(out, /var Lab = \{\};\n\s*var Charts = \{\};/);
  assert.match(out, /\.d\{\}/);
  assert.throws(
    () => buildLab(quiet, '', '', undefined, { css: '', js: '' }),
    /no kit part charts/,
  );
});

test('boxes without names are found: their values pass in any order', () => {
  const any = [
    [8, ' cm, ', 10, ' cm, ', 6, ' cm'],
    [9, ', ', 18, ', ', 27],
    [2, ' + ', 23, ' = 25'],
    ['*x* = ', 13, ' or ', -13],
  ];
  const fixed = [
    ['Mean: ', 14, ', median: ', 9],
    [3, ' : ', 7],
    ['1, 3, ', 5, ', 9, ', 15, ', 45'],
    [100, ' cm\n', 1000, ' mm'],
    [25, '(', 4, ' − π)'],
    ['2', { v: 4, up: 1 }, ' × 3', { v: 2, up: 1 }],
    [7],
  ];
  for (const parts of any) assert.equal(namelessBoxes(parts), true, JSON.stringify(parts));
  for (const parts of fixed) assert.equal(namelessBoxes(parts), false, JSON.stringify(parts));
});
