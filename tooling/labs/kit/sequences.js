/* The sequence part of the plain lab kit (docs/adr/0156): differences between terms, a rule that runs term
   by term, a rule that is fitted to a sequence, a function as a map. Marker "lab-kit: with sequences"; its
   pictures hold those of the algebra part when that one comes first. */
var Sequences = (function () {
  'use strict';
  var C = Lab.C;
  var word = Lab.word;
  var num = Lab.num;
  var FILL = { blue: '#e6eef7', gold: '#f0dfba', green: '#c9eadd', white: '#fff' };
  var PALE = '#9aa7ba';

  function f1(n) {
    return Math.round(n * 10) / 10;
  }
  function tidy(n) {
    return Number(n.toPrecision(12));
  }
  function signed(n) {
    return (n < 0 ? '− ' : '+ ') + num(Math.abs(n));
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
  function box(x, y, w, h, fill, line, dash) {
    return (
      '<rect x="' +
      f1(x) +
      '" y="' +
      f1(y) +
      '" width="' +
      f1(w) +
      '" height="' +
      h +
      '" rx="8" fill="' +
      fill +
      '" stroke="' +
      line +
      '" stroke-width="1.5"' +
      (dash ? ' stroke-dasharray="4 4"' : '') +
      '/>'
    );
  }
  function path(p, color, extra) {
    return (
      '<path d="' +
      p +
      '" fill="none" stroke="' +
      color +
      '" stroke-width="1.6"' +
      (extra || '') +
      '/>'
    );
  }
  function arrow(x, to, y, color) {
    return path(
      'M' + f1(x) + ' ' + y + 'H' + f1(to) + 'm-6 -5l6 5l-6 5',
      color,
      ' stroke-linecap="round" stroke-linejoin="round"',
    );
  }
  /** The tiles of a step where some answers are wrong: a wrong tile turns red and says why. */
  function tiles(ui, s, list, cols, take) {
    ui.board(
      list.map(function (t, i) {
        return {
          t: t[0],
          cls: (cols < 4 ? 'word' : '') + (s.bad === i ? ' bad' : ''),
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

  /** One step of a rule on a number: [words, kind, number], kind: add, mul, div or pow. */
  function apply(o, v) {
    if (o[1] === 'add') return tidy(v + o[2]);
    if (o[1] === 'mul') return tidy(v * o[2]);
    if (o[1] === 'div') return tidy(v / o[2]);
    return tidy(Math.pow(v, o[2]));
  }
  function sum(o, v) {
    var a = num(v);
    if (o[1] === 'add') return a + ' ' + signed(o[2]);
    if (o[1] === 'mul') return a + ' × ' + num(o[2]);
    if (o[1] === 'div') return a + ' ÷ ' + num(o[2]);
    return (v < 0 ? '(' + a + ')' : a) + '^{' + o[2] + '}';
  }
  function run(ops, v) {
    return ops.reduce(function (a, o) {
      return apply(o, a);
    }, v);
  }

  /** A function machine: { ops: [words], in: 'x', out: 'y' }. */
  function machine(o) {
    var n = o.ops.length;
    var w = n > 2 ? 66 : 84;
    var gap = (308 - n * w) / (n + 1);
    var m = word(18, 36, o.in || 'x', C.ink, 18);
    o.ops.forEach(function (t, i) {
      var x = 26 + gap + i * (w + gap);
      m += arrow(x - gap + (i ? 4 : 6), x - 4, 30, C.ink);
      m += box(x, 9, w, 42, FILL.gold, C.ink) + word(x + w / 2, 36, t, C.ink, 17);
    });
    m += arrow(26 + n * (w + gap) + 4, 26 + n * (w + gap) + gap - 4, 30, C.ink);
    m += word(343, 36, o.out || 'y', C.ink, 18);
    return { m: m, h: 60 };
  }
  /** Patterns of dots, n squared and some more: { upTo, extra }. */
  function dots(o) {
    var m = '';
    var r = 12;
    var x = 24;
    for (var n = 1; n <= o.upTo; n += 1) {
      var top = 14 + (o.upTo - n) * r;
      for (var i = 0; i < n * n + o.extra; i += 1) {
        var more = i - n * n;
        var cx = more < 0 ? x + (i % n) * r : x + (n + more) * r;
        var cy = more < 0 ? top + Math.floor(i / n) * r : top + (n - 1) * r;
        m +=
          '<circle cx="' +
          f1(cx) +
          '" cy="' +
          f1(cy) +
          '" r="4.6" fill="' +
          (more < 0 ? C.blue : C.gold) +
          '"/>';
      }
      m += word(x + ((n - 1 + o.extra) * r) / 2, 14 + o.upTo * r + 14, 'Pattern ' + n, C.mute, 12);
      x += (n + o.extra) * r + 42;
    }
    return { m: m, h: 14 + o.upTo * r + 22 };
  }
  var pictures = Object.assign({}, typeof Algebra === 'undefined' ? {} : Algebra.pictures, {
    table: Lab.table,
    machine: function (ui, a) {
      var p = machine(a[0]);
      ui.scene(p.h, p.m, 'Function machine: ' + a[0].ops.join(', then '));
    },
    dots: function (ui, a) {
      var p = dots(a[0]);
      ui.scene(p.h, p.m, 'Patterns of dots');
    },
  });

  /**
   * Fill in the differences, then name the kind: tasks [{ q, list, deep: 1 or 2 rows, kinds: [[words, reason]],
   * ok }]; the right kind has the reason ''.
   */
  function jumpStep(base, d) {
    var rows = function (t) {
      var a = [t.list];
      for (var k = 0; k < t.deep; k += 1)
        a.push(
          a[k].slice(1).map(function (v, i) {
            return tidy(v - a[k][i]);
          }),
        );
      return a.slice(1);
    };
    return Object.assign(
      {
        start: start(d, function () {
          return 0;
        }),
        draw: function (ui, s) {
          var t = d[s.at];
          var by = rows(t);
          var all = [].concat.apply([], by);
          var at = s.v[s.at];
          var ok = function (k) {
            return s.v[k] > [].concat.apply([], rows(d[k])).length;
          };
          head(ui, s, d, ok, 'Sequence');
          var step = 300 / (t.list.length - 1);
          var m = '';
          t.list.forEach(function (v, i) {
            m += word(30 + i * step, 24, num(v), C.ink, 20);
          });
          var done = 0;
          by.forEach(function (row, r) {
            row.forEach(function (v, i) {
              var x = 30 + (i + (r + 1) / 2) * step;
              var y = 68 + r * 54;
              var here = done === at;
              var on = done < at;
              m += path(
                'M' +
                  f1(x - step / 2 + 6) +
                  ' ' +
                  (y - 36) +
                  'L' +
                  f1(x) +
                  ' ' +
                  (y - 16) +
                  'L' +
                  f1(x + step / 2 - 6) +
                  ' ' +
                  (y - 36),
                on ? C.blue : '#c3ccd8',
              );
              m += box(
                x - 29,
                y - 14,
                58,
                28,
                on ? (r ? FILL.gold : FILL.blue) : FILL.white,
                here ? C.blue : on ? C.ink : PALE,
                !on,
              );
              m += word(x, y + 6, on ? signed(v) : '?', on || here ? C.ink : PALE, 16);
              done += 1;
            });
          });
          ui.scene(
            44 + t.deep * 54,
            m,
            'The sequence with ' + Math.min(at, all.length) + ' differences',
          );
          if (ok(s.at)) return Lab.finish(ui, s, d.length, ok, t.ok, 'sequence');
          if (at < all.length) {
            var row = at < by[0].length ? by[0] : by[1];
            var from = row === by[0] ? t.list : by[0];
            var i = at - (row === by[0] ? 0 : by[0].length);
            var set = row.concat(
              row.map(function (v) {
                return -v;
              }),
              [tidy(row[0] * 2)],
            );
            set = set
              .filter(function (v, k) {
                return set.indexOf(v) === k;
              })
              .sort(function (a, b) {
                return a - b;
              });
            tiles(
              ui,
              s,
              set.map(function (v) {
                return [
                  signed(v),
                  v === row[i]
                    ? ''
                    : num(from[i]) +
                      ' ' +
                      signed(v) +
                      ' is ' +
                      num(tidy(from[i] + v)) +
                      ', not ' +
                      num(from[i + 1]) +
                      '.',
                ];
              }),
              4,
              function () {
                s.v[s.at] += 1;
              },
            );
          } else
            tiles(ui, s, t.kinds, t.kinds.length, function () {
              s.v[s.at] += 1;
            });
          return undefined;
        },
      },
      base,
    );
  }

  /**
   * A rule that runs: tasks [{ q, first, ops: [steps in order], times, back: true when it runs backwards, no: why
   * another step does not come now, ok }]; a step is [words, kind, number].
   */
  function runStep(base, d) {
    return Object.assign(
      {
        start: start(d, function () {
          return 0;
        }),
        draw: function (ui, s) {
          var t = d[s.at];
          var n = s.v[s.at];
          var len = t.ops.length;
          var ok = function (k) {
            return s.v[k] === d[k].times * d[k].ops.length;
          };
          head(ui, s, d, ok, 'Rule');
          var list = [t.first];
          var v = t.first;
          var said = 'Start with ' + num(v);
          for (var k = 0; k < n; k += 1) {
            var o = t.ops[k % len];
            var w = apply(o, v);
            said = sum(o, v) + ' = ' + num(w);
            v = w;
            if (k % len === len - 1) list.push(v);
          }
          ui.eq(said);
          var many = t.times + 1;
          var gap = 320 / many;
          var m = '';
          for (var i = 0; i < many; i += 1) {
            var place = t.back ? many - 1 - i : i;
            var x = 20 + place * gap;
            var on = i < list.length;
            m += box(x + 8, 10, gap - 34, 40, on ? FILL.blue : '#fff', on ? C.ink : PALE, !on);
            m += word(x + 8 + (gap - 34) / 2, 37, on ? num(list[i]) : '?', on ? C.ink : PALE, 20);
            if (place < many - 1) m += arrow(x + gap - 22, x + gap + 4, 30, C.ink);
            m += word(
              x + 8 + (gap - 34) / 2,
              68,
              t.names ? t.names[place] : 'Term ' + (place + 1),
              C.mute,
              12,
            );
          }
          ui.scene(76, m, 'Terms: ' + list.map(num).join(', '));
          if (ok(s.at)) return Lab.finish(ui, s, d.length, ok, t.ok, 'rule');
          // The steps stand in the order of the alphabet, so the board does not show which one is first.
          var shown = t.ops.slice().sort(function (a, b) {
            return a[0] < b[0] ? -1 : 1;
          });
          tiles(
            ui,
            s,
            shown.map(function (o) {
              return [o[0], o === t.ops[n % len] ? '' : t.no];
            }),
            len,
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
   * Fit a rule a × n^p + b to a sequence: tasks [{ q, list, a, p, b: a number that stays, or { from, to, by,
   * start, want }, ok }].
   */
  function fitStep(base, d) {
    var NAMES = { a: 'Number before n', p: 'Power of n', b: 'Number to add' };
    var free = function (t) {
      return ['a', 'p', 'b'].filter(function (k) {
        return typeof t[k] === 'object';
      });
    };
    return Object.assign(
      {
        start: start(d, function (t) {
          var v = {};
          ['a', 'p', 'b'].forEach(function (k) {
            v[k] = typeof t[k] === 'object' ? t[k].start : t[k];
          });
          return v;
        }),
        draw: function (ui, s) {
          var t = d[s.at];
          var v = s.v[s.at];
          var mine = function (k, i) {
            return tidy(s.v[k].a * Math.pow(i + 1, s.v[k].p) + s.v[k].b);
          };
          var ok = function (k) {
            return d[k].list.every(function (x, i) {
              return mine(k, i) === x;
            });
          };
          head(ui, s, d, ok, 'Sequence');
          var letter =
            (v.a === 1 ? '' : v.a === -1 ? '−' : num(v.a)) +
            '*n*' +
            (v.p === 2 ? '²' : v.p === 3 ? '³' : '');
          if (v.a === 0) letter = '';
          ui.eq(
            v.a < 0 && v.b > 0
              ? num(v.b) + ' − ' + letter.slice(1)
              : letter + (v.b ? (letter ? ' ' + signed(v.b) : num(v.b)) : letter ? '' : '0'),
          );
          var x = function (i) {
            return 128 + i * 60;
          };
          var m =
            word(14, 24, 'Place n', C.mute, 13, 'start') +
            word(14, 60, 'Your rule', C.mute, 13, 'start') +
            word(14, 98, 'Sequence', C.mute, 13, 'start') +
            path('M14 34H350', '#dce2ea');
          t.list.forEach(function (want, i) {
            var on = mine(s.at, i) === want;
            m += word(x(i), 24, String(i + 1), C.mute, 14);
            m += box(x(i) - 28, 41, 56, 28, on ? FILL.green : FILL.white, on ? C.green : PALE);
            m += word(x(i), 61, num(mine(s.at, i)), C.ink, 16);
            m += box(x(i) - 28, 79, 56, 28, FILL.blue, C.ink);
            m += word(x(i), 99, num(want), C.ink, 16);
          });
          ui.scene(116, m, 'The terms of your rule above the sequence');
          if (ok(s.at)) return Lab.finish(ui, s, d.length, ok, t.ok, 'sequence');
          free(t).forEach(function (k) {
            var r = t[k];
            var go = function (n) {
              return function () {
                v[k] = tidy(v[k] + n);
              };
            };
            ui.mover(
              [
                ['−', NAMES[k] + ' smaller', go(-r.by), v[k] <= r.from],
                ['+', NAMES[k] + ' bigger', go(r.by), v[k] >= r.to],
              ],
              NAMES[k].replace(/n$/, '*n*'),
            );
          });
          return undefined;
        },
      },
      base,
    );
  }

  /** Every input with this output: tasks [{ q, ops: [steps], from, to, want, ok }]: whole inputs from and to. */
  function mapStep(base, d) {
    var inputs = function (t) {
      var a = [];
      for (var i = t.from; i <= t.to; i += 1) a.push(i);
      return a;
    };
    var right = function (t) {
      return inputs(t).filter(function (i) {
        return run(t.ops, i) === t.want;
      });
    };
    return Object.assign(
      {
        start: start(d, function () {
          return [];
        }),
        draw: function (ui, s) {
          var t = d[s.at];
          var on = s.v[s.at];
          var ins = inputs(t);
          var ok = function (k) {
            return s.v[k].length === right(d[k]).length;
          };
          head(ui, s, d, ok, 'Function');
          var p = machine({
            ops: t.ops.map(function (o) {
              return o[0];
            }),
          });
          var outs = ins.map(function (i) {
            return run(t.ops, i);
          });
          var low = Math.min.apply(null, outs);
          var high = Math.max.apply(null, outs);
          var X = function (i) {
            return 26 + ((i - t.from) / (t.to - t.from)) * 308;
          };
          var Y = function (o) {
            return 26 + ((o - low) / (high - low)) * 308;
          };
          var top = p.h + 26;
          var foot = top + 86;
          var m = p.m + path('M20 ' + top + 'H340M20 ' + foot + 'H340', '#c3ccd8');
          ins.forEach(function (i) {
            m +=
              path('M' + f1(X(i)) + ' ' + (top - 4) + 'v8', C.ink) +
              word(X(i), top - 10, num(i), C.ink, 14);
          });
          m +=
            '<circle cx="' +
            f1(Y(t.want)) +
            '" cy="' +
            foot +
            '" r="6" fill="' +
            C.deep +
            '"/>' +
            word(Y(t.want), foot + 22, num(t.want), C.deep, 15);
          var line = function (i, color) {
            return path(
              'M' + f1(X(i)) + ' ' + top + 'L' + f1(Y(run(t.ops, i))) + ' ' + foot,
              color,
            );
          };
          on.forEach(function (i) {
            m += line(i, C.green);
          });
          if (s.bad !== null) {
            var miss = run(t.ops, s.bad);
            m += line(s.bad, C.red);
            if (Math.abs(Y(miss) - Y(t.want)) > 26)
              m += word(Y(miss), foot + 22, num(miss), C.red, 15);
          }
          ui.scene(foot + 32, m, 'Inputs above, outputs below, ' + on.length + ' right');
          if (ok(s.at)) return Lab.finish(ui, s, d.length, ok, t.ok, 'function');
          ui.board(
            ins.map(function (i) {
              return {
                t: num(i),
                on: on.indexOf(i) >= 0,
                cls: s.bad === i ? 'bad' : '',
                tap: function () {
                  if (on.indexOf(i) >= 0) return;
                  s.bad = run(t.ops, i) === t.want ? null : i;
                  if (s.bad === null) on.push(i);
                },
              };
            }),
            5,
          );
          if (s.bad !== null)
            ui.say(
              num(s.bad) + ' gives ' + num(run(t.ops, s.bad)) + ', not ' + num(t.want) + '.',
              'bad',
            );
          else if (on.length)
            ui.say('Right. Now find the other input with the same output.', 'good');
          return undefined;
        },
      },
      base,
    );
  }
  return {
    pictures: pictures,
    run: run,
    jumpStep: jumpStep,
    runStep: runStep,
    fitStep: fitStep,
    mapStep: mapStep,
  };
})();
