/* The mixed part of the plain lab kit (docs/adr/0156): fractions and mixed numbers in bars. Put the dots on a decimal,
   put fractions in order on a line, open a whole, split an area, fill fractions into wholes, cut two bars alike, pair
   numbers that make a whole. Marker "lab-kit: with fractions mixed". */
var Mixed = (function () {
  'use strict';
  var C = Lab.C;
  var word = Lab.word;
  var num = Lab.num;
  var FILL = { blue: '#cfe2f3', gold: '#f0dfba', green: '#c9eadd' };
  var DOT = '\u0307';

  function f1(n) {
    return Math.round(n * 10) / 10;
  }
  function hcf(a, b) {
    return b ? hcf(b, a % b) : Math.abs(a);
  }
  /** n over d as it is, with its minus in front. */
  function frac(n, d) {
    return (n < 0 ? '−' : '') + '[[' + Math.abs(n) + '/' + d + ']]';
  }
  /** n over d in its simplest form, as a whole or a mixed number when it can be one. */
  function best(n, d) {
    var h = hcf(n, d);
    var a = n / h;
    var b = d / h;
    var w = Math.floor(a / b);
    return b === 1 ? String(a) : (w ? w : '') + '[[' + (a % b) + '/' + b + ']]';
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
            if (!t[1]) take(i);
          },
        };
      }),
      cols,
      'act',
    );
    if (s.bad !== null) ui.say(list[s.bad][1], 'bad');
  }
  /** A bar of d parts from x, w wide; fill(i) is the colour of a part or ''. */
  function bar(x, y, w, h, d, fill) {
    var p = w / d;
    var m = '';
    for (var i = 0; i < d; i += 1)
      m +=
        '<rect x="' +
        f1(x + i * p) +
        '" y="' +
        y +
        '" width="' +
        f1(p) +
        '" height="' +
        h +
        '" fill="' +
        (fill(i) || '#fff') +
        '" stroke="#8d9bb0" stroke-width="0.9"/>';
    return (
      m +
      '<rect x="' +
      f1(x) +
      '" y="' +
      y +
      '" width="' +
      f1(w) +
      '" height="' +
      h +
      '" fill="none" stroke="' +
      C.ink +
      '" stroke-width="1.6"/>'
    );
  }

  /**
   * Dots on the digits that repeat: tasks [{ q, fix: digits that come once, block: digits that repeat, ok }]. A child taps
   * the first and the last digit of the block.
   */
  function dotStep(base, d) {
    var digits = function (t) {
      var out = t.fix;
      while (out.length < 6) out += t.block;
      return out.slice(0, 6);
    };
    return Object.assign(
      {
        start: start(d, function () {
          return [];
        }),
        draw: function (ui, s) {
          var t = d[s.at];
          var v = s.v[s.at];
          var need = function (x) {
            return x.block.length === 1 ? 1 : 2;
          };
          var ok = function (k) {
            return s.v[k].length === need(d[k]);
          };
          head(ui, s, d, ok, 'Decimal');
          var all = digits(t);
          var a = t.fix.length;
          var b = a + t.block.length - 1;
          var short = (t.fix + t.block).split('').map(function (x, i) {
            return x + (v.indexOf(i) >= 0 ? DOT : '');
          });
          ui.eq('0.' + all + '…');
          if (ok(s.at)) {
            ui.eq('0.' + all + '…\n= 0.' + short.join(''));
            return Lab.finish(ui, s, d.length, ok, t.ok, 'decimal');
          }
          ui.line(
            v.length
              ? 'Now tap the last digit of the block.'
              : 'Tap the first digit that repeats for ever.',
          );
          ui.board(
            all.split('').map(function (x, i) {
              return {
                t: x,
                label: 'Place ' + (i + 1) + ', digit ' + x,
                on: v.indexOf(i) >= 0,
                cls: v.indexOf(i) >= 0 ? 'chosen' : s.bad && s.bad[0] === i ? 'bad' : '',
                tap: function () {
                  s.bad = null;
                  if (!v.length) {
                    if (i === a) v.push(i);
                    else if (i < a)
                      s.bad = [i, 'This ' + x + ' comes only once, before the block.'];
                    else s.bad = [i, 'The block begins earlier. Go back to its first digit.'];
                  } else if (i === b) v.push(i);
                  else if (i < b)
                    s.bad = [
                      i,
                      'The block is longer: after this digit comes another one that repeats.',
                    ];
                  else s.bad = [i, 'Here the block comes again. Stop at the end of the first one.'];
                },
              };
            }),
            6,
          );
          if (s.bad) ui.say(s.bad[1], 'bad');
          return undefined;
        },
      },
      base,
    );
  }

  /**
   * In order on a line: tasks [{ q, cards: [[n, d]], over: a common denominator, ends: [from, to], ok }]. A child taps the
   * smallest number, then the next one.
   */
  function rankStep(base, d) {
    return Object.assign(
      {
        start: start(d, function () {
          return [];
        }),
        draw: function (ui, s) {
          var t = d[s.at];
          var v = s.v[s.at];
          var ok = function (k) {
            return s.v[k].length === d[k].cards.length;
          };
          head(ui, s, d, ok, 'Order');
          var X = function (x) {
            return 24 + ((x - t.ends[0]) / (t.ends[1] - t.ends[0])) * 312;
          };
          var m = '<path d="M14 46H346" stroke="' + C.ink + '" stroke-width="1.8"/>';
          for (var e = t.ends[0]; e <= t.ends[1]; e += 1)
            m +=
              '<path d="M' +
              f1(X(e)) +
              ' 40V52" stroke="' +
              C.ink +
              '" stroke-width="1.8"/>' +
              word(f1(X(e)), 70, num(e), C.ink, 15);
          v.forEach(function (i, k) {
            var x = f1(X(t.cards[i][0] / t.cards[i][1]));
            m +=
              '<circle cx="' +
              x +
              '" cy="46" r="6" fill="' +
              C.blue +
              '"/>' +
              word(x, 30, k + 1, C.deep, 14);
          });
          ui.scene(
            78,
            m,
            'A number line from ' +
              t.ends[0] +
              ' to ' +
              t.ends[1] +
              ' with ' +
              v.length +
              ' numbers',
          );
          if (v.length)
            ui.eq(
              v
                .map(function (i) {
                  return frac(t.cards[i][0], t.cards[i][1]);
                })
                .join(' < '),
            );
          if (ok(s.at)) return Lab.finish(ui, s, d.length, ok, t.ok, 'order');
          ui.line(v.length ? 'Which one comes next?' : 'Which one is the smallest?');
          var over = function (c) {
            return (c[0] * t.over) / c[1];
          };
          var left = t.cards
            .map(function (c, i) {
              return i;
            })
            .filter(function (i) {
              return v.indexOf(i) < 0;
            });
          var low = left.reduce(function (a, i) {
            return over(t.cards[i]) < over(t.cards[a]) ? i : a;
          });
          choose(
            ui,
            s,
            left.map(function (i) {
              var c = t.cards[i];
              return [
                frac(c[0], c[1]),
                i === low
                  ? ''
                  : frac(c[0], c[1]) +
                    ' = ' +
                    frac(over(c), t.over) +
                    '. There is a smaller one: compare the others over ' +
                    t.over +
                    ' too.',
              ];
            }),
            left.length === 3 ? 3 : 2,
            function (k) {
              v.push(left[k]);
            },
          );
          return undefined;
        },
      },
      base,
    );
  }

  /**
   * Take a mixed number away: tasks [{ q, a: [whole, n, d], b: [whole, n, d], ok }], the same denominator. A child takes
   * the parts and the wholes away, and opens a whole when there are not enough parts.
   */
  function openStep(base, d) {
    return Object.assign(
      {
        start: start(d, function (t) {
          return { w: t.a[0], n: t.a[1], wholes: false, parts: false };
        }),
        draw: function (ui, s) {
          var t = d[s.at];
          var v = s.v[s.at];
          var ok = function (k) {
            return s.v[k].wholes && s.v[k].parts;
          };
          head(ui, s, d, ok, 'Sum');
          var D = t.a[2];
          var sum = t.a[0] + (t.a[1] ? frac(t.a[1], D) : '') + ' − ' + t.b[0] + frac(t.b[1], D);
          ui.eq(sum);
          var bars = v.w + Math.ceil(v.n / D);
          var w = Math.min(96, 332 / Math.max(bars, 3) - 8);
          var m = '';
          for (var i = 0; i < v.w; i += 1)
            m +=
              '<rect x="' +
              f1(14 + i * (w + 8)) +
              '" y="12" width="' +
              f1(w) +
              '" height="38" fill="' +
              FILL.gold +
              '" stroke="' +
              C.ink +
              '" stroke-width="1.6"/>' +
              word(f1(14 + i * (w + 8) + w / 2), 37, 1, C.ink, 16);
          var part = function (from) {
            return function (k) {
              return from + k < v.n ? FILL.blue : '';
            };
          };
          for (var j = 0; j * D < v.n; j += 1)
            m += bar(14 + (v.w + j) * (w + 8), 12, w, 38, D, part(j * D));
          ui.scene(60, m, v.w + ' wholes and ' + v.n + ' parts of ' + D);
          ui.metrics([
            ['You have', v.w + (v.n ? frac(v.n, D) : ''), 'now', ok(s.at) ? 'ok' : 'blue'],
            [
              'Still to take away',
              (v.wholes ? '' : t.b[0]) + (v.parts ? (v.wholes ? '0' : '') : frac(t.b[1], D)),
              '',
              'gold',
            ],
          ]);
          if (ok(s.at)) {
            ui.eq(sum + '\n= ' + best(v.w * D + v.n, D));
            return Lab.finish(ui, s, d.length, ok, t.ok, 'sum');
          }
          var act = function (name, cannot, fn) {
            ui.act(name, 'wide', function () {
              s.bad = cannot || null;
              if (!cannot) fn();
            });
          };
          if (!v.parts) {
            act(
              'Take away the parts: ' + t.b[1],
              v.n < t.b[1]
                ? 'You have only ' +
                    v.n +
                    (v.n === 1 ? ' part' : ' parts') +
                    '. Open a whole first.'
                : '',
              function () {
                v.n -= t.b[1];
                v.parts = true;
              },
            );
            act(
              'Open one whole',
              v.n >= t.b[1] ? 'You have enough parts already.' : '',
              function () {
                v.w -= 1;
                v.n += D;
              },
            );
          }
          if (!v.wholes)
            act(
              'Take away the wholes: ' + t.b[0],
              v.w - t.b[0] < 1 && !v.parts && v.n < t.b[1]
                ? 'Wait: you still need a whole to open.'
                : '',
              function () {
                v.w -= t.b[0];
                v.wholes = true;
              },
            );
          if (s.bad) ui.say(s.bad, 'bad');
          return undefined;
        },
      },
      base,
    );
  }

  /**
   * An area in two parts: tasks [{ q, k, w, n, d, tiles: [for the whole part, for the fraction, for the sum], ok }] for
   * k × w n/d. A child finds each part, then the sum.
   */
  function areaStep(base, d) {
    return Object.assign(
      {
        start: start(d, function () {
          return 0;
        }),
        draw: function (ui, s) {
          var t = d[s.at];
          var v = s.v[s.at];
          var ok = function (k) {
            return s.v[k] === 3;
          };
          head(ui, s, d, ok, 'Sum');
          var right = function (k) {
            return t.tiles[k].filter(function (x) {
              return !x[1];
            })[0][0];
          };
          var cut =
            50 +
            (Math.max(0.5, t.w / (t.w + t.n / t.d)) > 0.74 ? 0.74 : t.w / (t.w + t.n / t.d)) * 280;
          var h = 74;
          var m =
            '<rect x="50" y="26" width="' +
            f1(cut - 50) +
            '" height="' +
            h +
            '" fill="' +
            (v === 0 ? FILL.gold : FILL.blue) +
            '" stroke="' +
            C.ink +
            '" stroke-width="1.6"/>' +
            '<rect x="' +
            f1(cut) +
            '" y="26" width="' +
            f1(330 - cut) +
            '" height="' +
            h +
            '" fill="' +
            (v === 1 ? FILL.gold : v ? FILL.blue : '#fff') +
            '" stroke="' +
            C.ink +
            '" stroke-width="1.6"/>' +
            word(f1((50 + cut) / 2), 18, t.w, C.ink, 16) +
            word(f1((cut + 330) / 2), 18, t.n + '/' + t.d, C.ink, 16) +
            word(32, 69, t.k, C.ink, 16);
          if (v > 0) m += word(f1((50 + cut) / 2), 69, right(0), C.ink, 18);
          if (v > 1)
            m += word(
              f1((cut + 330) / 2),
              69,
              String(right(1)).replace(/\[\[(\d+\/\d+)\]\]/, ' $1'),
              C.ink,
              16,
            );
          ui.scene(
            110,
            m,
            t.k + ' times ' + t.w + ' and ' + t.n + ' over ' + t.d + ' as an area in two parts',
          );
          ui.eq(t.k + ' × ' + t.w + frac(t.n, t.d) + (v > 2 ? ' = ' + right(2) : ''));
          if (ok(s.at)) return Lab.finish(ui, s, d.length, ok, t.ok, 'sum');
          ui.line(
            [
              t.k + ' × ' + t.w + ' = ?',
              t.k + ' × ' + frac(t.n, t.d) + ' = ?',
              right(0) + ' + ' + right(1) + ' = ?',
            ][v],
          );
          choose(ui, s, t.tiles[v], 3, function () {
            s.v[s.at] += 1;
          });
          return undefined;
        },
      },
      base,
    );
  }

  /**
   * How many fit? tasks [{ q, whole, n, d, tiles, ok }]. A child fills n parts again and again; when less than n parts are
   * left, the tiles ask what the rest is.
   */
  function fitStep(base, d) {
    return Object.assign(
      {
        start: start(d, function () {
          return { k: 0, done: false };
        }),
        draw: function (ui, s) {
          var t = d[s.at];
          var v = s.v[s.at];
          var ok = function (k) {
            return s.v[k].done;
          };
          head(ui, s, d, ok, 'Sum');
          var all = t.whole * t.d;
          var used = v.k * t.n;
          var per = Math.min(t.whole, 3);
          var w = 320 / per - 10;
          var m = '';
          var colour = function (from) {
            return function (i) {
              var g = Math.floor((from + i) / t.n);
              return from + i < used ? (g % 2 ? FILL.gold : FILL.blue) : '';
            };
          };
          for (var b = 0; b < t.whole; b += 1)
            m += bar(
              20 + (b % per) * (w + 10),
              8 + Math.floor(b / per) * 40,
              w,
              30,
              t.d,
              colour(b * t.d),
            );
          ui.scene(
            Math.ceil(t.whole / per) * 40 + 8,
            m,
            t.whole + ' wholes, each cut into ' + t.d + ' parts, ' + used + ' parts are filled',
          );
          ui.eq(t.whole + ' ÷ ' + frac(t.n, t.d) + (v.done ? ' = ' + best(all, t.n) : ''));
          ui.metrics([
            ['Parts', all + ' parts', t.whole + ' × ' + t.d, 'gold'],
            ['Filled in', v.k + ' times', t.n + ' parts each time', v.done ? 'ok' : 'blue'],
          ]);
          if (v.done) return Lab.finish(ui, s, d.length, ok, t.ok, 'sum');
          var rest = all - used;
          if (rest >= t.n) {
            ui.act('Fill in ' + t.n + ' parts', 'wide', function () {
              v.k += 1;
              if (used + t.n === all) v.done = true;
            });
            return undefined;
          }
          ui.line(
            (rest === 1 ? '1 part is' : rest + ' parts are') +
              ' left, and you need ' +
              t.n +
              '. What is the answer?',
          );
          choose(ui, s, t.tiles, 2, function () {
            v.done = true;
          });
          return undefined;
        },
      },
      base,
    );
  }

  /**
   * Cut two bars alike: tasks [{ q, a: [n, d], b: [n, d], sign: '+' or '−', ok }]. A child changes the number of parts
   * until both fractions are a whole number of parts.
   */
  function cutStep(base, d) {
    return Object.assign(
      {
        start: start(d, function () {
          return 2;
        }),
        draw: function (ui, s) {
          var t = d[s.at];
          var k = s.v[s.at];
          var ok = function (i) {
            return s.v[i] % d[i].a[1] === 0 && s.v[i] % d[i].b[1] === 0;
          };
          head(ui, s, d, ok, 'Sum');
          var row = function (f, y, colour) {
            var end = 60 + (f[0] / f[1]) * 280;
            return (
              word(32, y + 21, f[0] + '/' + f[1], C.ink, 16) +
              '<rect x="60" y="' +
              y +
              '" width="' +
              f1(end - 60) +
              '" height="30" fill="' +
              colour +
              '"/>' +
              bar(60, y, 280, 30, k, function () {
                return 'none';
              }) +
              '<path d="M' +
              f1(end) +
              ' ' +
              (y - 4) +
              'V' +
              (y + 34) +
              '" stroke="' +
              C.deep +
              '" stroke-width="2.4"/>'
            );
          };
          ui.scene(
            90,
            row(t.a, 8, FILL.blue) + row(t.b, 50, FILL.gold),
            'Two bars cut into ' + k + ' equal parts',
          );
          var say = function (f) {
            var p = (f[0] * k) / f[1];
            return Math.abs(p - Math.round(p)) < 1e-9
              ? [frac(f[0], f[1]), frac(Math.round(p), k), 'it fits', 'ok']
              : [frac(f[0], f[1]), 'between', 'no cut at the end', 'gold'];
          };
          ui.metrics([say(t.a), say(t.b)]);
          if (ok(s.at)) {
            var x = (t.a[0] * k) / t.a[1];
            var y = (t.b[0] * k) / t.b[1];
            var z = t.sign === '+' ? x + y : x - y;
            var end = best(z, k);
            ui.eq(
              frac(x, k) +
                ' ' +
                t.sign +
                ' ' +
                frac(y, k) +
                ' = ' +
                frac(z, k) +
                (end === frac(z, k) ? '' : ' = ' + end),
            );
            return Lab.finish(ui, s, d.length, ok, t.ok, 'sum');
          }
          ui.mover(
            [
              [
                '−',
                'One part fewer',
                function () {
                  s.v[s.at] -= 1;
                },
                k <= 2,
              ],
              [
                '+',
                'One part more',
                function () {
                  s.v[s.at] += 1;
                },
                k >= 24,
              ],
            ],
            k + ' equal parts',
          );
          return undefined;
        },
      },
      base,
    );
  }

  /**
   * Pairs that make a whole: tasks [{ q, op: '+' or '×', cards: [[sign, n, d]], ok }]. A child taps two cards that give a
   * whole number together. A card that is left alone at the end stays.
   */
  function wholeStep(base, d) {
    var join = function (t, a, b) {
      if (t.op === '×') return [a[1] * b[1], a[2] * b[2]];
      return [
        (a[0] === '−' ? -1 : 1) * a[1] * b[2] + (b[0] === '−' ? -1 : 1) * b[1] * a[2],
        a[2] * b[2],
      ];
    };
    var pairsOf = function (t) {
      return Math.floor(t.cards.length / 2);
    };
    return Object.assign(
      {
        start: start(d, function () {
          return { got: [], sel: null };
        }),
        draw: function (ui, s) {
          var t = d[s.at];
          var v = s.v[s.at];
          var ok = function (k) {
            return s.v[k].got.length === pairsOf(d[k]);
          };
          head(ui, s, d, ok, 'Sum');
          var show = function (c, first) {
            var f = c[2] === 1 ? String(c[1]) : '[[' + c[1] + '/' + c[2] + ']]';
            return t.op === '×'
              ? (first ? '' : '× ') + f
              : (first && c[0] === '+' ? '' : c[0] + (first ? '' : ' ')) + f;
          };
          var lines = [
            t.cards
              .map(function (c, i) {
                return show(c, i === 0);
              })
              .join(' '),
          ];
          var used = [].concat.apply([], v.got);
          v.got.forEach(function (p) {
            var r = join(t, t.cards[p[0]], t.cards[p[1]]);
            lines.push(
              show(t.cards[p[0]], true) +
                ' ' +
                show(t.cards[p[1]], false) +
                ' = ' +
                num(r[0] / r[1]),
            );
          });
          ui.eq(lines.join('\n'));
          if (ok(s.at)) return Lab.finish(ui, s, d.length, ok, t.ok, 'sum');
          ui.line('Tap two that make a whole number together.');
          ui.board(
            t.cards.map(function (c, i) {
              var gone = used.indexOf(i) >= 0;
              return {
                t: show(c, i === 0),
                label:
                  'Number ' +
                  (i + 1) +
                  ': ' +
                  (c[0] === '−' ? 'minus ' : '') +
                  c[1] +
                  (c[2] === 1 ? '' : ' over ' + c[2]),
                on: v.sel === i,
                cls: gone
                  ? 'word ok'
                  : v.sel === i
                    ? 'chosen'
                    : s.bad && s.bad[0] === i
                      ? 'bad'
                      : '',
                tap: function () {
                  s.bad = null;
                  if (gone) return;
                  if (v.sel === null || v.sel === i) {
                    v.sel = v.sel === i ? null : i;
                    return;
                  }
                  var p = [Math.min(i, v.sel), Math.max(i, v.sel)];
                  var r = join(t, t.cards[p[0]], t.cards[p[1]]);
                  if (t.cards[p[0]][2] === 1 && t.cards[p[1]][2] === 1)
                    s.bad = [i, 'Both are whole numbers already. Put each one with a fraction.'];
                  else if (r[0] % r[1])
                    s.bad = [
                      i,
                      'Together they do not make a whole number. Look at the denominators.',
                    ];
                  else v.got.push(p);
                  v.sel = null;
                },
              };
            }),
            Math.min(t.cards.length, 5),
          );
          if (s.bad) ui.say(s.bad[1], 'bad');
          return undefined;
        },
      },
      base,
    );
  }
  return {
    pictures: {},
    dotStep: dotStep,
    rankStep: rankStep,
    openStep: openStep,
    areaStep: areaStep,
    fitStep: fitStep,
    cutStep: cutStep,
    wholeStep: wholeStep,
  };
})();
