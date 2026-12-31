/* The powers part of the plain lab kit (docs/adr/0156): kinds of number, a root between two integers, standard form
   and powers that go down past 1. Marker "lab-kit: with powers". */
var Powers = (function () {
  'use strict';
  var C = Lab.C;
  var word = Lab.word;
  var num = Lab.num;

  function f1(n) {
    return Math.round(n * 10) / 10;
  }
  function tidy(n) {
    return Number(n.toPrecision(12));
  }
  function start(d, value) {
    return function () {
      return { at: 0, v: d.map(value), bad: null };
    };
  }
  function head(ui, s, d, ok, name) {
    ui.pick(d.length, s.at, ok, name, function (k) {
      s.at = k;
      s.bad = null;
    });
    ui.task('Your task', d[s.at].q);
  }
  /** Tiles [[words, reason]]: the right one has the reason ''. */
  function choose(ui, s, list, cols, take) {
    ui.board(
      list.map(function (t, i) {
        return {
          t: t[0],
          cls: 'word' + (s.bad === i ? ' bad' : ''),
          tap: function () {
            s.bad = t[1] ? i : null;
            if (!t[1]) take();
          },
        };
      }),
      cols,
      'act',
    );
    if (s.bad !== null) ui.say(list[s.bad][1], 'bad');
  }

  /**
   * Where does each number belong? Tasks [{ q, groups: [names], items: [[number, place in groups, why]], ok }]; `why`
   * is said for every wrong tap.
   */
  function placeStep(base, d) {
    return Object.assign(
      {
        start: start(d, function () {
          return 0;
        }),
        draw: function (ui, s) {
          var t = d[s.at];
          var n = s.v[s.at];
          var ok = function (k) {
            return s.v[k] === d[k].items.length;
          };
          head(ui, s, d, ok, 'List');
          var held = t.groups.map(function (g, k) {
            var list = t.items
              .slice(0, n)
              .filter(function (x) {
                return x[1] === k;
              })
              .map(function (x) {
                return x[0];
              });
            return { t: g + (list.length ? ': ' + list.join(',  ') : ''), label: g, cls: 'word' };
          });
          if (ok(s.at)) ui.board(held, 1);
          if (ok(s.at)) return Lab.finish(ui, s, d.length, ok, t.ok, 'list');
          ui.eq(t.items[n][0]);
          ui.board(
            held.map(function (g, k) {
              return Object.assign(g, {
                cls: 'word' + (s.bad === k ? ' bad' : ''),
                tap: function () {
                  s.bad = k === t.items[n][1] ? null : k;
                  if (s.bad === null) s.v[s.at] += 1;
                },
              });
            }),
            1,
            'act',
          );
          if (s.bad !== null) ui.say(t.items[n][2], 'bad');
          return undefined;
        },
      },
      base,
    );
  }

  /** A root between two integers: tasks [{ q, root: 2 | 3, of, start, ok }]; then which one is nearer. */
  function squeezeStep(base, d) {
    var up = function (v, t) {
      return tidy(Math.pow(v, t.root));
    };
    return Object.assign(
      {
        start: start(d, function (t) {
          return { n: t.start, near: false };
        }),
        draw: function (ui, s) {
          var t = d[s.at];
          var v = s.v[s.at];
          var sign = (t.root === 2 ? '√' : '∛') + t.of;
          var small = '^{' + t.root + '}';
          var fits = up(v.n, t) < t.of && t.of < up(v.n + 1, t);
          var ok = function (k) {
            return s.v[k].near;
          };
          head(ui, s, d, ok, 'Root');
          ui.eq(
            v.n + small + ' = ' + up(v.n, t) + '\n' + (v.n + 1) + small + ' = ' + up(v.n + 1, t),
          );
          var lo = up(v.n, t);
          var hi = up(v.n + 1, t);
          var X = Math.max(26, Math.min(334, 70 + ((t.of - lo) / (hi - lo)) * 220));
          var color = fits ? C.green : C.red || '#b3261e';
          var m = '<path d="M14 52H346" stroke="' + C.ink + '" stroke-width="1.6"/>';
          m +=
            '<path d="M70 44v16M290 44v16" stroke="' +
            C.ink +
            '" stroke-width="1.6"/>' +
            word(70, 80, lo, C.ink, 15) +
            word(290, 80, hi, C.ink, 15);
          m +=
            '<circle cx="' +
            f1(X) +
            '" cy="52" r="6" fill="' +
            color +
            '"/>' +
            word(f1(X), 34, t.of, color, 16);
          ui.scene(90, m, t.of + (fits ? ' is' : ' is not') + ' between ' + lo + ' and ' + hi);
          if (ok(s.at)) return Lab.finish(ui, s, d.length, ok, t.ok, 'root');
          if (!fits) {
            ui.mover(
              [
                [
                  '−1',
                  'One less',
                  function () {
                    v.n -= 1;
                  },
                  v.n < 1,
                ],
                [
                  '+1',
                  'One more',
                  function () {
                    v.n += 1;
                  },
                  v.n > 14,
                ],
              ],
              v.n + ' and ' + (v.n + 1),
            );
            ui.say(
              t.of +
                (t.of < lo
                  ? ' is smaller than ' + lo + '. Go down.'
                  : ' is greater than ' + hi + '. Go up.'),
            );
            return undefined;
          }
          var half = tidy(v.n + 0.5);
          var mid = up(half, t);
          var more = t.of > mid;
          ui.line(
            sign +
              ' is between ' +
              v.n +
              ' and ' +
              (v.n + 1) +
              '. Halfway: ' +
              half +
              small +
              ' = ' +
              mid +
              '. Which integer is nearer?',
          );
          choose(
            ui,
            s,
            [v.n, v.n + 1].map(function (x, i) {
              return [
                String(x),
                i === (more ? 1 : 0)
                  ? ''
                  : t.of +
                    ' is ' +
                    (more ? 'more' : 'less') +
                    ' than ' +
                    mid +
                    ', so ' +
                    sign +
                    ' is ' +
                    (more ? 'more' : 'less') +
                    ' than ' +
                    half +
                    '.',
              ];
            }),
            2,
            function () {
              v.near = true;
            },
          );
          return undefined;
        },
      },
      base,
    );
  }

  /** Where the point of a number stands, counted from the left of its digits; and its digits. */
  function read(n) {
    var parts = n.split('.');
    return { digits: parts[0] + (parts[1] || ''), point: parts[0].length };
  }
  /** The power of 10 that a number needs in standard form. */
  function power(n) {
    var r = read(n);
    return r.point - 1 - r.digits.search(/[1-9]/);
  }
  /** Its first number: '46500000' is 4.65. */
  function front(n) {
    var figures = read(n).digits.replace(/^0+|0+$/g, '');
    return figures[0] + (figures.length > 1 ? '.' + figures.slice(1) : '');
  }
  /** Move the point behind the first figure and count: tasks [{ q, n: '46500000', ok }]. */
  function formStep(base, d) {
    return Object.assign(
      {
        start: start(d, function () {
          return { hops: 0, done: false };
        }),
        draw: function (ui, s) {
          var t = d[s.at];
          var v = s.v[s.at];
          var r = read(t.n);
          var goal = power(t.n);
          var ok = function (k) {
            return s.v[k].done;
          };
          head(ui, s, d, ok, 'Number');
          var w = Math.min(30, 330 / (r.digits.length + 1));
          var left = 180 - (r.digits.length * w) / 2;
          var X = function (k) {
            return f1(left + k * w);
          };
          var m = '';
          r.digits.split('').forEach(function (c, i) {
            m += word(X(i + 0.5), 62, c, i === r.digits.search(/[1-9]/) ? C.blue : C.ink, 22);
          });
          // One arc for each place that the point has moved.
          var step = goal < 0 ? 1 : -1;
          for (var k = 0; k < v.hops; k += 1)
            m +=
              '<path d="M' +
              X(r.point + step * k) +
              ' 72Q' +
              X(r.point + step * (k + 0.5)) +
              ' 92 ' +
              X(r.point + step * (k + 1)) +
              ' 72" fill="none" stroke="' +
              C.deep +
              '" stroke-width="1.6"/>';
          m +=
            '<circle cx="' +
            X(r.point + step * v.hops) +
            '" cy="64" r="4.5" fill="' +
            C.deep +
            '"/>';
          m += word(180, 24, v.hops + (v.hops === 1 ? ' place' : ' places'), C.mute, 14);
          ui.scene(100, m, 'The point has moved ' + v.hops + ' places');
          if (ok(s.at)) {
            ui.eq(front(t.n) + ' × 10^{' + num(goal) + '}');
            return Lab.finish(ui, s, d.length, ok, t.ok, 'number');
          }
          if (v.hops < Math.abs(goal)) {
            ui.line('Move the point until it stands behind the first figure that is not 0.');
            var go = function (x) {
              return function () {
                v.hops += x;
              };
            };
            ui.mover(
              [
                ['←', 'Point to the left', go(goal > 0 ? 1 : -1), goal < 0 && !v.hops],
                ['→', 'Point to the right', go(goal > 0 ? -1 : 1), goal > 0 && !v.hops],
              ],
              'Move the point',
            );
            return undefined;
          }
          ui.eq(front(t.n) + ' × 10^{?}');
          var g = Math.abs(goal);
          var list = [
            [num(goal), ''],
            [
              num(-goal),
              goal > 0
                ? 'A minus makes a small number. This one is big.'
                : 'Without the minus it is a big number. This one is less than 1.',
            ],
            [num(goal + 1), 'Count the places again: ' + g + '.'],
          ];
          choose(
            ui,
            s,
            // The order must not show which one is right.
            (g % 2 ? [list[1], list[0], list[2]] : [list[2], list[1], list[0]]).map(function (x) {
              return ['10^{' + x[0] + '}', x[1]];
            }),
            3,
            function () {
              v.done = true;
            },
          );
          return undefined;
        },
      },
      base,
    );
  }

  /** b^k as text, a fraction when k is negative. */
  function shown(b, k) {
    return k < 0 ? '[[1/' + Math.pow(b, -k) + ']]' : String(Math.pow(b, k));
  }
  /** Powers downwards, each one ÷ base: tasks [{ q, base, from, to, ok }]. */
  function downStep(base, d) {
    return Object.assign(
      {
        start: start(d, function () {
          return 1;
        }),
        draw: function (ui, s) {
          var t = d[s.at];
          var n = s.v[s.at];
          var all = t.from - t.to + 1;
          var ok = function (k) {
            return s.v[k] > d[k].from - d[k].to;
          };
          head(ui, s, d, ok, 'Table');
          var tiles = [];
          for (var i = 0; i < all; i += 1) {
            var k = t.from - i;
            var known = i < n;
            tiles.push({
              t: t.base + '^{' + num(k) + '} = ' + (known ? shown(t.base, k) : '?'),
              cls: 'word' + (known ? (k < 1 ? ' good' : '') : i === n ? ' on' : ' dim'),
            });
          }
          ui.board(tiles, 2);
          if (ok(s.at)) return Lab.finish(ui, s, d.length, ok, t.ok, 'table');
          var at = t.from - n;
          ui.line(
            'One less in the index: divide by ' + t.base + '. ' + t.base + '^{' + num(at) + '} = ?',
          );
          var right = [shown(t.base, at), ''];
          var list =
            at > 0
              ? [[String(Math.pow(t.base, at - 1)), 'Divide by ' + t.base + ' only once.'], right]
              : at === 0
                ? [
                    ['0', t.base + ' ÷ ' + t.base + ' is not 0.'],
                    right,
                    [String(t.base), 'Divide ' + t.base + ' by ' + t.base + '.'],
                  ]
                : [
                    right,
                    [
                      num(-Math.pow(t.base, -at)),
                      'You divide a positive number by ' + t.base + '. It stays positive.',
                    ],
                    ['0', 'A positive number ÷ ' + t.base + ' is never 0.'],
                  ];
          choose(ui, s, list, list.length, function () {
            s.v[s.at] += 1;
          });
          return undefined;
        },
      },
      base,
    );
  }

  /** Powers of a negative number, one factor more each time: tasks [{ q, base: -2, to, ok }]. Which sign? */
  function signStep(base, d) {
    return Object.assign(
      {
        start: start(d, function () {
          return 1;
        }),
        draw: function (ui, s) {
          var t = d[s.at];
          var n = s.v[s.at];
          var ok = function (k) {
            return s.v[k] === d[k].to;
          };
          head(ui, s, d, ok, 'Number');
          var tiles = [];
          for (var k = 1; k <= t.to; k += 1) {
            var v = Math.pow(t.base, k);
            tiles.push({
              t: '(' + num(t.base) + ')^{' + k + '} = ' + (k <= n ? num(v) : '?'),
              cls: 'word' + (k <= n ? (v > 0 ? ' good' : ' gold') : k === n + 1 ? ' on' : ' dim'),
            });
          }
          ui.board(tiles, 2);
          if (ok(s.at)) return Lab.finish(ui, s, d.length, ok, t.ok, 'number');
          var was = Math.pow(t.base, n);
          var next = Math.pow(t.base, n + 1);
          ui.line('One more factor: ' + num(was) + ' × (' + num(t.base) + ') = ?');
          choose(
            ui,
            s,
            [Math.abs(next), -Math.abs(next)].map(function (x) {
              return [
                num(x),
                x === next
                  ? ''
                  : (was < 0 ? 'Negative' : 'Positive') +
                    ' × negative is ' +
                    (next < 0 ? 'negative.' : 'positive.'),
              ];
            }),
            2,
            function () {
              s.v[s.at] += 1;
            },
          );
          return undefined;
        },
      },
      base,
    );
  }

  /**
   * One factor on top cancels one below: tasks [{ q, base, up: factors on top, down: factors below, ok }]; then the
   * index that is left.
   */
  function cancelStep(base, d) {
    return Object.assign(
      {
        start: start(d, function () {
          return { gone: 0, done: false };
        }),
        draw: function (ui, s) {
          var t = d[s.at];
          var v = s.v[s.at];
          var name = typeof t.base === 'string' ? '*' + t.base + '*' : String(t.base);
          var ok = function (k) {
            return s.v[k].done;
          };
          head(ui, s, d, ok, 'Sum');
          var pairs = Math.min(t.up, t.down);
          var row = function (count, y) {
            var w = 34;
            var x0 = 180 - (count * w) / 2;
            var m = count ? '' : word(180, y + 23, '1', C.mute, 18);
            for (var i = 0; i < count; i += 1) {
              var off = i < v.gone;
              m +=
                '<rect x="' +
                f1(x0 + i * w + 2) +
                '" y="' +
                y +
                '" width="30" height="32" rx="5" fill="' +
                (off ? '#f1f3f6' : y < 40 ? '#cfe2f3' : '#f0dfba') +
                '" stroke="' +
                (off ? '#b6c0ce' : C.ink) +
                '" stroke-width="1.3"/>';
              m += word(f1(x0 + i * w + 17), y + 22, t.base, off ? '#8492a6' : C.ink, 17);
              if (off)
                m +=
                  '<path d="M' +
                  f1(x0 + i * w + 6) +
                  ' ' +
                  (y + 28) +
                  'l22 -24" stroke="' +
                  C.deep +
                  '" stroke-width="1.8"/>';
            }
            return m;
          };
          ui.scene(
            94,
            row(t.up, 8) +
              '<path d="M20 47H340" stroke="' +
              C.ink +
              '" stroke-width="1.8"/>' +
              row(t.down, 54),
            t.up - v.gone + ' factors left on top, ' + (t.down - v.gone) + ' below',
          );
          var left = t.up - t.down;
          if (ok(s.at)) {
            ui.eq('= ' + name + '^{' + num(left) + '}');
            return Lab.finish(ui, s, d.length, ok, t.ok, 'sum');
          }
          if (v.gone < pairs) {
            ui.line('One ' + name + ' on top and one ' + name + ' below make 1.');
            ui.act('Cancel a pair', 'wide', function () {
              v.gone += 1;
            });
            return undefined;
          }
          ui.line('What is left, as one power of ' + name + '?');
          var many = Math.abs(left);
          var list = [
            [left, ''],
            [
              -left,
              left < 0
                ? 'What is left stands below the line: the index is negative.'
                : 'What is left stands on top: the index is positive.',
            ],
            [
              t.up + t.down === many ? many + 1 : t.up + t.down,
              'Count only what is left: ' + many + '.',
            ],
          ];
          choose(
            ui,
            s,
            (many % 2 ? [list[1], list[2], list[0]] : [list[1], list[0], list[2]]).map(
              function (x) {
                return [name + '^{' + num(x[0]) + '}', x[1]];
              },
            ),
            3,
            function () {
              v.done = true;
            },
          );
          return undefined;
        },
      },
      base,
    );
  }
  return {
    pictures: { table: Lab.table },
    placeStep: placeStep,
    squeezeStep: squeezeStep,
    formStep: formStep,
    downStep: downStep,
    signStep: signStep,
    cancelStep: cancelStep,
  };
})();
