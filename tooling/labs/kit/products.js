/* The products part of the plain lab kit (docs/adr/0156): factors in groups, two brackets in a grid, algebraic
   fractions and formulae turned round. Written on top of the algebra part. Marker "lab-kit: with algebra products". */
var Products = (function () {
  'use strict';
  var C = Lab.C;
  var word = Lab.word;
  var num = Lab.num;
  var FILL = { blue: '#cfe2f3', gold: '#f0dfba', green: '#cfe8d8', none: '#ffffff' };

  function f1(n) {
    return Math.round(n * 10) / 10;
  }
  function box(x, y, w, h, fill, line, dash) {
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
      '" stroke-width="1.3"' +
      (dash ? ' stroke-dasharray="4 3"' : '') +
      '/>'
    );
  }
  function arrow(x1, x2, y, colour) {
    var k = x2 > x1 ? -6 : 6;
    return (
      '<path d="M' +
      f1(x1) +
      ' ' +
      y +
      'H' +
      f1(x2) +
      'm' +
      k +
      ' -4l' +
      -k +
      ' 4l' +
      k +
      ' 4" fill="none" stroke="' +
      colour +
      '" stroke-width="1.6"/>'
    );
  }
  function start(d) {
    return function () {
      return {
        at: 0,
        v: d.map(function () {
          return 0;
        }),
        bad: null,
      };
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
  function choose(ui, s, list, take) {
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
      list.length,
      'act',
    );
    if (s.bad !== null) ui.say(list[s.bad][1], 'bad');
  }
  function next(s) {
    return function () {
      s.v[s.at] += 1;
    };
  }

  /**
   * Factors in groups: tasks [{ q, letter, rows: [[number in front, how many letters]], tiles, ok }]. A child counts
   * them and taps the one power that they make.
   */
  function factorStep(base, d) {
    return Object.assign(
      {
        start: start(d),
        draw: function (ui, s) {
          var t = d[s.at];
          var ok = function (k) {
            return s.v[k] > 0;
          };
          head(ui, s, d, ok, 'Product');
          var m = '';
          t.rows.forEach(function (r, i) {
            var n = r[1] + (r[0] > 1 ? 1 : 0);
            var x = 180 - (n * 34) / 2;
            var y = 6 + i * 40;
            for (var k = 0; k < n; k += 1) {
              var front = r[0] > 1 && k === 0;
              m +=
                box(x + k * 34 + 2, y, 30, 32, front ? FILL.gold : FILL.blue) +
                word(x + k * 34 + 17, y + 22, front ? num(r[0]) : t.letter, C.ink, 17);
            }
            if (i) m += word(x - 14, y + 22, '×', C.mute, 18);
          });
          var all = t.rows
            .map(function (r) {
              return (r[0] > 1 ? r[0] + ' and ' : '') + r[1] + ' times ' + t.letter;
            })
            .join(', then ');
          ui.scene(t.rows.length * 40 + 2, m, 'Factors: ' + all);
          if (ok(s.at)) return Lab.finish(ui, s, d.length, ok, t.ok, 'product');
          choose(ui, s, t.tiles, next(s));
          return undefined;
        },
      },
      base,
    );
  }

  /** n × letter + b as text, for the grid and the lines. */
  function term(n, letter, plain) {
    var x = letter ? (plain ? letter : '*' + letter + '*') : '';
    return (n < 0 ? '−' : '') + (letter && Math.abs(n) === 1 ? '' : num(Math.abs(n))) + x;
  }
  function joined(list) {
    return list
      .map(function (t, i) {
        return i && t.charAt(0) !== '−' ? '+ ' + t : i ? '− ' + t.slice(1) : t;
      })
      .join(' ');
  }
  /** Two brackets (x + a)(x + b) in a grid: tasks [{ q, letter, a, b, ok }]: the four products, then the like terms. */
  function gridStep(base, d) {
    return Object.assign(
      {
        start: start(d),
        draw: function (ui, s) {
          var t = d[s.at];
          var n = s.v[s.at];
          var ok = function (k) {
            return s.v[k] === 5;
          };
          head(ui, s, d, ok, 'Product');
          var x = t.letter;
          var sq = '*' + x + '*^{2}';
          var cells = [sq, term(t.a, x), term(t.b, x), num(t.a * t.b)];
          var flat = [x + '²', term(t.a, x, true), term(t.b, x, true), num(t.a * t.b)];
          var sum = t.a + t.b;
          var last = joined([sq].concat(sum ? [term(sum, x)] : [], [num(t.a * t.b)]));
          var sign = function (v) {
            return (v < 0 ? '−' : '+') + num(Math.abs(v));
          };
          var m = word(140, 20, x, C.ink, 18) + word(250, 20, sign(t.a), C.ink, 18);
          m += word(62, 56, x, C.ink, 18) + word(62, 104, sign(t.b), C.ink, 18);
          for (var i = 0; i < 4; i += 1) {
            var px = 85 + (i % 2) * 110;
            var py = 28 + (i > 1 ? 48 : 0);
            m += box(
              px,
              py,
              110,
              48,
              i < n ? [FILL.blue, FILL.gold, FILL.gold, FILL.green][i] : FILL.none,
              i === n ? C.blue : C.ink,
            );
            m += word(
              px + 55,
              py + 31,
              i < n ? flat[i] : i === n ? '?' : '',
              i < n ? C.ink : C.blue,
              18,
            );
          }
          if (n > 3)
            ui.eq(
              '(*' +
                x +
                '* ' +
                joined(['', num(t.a)]).trim() +
                ')(*' +
                x +
                '* ' +
                joined(['', num(t.b)]).trim() +
                ')\n= ' +
                (ok(s.at) ? last : joined(cells)),
            );
          ui.scene(128, m, 'Grid of the two brackets, ' + Math.min(n, 4) + ' of 4 products done');
          if (ok(s.at)) return Lab.finish(ui, s, d.length, ok, t.ok, 'product');
          var list;
          if (n === 0)
            list = [
              [
                '2*' + x + '*',
                '*' +
                  x +
                  '* × *' +
                  x +
                  '* is *' +
                  x +
                  '*^{2}. 2*' +
                  x +
                  '* is *' +
                  x +
                  '* + *' +
                  x +
                  '*.',
              ],
              [sq, ''],
            ];
          else if (n < 3) {
            var v = n === 1 ? t.a : t.b;
            list = [
              [term(v, x), ''],
              [term(-v, x), 'Look at the sign of the ' + num(Math.abs(v)) + '.'],
            ];
            if (n === 2) list.reverse();
          } else if (n === 3) {
            var p = t.a * t.b;
            list = [
              [
                num(-p),
                t.a * t.b < 0
                  ? 'Positive × negative is negative.'
                  : t.a < 0
                    ? 'Negative × negative is positive.'
                    : 'Positive × positive is positive.',
              ],
              [num(p), ''],
              [num(sum), 'The last cell is a product. Do not add.'],
            ];
          } else {
            var other = Math.abs(t.a - t.b) === Math.abs(sum) ? -sum : t.a - t.b;
            list = [
              [last, ''],
              [
                joined([sq, term(sum ? other : 2 * t.a, x), num(t.a * t.b)]),
                'Add the two middle terms again: ' + joined([term(t.a, x), term(t.b, x)]) + '.',
              ],
            ];
            if (s.at % 2) list.reverse();
          }
          if (n === 4) ui.line('The two middle terms are alike. Add them.');
          choose(ui, s, list, next(s));
          return undefined;
        },
      },
      base,
    );
  }

  /**
   * Two algebraic fractions as bars: tasks [{ q, letter, a: [top, below], b: [top, below], minus, ok }]. A child cuts
   * both bars into the same number of parts.
   */
  function barStep(base, d) {
    function fits(t, n) {
      return n % t.a[1] === 0 && n % t.b[1] === 0;
    }
    function least(t) {
      var n = 1;
      while (!fits(t, n)) n += 1;
      return n;
    }
    function over(top, below, letter) {
      return '[[' + (top === 1 ? '' : top) + '*' + letter + '*/' + below + ']]';
    }
    return Object.assign(
      {
        start: function () {
          return {
            at: 0,
            v: d.map(function () {
              return 2;
            }),
            bad: null,
          };
        },
        draw: function (ui, s) {
          var t = d[s.at];
          var n = s.v[s.at];
          var ok = function (k) {
            return s.v[k] === least(d[k]);
          };
          head(ui, s, d, ok, 'Sum');
          var sign = t.minus ? ' − ' : ' + ';
          var tops = [t.a, t.b].map(function (f) {
            return (f[0] * n) / f[1];
          });
          var sum = t.minus ? tops[0] - tops[1] : tops[0] + tops[1];
          var m = '';
          [t.a, t.b].forEach(function (f, i) {
            var y = 8 + i * 48;
            var whole = n % f[1] === 0;
            var w = 270 / n;
            m += box(70, y, 270, 34, FILL.none);
            m +=
              '<rect x="70" y="' +
              y +
              '" width="' +
              f1((270 * f[0]) / f[1]) +
              '" height="34" fill="' +
              (i ? FILL.gold : FILL.blue) +
              '"/>';
            for (var k = 1; k < n; k += 1)
              m +=
                '<path d="M' +
                f1(70 + k * w) +
                ' ' +
                y +
                'v34" stroke="' +
                (whole ? C.ink : C.red) +
                '" stroke-width="1"' +
                (whole ? '' : ' stroke-dasharray="3 3"') +
                '/>';
            m +=
              '<rect x="70" y="' +
              y +
              '" width="270" height="34" rx="4" fill="none" stroke="' +
              C.ink +
              '" stroke-width="1.4"/>';
            m += word(36, y + 23, (f[0] === 1 ? '' : f[0]) + t.letter + '/' + f[1], C.ink, 17);
          });
          var done = ok(s.at);
          ui.eq(
            over(t.a[0], t.a[1], t.letter) +
              sign +
              over(t.b[0], t.b[1], t.letter) +
              (done
                ? ' = ' +
                  over(tops[0], n, t.letter) +
                  sign +
                  over(tops[1], n, t.letter) +
                  ' = ' +
                  over(sum, n, t.letter)
                : ''),
          );
          ui.scene(98, m, 'Two bars, each one ' + t.letter + ', cut into ' + n + ' parts');
          if (done) return Lab.finish(ui, s, d.length, ok, t.ok, 'sum');
          var wrong = [t.a[1], t.b[1]].filter(function (b) {
            return n % b;
          });
          ui.mover(
            [
              [
                '−',
                'One part less',
                function () {
                  s.v[s.at] -= 1;
                },
                n === 2,
              ],
              [
                '+',
                'One part more',
                function () {
                  s.v[s.at] += 1;
                },
                n === 24,
              ],
            ],
            n + ' parts',
          );
          ui.say(
            wrong.length
              ? n +
                  ' parts do not fit ' +
                  (wrong.length > 1 ? 'both bars' : 'the bar with ' + wrong[0] + ' below') +
                  '.'
              : 'This fits both, but a smaller number does too.',
            '',
          );
          return undefined;
        },
      },
      base,
    );
  }

  /**
   * A formula turned round: tasks [{ q, from: letter, to: letter, ops: ['× 3', '+ 2'], undo: [tiles for the last op,
   * tiles for the one before ...], back: [what undoes each op], see: [the formula, and after each step back], ok }].
   */
  function undoStep(base, d) {
    return Object.assign(
      {
        start: start(d),
        draw: function (ui, s) {
          var t = d[s.at];
          var n = s.v[s.at];
          var many = t.ops.length;
          var ok = function (k) {
            return s.v[k] === d[k].ops.length;
          };
          head(ui, s, d, ok, 'Formula');
          ui.eq(t.see[n]);
          var gap = 288 / many;
          var m = word(20, 38, t.from, C.ink, 19) + word(340, 38, t.to, C.ink, 19);
          m +=
            word(20, 96, t.from, ok(s.at) ? C.green : C.mute, 19) + word(340, 96, t.to, C.ink, 19);
          t.ops.forEach(function (o, i) {
            var x = 36 + i * gap;
            var mid = x + gap / 2;
            var done = many - 1 - i < n;
            var on = many - 1 - i === n;
            var line = done ? C.ink : '#b6c0ce';
            // One arrow between two boxes: each box draws the one before it.
            var from = i ? x - gap / 2 + 32 : x;
            m += arrow(from, mid - 34, 32, C.ink) + box(mid - 32, 12, 64, 40, FILL.blue);
            m += word(mid, 38, o, C.ink, 17);
            m += box(
              mid - 32,
              70,
              64,
              40,
              done ? FILL.gold : FILL.none,
              on ? C.blue : C.mute,
              !done,
            );
            m += word(mid, 96, done ? t.back[i] : on ? '?' : '', done ? C.ink : C.blue, 17);
            m += arrow(mid - 32, from + 2, 90, line);
            if (i === many - 1)
              m += arrow(mid + 32, 326, 32, C.ink) + arrow(326, mid + 34, 90, C.ink);
          });
          ui.scene(
            118,
            m,
            'From ' + t.from + ' to ' + t.to + ', and ' + n + ' of ' + many + ' steps back',
          );
          if (ok(s.at)) return Lab.finish(ui, s, d.length, ok, t.ok, 'formula');
          choose(ui, s, t.undo[n], next(s));
          return undefined;
        },
      },
      base,
    );
  }
  return {
    pictures: Algebra.pictures,
    factorStep: factorStep,
    gridStep: gridStep,
    barStep: barStep,
    undoStep: undoStep,
  };
})();
