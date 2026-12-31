/* The decimal part of the plain lab kit (docs/adr/0156): decimals in columns and on a line, a point
   that moves, a division as pieces of a bar. Marker "lab-kit: with decimals"; its pictures hold those
   of the algebra part when that one comes first. */
var Decimals = (function () {
  'use strict';
  var C = Lab.C;
  var word = Lab.word;
  var num = Lab.num;
  var FILL = { blue: '#cfe2f3', gold: '#f0dfba', green: '#c9eadd' };

  function f1(n) {
    return Math.round(n * 10) / 10;
  }
  function tidy(n) {
    return Number(n.toPrecision(12));
  }
  function places(n) {
    return (String(n).split('.')[1] || '').length;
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
  function rect(x, y, w, h, fill, line) {
    return (
      '<rect x="' +
      f1(x) +
      '" y="' +
      y +
      '" width="' +
      f1(w) +
      '" height="' +
      h +
      '" rx="3" fill="' +
      fill +
      '" stroke="' +
      (line || C.ink) +
      '" stroke-width="1.4"/>'
    );
  }

  /** A number line: { from, to, by, small: ticks without a number, marks: [[value, words]] }. */
  function scale(o) {
    var X = function (v) {
      return f1(30 + ((v - o.from) / (o.to - o.from)) * 300);
    };
    var m = '<path d="M14 62H346" stroke="' + C.ink + '" stroke-width="1.6"/>';
    var tick = function (v, h) {
      return (
        '<path d="M' +
        X(v) +
        ' ' +
        (62 - h) +
        'v' +
        2 * h +
        '" stroke="' +
        C.ink +
        '" stroke-width="1.4"/>'
      );
    };
    var v;
    for (v = o.from; v <= o.to + 1e-9; v = tidy(v + o.small)) m += tick(v, 4);
    for (v = o.from; v <= o.to + 1e-9; v = tidy(v + o.by))
      m += tick(v, 8) + word(X(v), 88, num(v), C.ink, 14);
    // Marks that stand close to each other take turns: high and low.
    (o.marks || []).forEach(function (p) {
      var up = p[2] ? 18 : 38;
      m +=
        '<path d="M' +
        X(p[0]) +
        ' ' +
        (up + 4) +
        'V56" stroke="' +
        C.blue +
        '" stroke-width="1.4"/><circle cx="' +
        X(p[0]) +
        '" cy="62" r="5" fill="' +
        C.blue +
        '"/>' +
        word(X(p[0]), up, p[1], C.blue, 14);
    });
    return { m: m, h: 98 };
  }
  var pictures = Object.assign({}, typeof Algebra === 'undefined' ? {} : Algebra.pictures, {
    table: Lab.table,
    scale: function (ui, a) {
      var c = scale(a[0]);
      ui.scene(c.h, c.m, 'Number line');
    },
  });

  /** Tap the smallest that is left: tasks [{ q, list, line: { from, to, by, small }, ok }]; line for negatives. */
  function orderStep(base, d) {
    return Object.assign(
      {
        start: start(d, function () {
          return [];
        }),
        draw: function (ui, s) {
          var t = d[s.at];
          var on = s.v[s.at];
          var ok = function (k) {
            return s.v[k].length === d[k].list.length;
          };
          head(ui, s, d, ok, 'List');
          ui.eq(
            on.length
              ? on
                  .map(function (i) {
                    return num(t.list[i]);
                  })
                  .join(' < ')
                  // Four numbers are too long for one line: the third starts the next one.
                  .replace(/^(\S+ < \S+) (< \S+ <)/, '$1\n$2')
              : 'Smallest first',
          );
          var least = Math.min.apply(
            null,
            t.list.filter(function (_, i) {
              return on.indexOf(i) < 0;
            }),
          );
          if (t.line) {
            var c = scale(
              Object.assign({}, t.line, {
                marks: on.map(function (i, k) {
                  return [t.list[i], num(t.list[i]), k % 2];
                }),
              }),
            );
            ui.scene(c.h, c.m, 'Number line with ' + on.length + ' numbers');
          } else {
            // The points stand under each other; a place that is empty is filled with a grey 0.
            var deep = Math.max.apply(null, t.list.map(places));
            var m = '';
            var names = ['ones', 'tenths', 'hundredths', 'thousandths'];
            for (var p = 0; p <= deep; p += 1) {
              var cx = 90 + p * 76 - (p ? 14 : 0) - (deep === 2 ? 0 : 24);
              if (p) m += word(cx, 14, names[p], C.mute, 12);
              else m += word(cx, 14, names[0], C.mute, 12);
              t.list.forEach(function (n, i) {
                var parts = String(n).split('.');
                var digit = p ? (parts[1] || '')[p - 1] : parts[0];
                var y = 40 + i * 28;
                var done = on.indexOf(i) >= 0;
                m += word(
                  cx,
                  y,
                  digit === undefined ? '0' : digit,
                  digit === undefined ? '#b6c0ce' : done ? C.green : C.ink,
                  20,
                );
                if (!p) m += word(cx + 26, y, '.', done ? C.green : C.ink, 20);
              });
            }
            ui.scene(34 + t.list.length * 28, m, 'The numbers in columns');
          }
          if (ok(s.at)) return Lab.finish(ui, s, d.length, ok, t.ok, 'list');
          ui.board(
            t.list.map(function (n, i) {
              return {
                t: num(n),
                on: on.indexOf(i) >= 0,
                cls: s.bad === i ? 'bad' : '',
                tap: function () {
                  if (on.indexOf(i) >= 0) return;
                  if (n === least) {
                    on.push(i);
                    s.bad = null;
                  } else s.bad = i;
                },
              };
            }),
            t.list.length > 4 ? 3 : 4,
          );
          if (s.bad !== null)
            ui.say(
              t.line
                ? 'One of the others is further to the left, so it is smaller.'
                : 'One of the others is smaller. Compare the tenths first, then the hundredths.',
              'bad',
            );
          return undefined;
        },
      },
      base,
    );
  }

  /** Move the point: tasks [{ q, a, b, near: words of the estimate, ok }]: a × b from its whole digits. */
  function pointStep(base, d) {
    var whole = function (t) {
      return tidy(t.a * Math.pow(10, places(t.a))) * tidy(t.b * Math.pow(10, places(t.b)));
    };
    return Object.assign(
      {
        start: start(d, function () {
          return 0;
        }),
        draw: function (ui, s) {
          var t = d[s.at];
          var k = s.v[s.at];
          var ok = function (i) {
            return s.v[i] === places(d[i].a) + places(d[i].b);
          };
          head(ui, s, d, ok, 'Product');
          var digits = String(whole(t)).padStart(k + 1, '0');
          var cut = digits.length - k;
          ui.eq(
            num(t.a) +
              ' × ' +
              num(t.b) +
              (ok(s.at) ? ' = ' : ' → ') +
              digits.slice(0, cut) +
              (k ? '.' + digits.slice(cut) : ''),
          );
          var w = 34;
          var x0 = 180 - (digits.length * w) / 2;
          var m = '';
          digits.split('').forEach(function (c, i) {
            m +=
              rect(x0 + i * w, 10, w - 4, 42, i < cut ? FILL.blue : FILL.gold) +
              word(x0 + i * w + w / 2 - 2, 39, c, C.ink, 22);
          });
          m += '<circle cx="' + f1(x0 + cut * w - 2) + '" cy="56" r="5" fill="' + C.red + '"/>';
          ui.scene(68, m, 'The digits with the point after ' + cut + ' of them');
          ui.metrics([
            [
              'Decimal places',
              places(t.a) + ' + ' + places(t.b) + ' = ' + (places(t.a) + places(t.b)),
              'in the question',
              'blue',
            ],
            ['Decimal places', String(k), 'in your answer', ok(s.at) ? 'ok' : 'gold'],
          ]);
          if (ok(s.at)) return Lab.finish(ui, s, d.length, ok, t.ok, 'product');
          var go = function (n) {
            return function () {
              s.v[s.at] += n;
            };
          };
          ui.mover(
            [
              ['←', 'Point to the left', go(1), k >= 7],
              ['→', 'Point to the right', go(-1), k === 0],
            ],
            'Move the point',
          );
          return undefined;
        },
      },
      base,
    );
  }

  /** Pieces of a bar: tasks [{ q, a, b, ok }]: a ÷ b, both times 10 until b is whole. */
  function piecesStep(base, d) {
    var need = function (t) {
      return places(t.b);
    };
    return Object.assign(
      {
        start: start(d, function () {
          return 0;
        }),
        draw: function (ui, s) {
          var t = d[s.at];
          var k = s.v[s.at];
          var ok = function (i) {
            return s.v[i] === need(d[i]);
          };
          head(ui, s, d, ok, 'Division');
          var a = tidy(t.a * Math.pow(10, k));
          var b = tidy(t.b * Math.pow(10, k));
          var n = Math.round(t.a / t.b);
          ui.eq(num(a) + ' ÷ ' + num(b) + (ok(s.at) ? ' = ' + n : ''));
          var w = 320 / n;
          var m = word(180, 16, num(a), C.blue, 16);
          m +=
            '<path d="M20 24H340M20 19v10M340 19v10" stroke="' + C.blue + '" stroke-width="1.5"/>';
          for (var i = 0; i < n; i += 1)
            m +=
              rect(20 + i * w, 34, w, 44, i % 2 ? '#e6eef7' : FILL.blue) +
              word(20 + (i + 0.5) * w, 61, num(b), C.ink, n > 9 ? 12 : 15);
          ui.scene(88, m, 'A bar of ' + num(a) + ' in ' + n + ' pieces of ' + num(b));
          if (ok(s.at)) return Lab.finish(ui, s, d.length, ok, t.ok, 'division');
          ui.board(
            [
              ['Both × 10', 'Both times 10'],
              ['Only ' + num(b) + ' × 10', 'Only the second times 10'],
            ].map(function (x, j) {
              return {
                t: x[0],
                label: x[1],
                cls: 'word' + (s.bad === j ? ' bad' : ''),
                tap: function () {
                  if (j) s.bad = j;
                  else {
                    s.v[s.at] += 1;
                    s.bad = null;
                  }
                },
              };
            }),
            2,
            'act',
          );
          if (s.bad !== null)
            ui.say('Then the pieces get longer but the bar does not. Fewer pieces fit in.', 'bad');
          return undefined;
        },
      },
      base,
    );
  }

  /** Change the divisor: tasks [{ q, n, list: divisors, start: a place, want: a result, ok }]. */
  function sizeStep(base, d) {
    return Object.assign(
      {
        start: start(d, function (t) {
          return t.start;
        }),
        draw: function (ui, s) {
          var t = d[s.at];
          var by = t.list[s.v[s.at]];
          var res = tidy(t.n / by);
          var ok = function (k) {
            return tidy(d[k].n / d[k].list[s.v[k]]) === d[k].want;
          };
          head(ui, s, d, ok, 'Division');
          ui.eq(num(t.n) + ' ÷ ' + num(by) + ' = ' + num(res));
          var top = t.n / Math.min.apply(null, t.list);
          var u = 270 / top;
          var m =
            rect(20, 8, t.n * u, 30, FILL.gold) +
            word(28 + t.n * u, 29, num(t.n), C.deep, 15, 'start') +
            rect(20, 48, res * u, 30, res > t.n ? FILL.green : FILL.blue) +
            word(28 + res * u, 69, num(res), C.ink, 15, 'start') +
            '<path d="M' +
            f1(20 + t.n * u) +
            ' 4V84" stroke="' +
            C.deep +
            '" stroke-width="1.5" stroke-dasharray="4 4"/>';
          ui.scene(90, m, 'A bar of ' + num(t.n) + ' and a bar of ' + num(res));
          if (ok(s.at)) return Lab.finish(ui, s, d.length, ok, t.ok, 'division');
          var go = function (k) {
            return function () {
              s.v[s.at] += k;
            };
          };
          ui.mover(
            [
              ['−', 'Divide by less', go(-1), s.v[s.at] === 0],
              ['+', 'Divide by more', go(1), s.v[s.at] === t.list.length - 1],
            ],
            '÷ ' + num(by),
          );
          return undefined;
        },
      },
      base,
    );
  }

  /** Which two go first? Tasks [{ q, list: three factors, easy: their product that is quick, ok }]. */
  function pairStep(base, d) {
    return Object.assign(
      {
        start: start(d, function () {
          return [];
        }),
        draw: function (ui, s) {
          var t = d[s.at];
          var on = s.v[s.at];
          var made = function (k) {
            return s.v[k].length === 2
              ? tidy(d[k].list[s.v[k][0]] * d[k].list[s.v[k][1]])
              : undefined;
          };
          var ok = function (k) {
            return made(k) === d[k].easy;
          };
          head(ui, s, d, ok, 'Product');
          var now = made(s.at);
          var rest = [0, 1, 2].filter(function (i) {
            return on.indexOf(i) < 0;
          })[0];
          var line = t.list.map(num).join(' × ');
          if (now !== undefined) {
            line += '\n= ' + num(now) + ' × ' + num(t.list[rest]);
            if (ok(s.at)) line += '\n= ' + num(tidy(now * t.list[rest]));
          }
          ui.eq(line);
          if (ok(s.at)) return Lab.finish(ui, s, d.length, ok, t.ok, 'product');
          ui.board(
            t.list.map(function (n, i) {
              return {
                t: num(n),
                on: on.indexOf(i) >= 0,
                tap: function () {
                  if (on.length === 2) on.length = 0;
                  if (on.indexOf(i) >= 0) on.splice(on.indexOf(i), 1);
                  else on.push(i);
                },
              };
            }),
            3,
          );
          if (now !== undefined)
            ui.say(
              num(now) + ' × ' + num(t.list[rest]) + ' is right, but still hard. Try two others.',
              'bad',
            );
          return undefined;
        },
      },
      base,
    );
  }
  return {
    pictures: pictures,
    orderStep: orderStep,
    pointStep: pointStep,
    piecesStep: piecesStep,
    sizeStep: sizeStep,
    pairStep: pairStep,
  };
})();
