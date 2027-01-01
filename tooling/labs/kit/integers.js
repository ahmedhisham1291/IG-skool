/* The integers part of the plain lab kit (docs/adr/0156): a walk on the number line, products that go down step by
   step, lists of multiples and factors, divisibility tests, squares and cubes that grow. Marker "lab-kit: with integers". */
var Integers = (function () {
  'use strict';
  var C = Lab.C;
  var word = Lab.word;
  var num = Lab.num;
  var FILL = { blue: '#cfe2f3', gold: '#f0dfba', green: '#c9eadd' };

  function f1(n) {
    return Math.round(n * 10) / 10;
  }
  function start(d, value) {
    return function () {
      return { at: 0, v: d.map(value), bad: '' };
    };
  }
  function head(ui, s, d, ok, name) {
    ui.pick(d.length, s.at, ok, name, function (k) {
      s.at = k;
      s.bad = '';
    });
    ui.task('Your task', d[s.at].q);
  }
  /** A negative number behind a sign stands in brackets. */
  function inner(n) {
    return n < 0 ? '(' + num(n) + ')' : num(n);
  }
  function box(x, y, w, h, fill, line) {
    return (
      '<rect x="' +
      f1(x) +
      '" y="' +
      f1(y) +
      '" width="' +
      f1(w) +
      '" height="' +
      f1(h) +
      '" rx="4" fill="' +
      fill +
      '" stroke="' +
      (line || C.ink) +
      '" stroke-width="1.2"/>'
    );
  }

  /* ---- Add and subtract on a line ---- */
  function target(t) {
    return t.op === '+' ? t.from + t.n : t.from - t.n;
  }
  /** Why this place is not the answer. */
  function astray(t, p) {
    if (p === t.from) return 'You are still at the start. Move first.';
    var right = target(t) > t.from;
    if (p > t.from !== right) {
      if (t.op === '+')
        return t.n < 0
          ? 'To add a negative number, go left.'
          : 'To add a positive number, go right.';
      return t.n < 0
        ? 'To subtract a negative number, go right.'
        : 'To subtract a positive number, go left.';
    }
    return 'The direction is right. Move exactly ' + num(Math.abs(t.n)) + ' steps.';
  }
  /** A walk on the number line: tasks [{ q, from, op: '+' | '−', n, lo, hi, ok }]. */
  function walkStep(base, d) {
    return Object.assign(
      {
        start: start(d, function (t) {
          return { p: t.from, done: false };
        }),
        draw: function (ui, s) {
          var t = d[s.at];
          var v = s.v[s.at];
          var ok = function (k) {
            return s.v[k].done;
          };
          head(ui, s, d, ok, 'Sum');
          ui.eq(
            num(t.from) + ' ' + t.op + ' ' + inner(t.n) + ' = ' + (v.done ? num(target(t)) : '?'),
          );
          var X = function (n) {
            return f1(22 + ((n - t.lo) / (t.hi - t.lo)) * 316);
          };
          var hops = v.p === t.from ? [] : [[t.from, v.p, v.done ? C.green : C.blue]];
          var m = Lab.numberLine(
            { min: t.lo, max: t.hi, step: 1, every: t.hi - t.lo > 14 ? 2 : 1, hops: hops },
            76,
          );
          m +=
            '<circle cx="' +
            X(t.from) +
            '" cy="76" r="5" fill="#fff" stroke="' +
            C.ink +
            '" stroke-width="2"/><circle cx="' +
            X(v.p) +
            '" cy="76" r="6" fill="' +
            (v.done ? C.green : C.blue) +
            '"/>';
          ui.scene(106, m, 'A number line. You stand at ' + num(v.p));
          if (v.done) return Lab.finish(ui, s, d.length, ok, t.ok, 'sum');
          ui.line('You stand at ' + num(v.p));
          var go = function (k) {
            return function () {
              v.p = Math.max(t.lo, Math.min(t.hi, v.p + k));
              s.bad = '';
            };
          };
          ui.mover(
            [
              ['← 5', '5 steps left', go(-5), v.p === t.lo],
              ['← 1', '1 step left', go(-1), v.p === t.lo],
              ['1 →', '1 step right', go(1), v.p === t.hi],
              ['5 →', '5 steps right', go(5), v.p === t.hi],
            ],
            '',
          );
          ui.act('This is the answer', 'wide', function () {
            if (v.p === target(t)) v.done = true;
            else s.bad = astray(t, v.p);
          });
          if (s.bad) ui.say(s.bad, 'bad');
          return undefined;
        },
      },
      base,
    );
  }

  /* ---- Products that go down ---- */
  /** Products line by line: tasks [{ q, top, low, by, ok }]: top × by, one less each time, until low × by. */
  function downStep(base, d) {
    return Object.assign(
      {
        start: start(d, function () {
          return 2;
        }),
        draw: function (ui, s) {
          var t = d[s.at];
          var n = s.v[s.at];
          var many = t.top - t.low + 1;
          var ok = function (k) {
            return s.v[k] === d[k].top - d[k].low + 1;
          };
          head(ui, s, d, ok, 'Pattern');
          var m = '';
          for (var i = 0; i < many; i += 1) {
            var a = t.top - i;
            var on = i < n;
            m +=
              word(168, 20 + i * 25, num(a) + ' × ' + inner(t.by) + ' =', C.ink, 17, 'end') +
              word(
                184,
                20 + i * 25,
                on ? num(a * t.by) : '?',
                on ? (i === n - 1 ? C.blue : C.ink) : C.mute,
                17,
                'start',
              );
          }
          ui.scene(many * 25 + 6, m, 'Products of ' + num(t.by));
          if (ok(s.at)) return Lab.finish(ui, s, d.length, ok, t.ok, 'pattern');
          var last = (t.top - n + 1) * t.by;
          var next = last - t.by;
          var goes =
            'The answers go ' +
            (t.by < 0 ? 'up' : 'down') +
            ' by ' +
            num(Math.abs(t.by)) +
            ' each time.';
          var tiles = [
            [next, ''],
            [last + t.by, goes],
          ];
          if (next !== 0 && -next !== last + t.by) tiles.push([-next, goes + ' Look at the sign.']);
          tiles.sort(function (x, y) {
            return x[0] - y[0];
          });
          ui.line('Go on with the pattern.');
          ui.board(
            tiles.map(function (x) {
              return {
                t: num(x[0]),
                cls: s.bad && s.tap === x[0] ? 'bad' : '',
                tap: function () {
                  s.tap = x[0];
                  s.bad = x[1];
                  if (!x[1]) s.v[s.at] += 1;
                },
              };
            }),
            3,
            'act',
          );
          if (s.bad) ui.say(s.bad, 'bad');
          return undefined;
        },
      },
      base,
    );
  }

  /* ---- Lists ---- */
  /** Two lists of multiples until they share a number: tasks [{ q, a, b, ok }]. At most nine in a list. */
  function meetStep(base, d) {
    var shared = function (t, v) {
      for (var i = 1; i <= v[0]; i += 1)
        if ((i * t.a) % t.b === 0 && (i * t.a) / t.b <= v[1]) return i * t.a;
      return 0;
    };
    return Object.assign(
      {
        start: start(d, function () {
          return [1, 1];
        }),
        draw: function (ui, s) {
          var t = d[s.at];
          var v = s.v[s.at];
          var ok = function (k) {
            return shared(d[k], s.v[k]) > 0;
          };
          head(ui, s, d, ok, 'Pair');
          var meet = shared(t, v);
          var m = '';
          [t.a, t.b].forEach(function (a, r) {
            m += word(18, 18 + r * 62, 'Multiples of ' + num(a), C.mute, 13, 'start');
            for (var i = 1; i <= v[r]; i += 1)
              m +=
                box(
                  18 + (i - 1) * 36,
                  25 + r * 62,
                  33,
                  28,
                  i * a === meet ? FILL.green : FILL.blue,
                ) + word(34.5 + (i - 1) * 36, 44 + r * 62, num(i * a), C.ink, 14);
          });
          ui.scene(122, m, 'Multiples of ' + num(t.a) + ' and of ' + num(t.b));
          if (meet) return Lab.finish(ui, s, d.length, ok, t.ok, 'pair');
          var less = v[0] * t.a < v[1] * t.b ? 0 : 1;
          ui.line('Make the list with the smaller last number longer.');
          [t.a, t.b].forEach(function (a, r) {
            ui.act('Next multiple of ' + num(a), 'wide', function () {
              s.bad =
                r === less
                  ? ''
                  : 'Wait: ' +
                    num(v[r] * a) +
                    ' is already past the other list. Go on with the other one.';
              if (r === less) v[r] += 1;
            });
          });
          if (s.bad) ui.say(s.bad, 'bad');
          return undefined;
        },
      },
      base,
    );
  }
  /** Factor pairs in order: tasks [{ q, n, ok }]. A child says for 1, 2, 3 … if it is a factor, until the pairs meet. */
  function pairStep(base, d) {
    var last = function (n) {
      return Math.floor(Math.sqrt(n));
    };
    return Object.assign(
      {
        start: start(d, function () {
          return 1;
        }),
        draw: function (ui, s) {
          var t = d[s.at];
          var k = s.v[s.at];
          var ok = function (i) {
            return s.v[i] > last(d[i].n);
          };
          head(ui, s, d, ok, 'Number');
          var pairs = [];
          for (var i = 1; i < k; i += 1) if (t.n % i === 0) pairs.push([i, t.n / i]);
          var m = pairs.length ? '' : word(180, 30, 'No pair yet', C.mute, 15);
          pairs.forEach(function (p, j) {
            var x = 20 + (j % 3) * 108;
            var y = 6 + Math.floor(j / 3) * 40;
            m +=
              box(x, y, 102, 32, FILL.blue) +
              word(x + 51, y + 22, num(p[0]) + ' × ' + num(p[1]), C.ink, 16);
          });
          ui.eq(
            ok(s.at)
              ? 'All factor pairs of ' + num(t.n)
              : 'Is ' + num(k) + ' a factor of ' + num(t.n) + '?',
          );
          ui.scene(
            Math.max(1, Math.ceil(pairs.length / 3)) * 40 + 8,
            m,
            'Factor pairs of ' + num(t.n) + ' so far',
          );
          if (ok(s.at)) return Lab.finish(ui, s, d.length, ok, t.ok, 'number');
          var yes = t.n % k === 0;
          var say = function (answer) {
            return function () {
              if (answer === yes) {
                s.v[s.at] += 1;
                s.bad = '';
              } else
                s.bad =
                  num(t.n) +
                  ' ÷ ' +
                  num(k) +
                  ' = ' +
                  num(Math.floor(t.n / k)) +
                  (yes ? ', with nothing left.' : ' remainder ' + num(t.n % k) + '.');
            };
          };
          ui.act('Yes', '', say(true));
          ui.act('No', '', say(false));
          if (s.bad) ui.say(s.bad, 'bad');
          return undefined;
        },
      },
      base,
    );
  }
  function factors(n) {
    var list = [];
    for (var i = 1; i <= n; i += 1) if (n % i === 0) list.push(i);
    return list;
  }
  /** The factors that two numbers share: tasks [{ q, a, b, ok }]. A child taps them in the list of a. */
  function commonStep(base, d) {
    var all = function (t) {
      return factors(t.a).filter(function (x) {
        return t.b % x === 0;
      });
    };
    return Object.assign(
      {
        start: start(d, function () {
          return [];
        }),
        draw: function (ui, s) {
          var t = d[s.at];
          var got = s.v[s.at];
          var ok = function (k) {
            return s.v[k].length === all(d[k]).length;
          };
          head(ui, s, d, ok, 'Pair');
          var end = ok(s.at);
          var top = all(t)[all(t).length - 1];
          var b = factors(t.b);
          var w = Math.min(40, 320 / b.length);
          var m = word(20, 16, 'Factors of ' + num(t.b), C.mute, 13, 'start');
          b.forEach(function (x, i) {
            var on = got.indexOf(x) >= 0;
            m +=
              box(20 + i * w, 23, w - 3, 28, on ? FILL.green : FILL.blue) +
              word(20 + (i + 0.5) * w - 1.5, 42, num(x), C.ink, 14);
          });
          m += word(
            20,
            74,
            'Factors of ' + num(t.a) + (end ? '' : ': tap the ones in both lists'),
            C.mute,
            13,
            'start',
          );
          ui.scene(80, m, 'Factors of ' + num(t.b) + ': ' + b.map(num).join(', '));
          ui.board(
            factors(t.a).map(function (x) {
              var on = got.indexOf(x) >= 0;
              return {
                t: num(x),
                cls: on ? 'good' : s.bad && s.tap === x ? 'bad' : '',
                on: on,
                off: on || end,
                tap: function () {
                  s.tap = x;
                  s.bad = t.b % x ? num(x) + ' is not in the list of ' + num(t.b) + '.' : '';
                  if (!s.bad) got.push(x);
                },
              };
            }),
            5,
          );
          if (end) {
            ui.metrics([['The largest one in both lists', num(top), '', 'ok']]);
            return Lab.finish(ui, s, d.length, ok, t.ok, 'pair');
          }
          if (s.bad) ui.say(s.bad, 'bad');
          return undefined;
        },
      },
      base,
    );
  }

  /* ---- Divisibility ---- */
  /** What a test sees in the number n. */
  function evidence(n, by) {
    var t = String(n);
    var digits = t.split('').map(Number);
    var total = digits.reduce(function (a, b) {
      return a + b;
    }, 0);
    var goes = by + (n % by ? ' does not go' : ' goes') + ' into it.';
    if (by === 2) return 'The last digit is ' + t.slice(-1) + ': ' + (n % 2 ? 'odd' : 'even') + '.';
    if (by === 5 || by === 10) return 'The last digit is ' + t.slice(-1) + '.';
    if (by === 3 || by === 9)
      return 'Digit sum: ' + digits.join(' + ') + ' = ' + total + '. ' + goes;
    if (by === 4 || by === 8) {
      var end = t.slice(by === 4 ? -2 : -3);
      return 'The last ' + (by === 4 ? 'two' : 'three') + ' digits: ' + end + '. ' + goes;
    }
    if (by === 6)
      return (
        (n % 2 ? 'It is odd' : 'It is even') +
        ', and its digit sum is ' +
        total +
        '. 6 needs both tests, for 2 and for 3.'
      );
    var odd = 0;
    var even = 0;
    digits.forEach(function (x, i) {
      if (i % 2) even += x;
      else odd += x;
    });
    return (
      'Every second digit: ' +
      odd +
      ' and ' +
      even +
      '. Their difference is ' +
      Math.abs(odd - even) +
      '.'
    );
  }
  /** One test after another: tasks [{ q, n, by: [divisors], ok }]. */
  function testStep(base, d) {
    return Object.assign(
      {
        start: start(d, function () {
          return 0;
        }),
        draw: function (ui, s) {
          var t = d[s.at];
          var k = s.v[s.at];
          var ok = function (i) {
            return s.v[i] === d[i].by.length;
          };
          head(ui, s, d, ok, 'Number');
          ui.eq(num(t.n));
          ui.board(
            t.by.map(function (b, i) {
              var on = i < k;
              return {
                t: on ? num(b) + (t.n % b ? ' no' : ' yes') : num(b),
                label: num(b) + (on ? (t.n % b ? ' no' : ' yes') : ' not tested yet'),
                cls: on && t.n % b === 0 ? 'good' : '',
              };
            }),
            t.by.length,
          );
          if (ok(s.at)) return Lab.finish(ui, s, d.length, ok, t.ok, 'number');
          var by = t.by[k];
          ui.line('Is ' + num(t.n) + ' divisible by ' + num(by) + '?');
          var say = function (answer) {
            return function () {
              if (answer === (t.n % by === 0)) {
                s.v[s.at] += 1;
                s.bad = '';
              } else s.bad = evidence(t.n, by);
            };
          };
          ui.act('Yes', '', say(true));
          ui.act('No', '', say(false));
          if (s.bad) ui.say(s.bad, 'bad');
          return undefined;
        },
      },
      base,
    );
  }

  /* ---- Squares and cubes ---- */
  function grid(n, high) {
    var u = high / n;
    var x0 = 180 - high / 2;
    var m = '';
    for (var i = 0; i < n * n; i += 1)
      m +=
        '<rect x="' +
        f1(x0 + (i % n) * u) +
        '" y="' +
        f1(4 + Math.floor(i / n) * u) +
        '" width="' +
        f1(u) +
        '" height="' +
        f1(u) +
        '" fill="' +
        FILL.blue +
        '" stroke="' +
        C.ink +
        '" stroke-width="1"/>';
    return m;
  }
  /** A cube of small cubes, seen from a corner. */
  function cube(n, high) {
    var u = high / (2 * n);
    var w = u * 0.866 * 2;
    var at = function (x, y, z) {
      return f1(180 + ((x - y) * w) / 2) + ' ' + f1(4 + n * u + ((x + y) * u) / 2 - z * u);
    };
    var face = function (a, b, c, e, fill) {
      return (
        '<path d="M' +
        [a, b, c, e].join('L') +
        'Z" fill="' +
        fill +
        '" stroke="' +
        C.ink +
        '" stroke-width="1" stroke-linejoin="round"/>'
      );
    };
    var m = '';
    for (var i = 0; i < n; i += 1)
      for (var j = 0; j < n; j += 1)
        m +=
          face(at(i, j, n), at(i + 1, j, n), at(i + 1, j + 1, n), at(i, j + 1, n), FILL.blue) +
          face(at(i, n, j), at(i + 1, n, j), at(i + 1, n, j + 1), at(i, n, j + 1), FILL.gold) +
          face(at(n, i, j), at(n, i + 1, j), at(n, i + 1, j + 1), at(n, i, j + 1), FILL.green);
    return m;
  }
  /** A square or a cube that grows: tasks [{ q, dim: 2 | 3, want: side, from: side, ok }]; sides 1 to 15, a cube 1 to 6. */
  function sideStep(base, d) {
    return Object.assign(
      {
        start: start(d, function (t) {
          return t.from;
        }),
        draw: function (ui, s) {
          var t = d[s.at];
          var n = s.v[s.at];
          var ok = function (k) {
            return s.v[k] === d[k].want;
          };
          head(ui, s, d, ok, t.dim === 2 ? 'Square' : 'Cube');
          var all = Math.pow(n, t.dim);
          ui.eq(num(n) + '^{' + t.dim + '} = ' + num(all));
          ui.scene(
            160,
            t.dim === 2 ? grid(n, 150) : cube(n, 150),
            'A ' + (t.dim === 2 ? 'square' : 'cube') + ' with side ' + n,
          );
          ui.metrics([
            ['Side', num(n), '', 'gold'],
            [t.dim === 2 ? 'Small squares' : 'Small cubes', num(all), '', ok(s.at) ? 'ok' : 'blue'],
          ]);
          if (ok(s.at))
            return Lab.finish(ui, s, d.length, ok, t.ok, t.dim === 2 ? 'square' : 'cube');
          var go = function (k) {
            return function () {
              s.v[s.at] = n + k;
            };
          };
          ui.mover(
            [
              ['−', 'Side 1 less', go(-1), n === 1],
              ['+', 'Side 1 more', go(1), n === (t.dim === 2 ? 15 : 6)],
            ],
            'Side ' + n,
          );
          return undefined;
        },
      },
      base,
    );
  }
  return {
    /** Pictures of questions: ['square', side] and ['cube', side]. */
    pictures: {
      table: Lab.table,
      square: function (ui, a) {
        ui.scene(140, grid(a[0], 130), 'A square with side ' + a[0]);
      },
      cube: function (ui, a) {
        ui.scene(140, cube(a[0], 130), 'A cube with side ' + a[0]);
      },
    },
    evidence: evidence,
    walkStep: walkStep,
    downStep: downStep,
    meetStep: meetStep,
    pairStep: pairStep,
    commonStep: commonStep,
    testStep: testStep,
    sideStep: sideStep,
  };
})();
