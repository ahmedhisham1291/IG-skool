/* The curves part of the plain lab kit (docs/adr/0156): pairs that fit an equation with two letters, a line from where
   it crosses the axes, a curve point by point, an equation turned to y =, the parts of a graph. Written on top of the
   graphs part. Marker "lab-kit: with graphs curves". */
var Curves = (function () {
  'use strict';
  var num = Lab.num;

  function tidy(n) {
    return Number(n.toPrecision(10));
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
  function graph(ui, o) {
    Graphs.pictures.graph(ui, [o]);
  }
  /** A number in a sum: a negative one gets a bracket. */
  function put(n) {
    return n < 0 ? '(' + num(n) + ')' : num(n);
  }

  /**
   * Pairs that fit: tasks [{ q, letters: [a, b], names: [words, words], by: [price, price], total, need: how many pairs,
   * ok }]. A child changes both numbers and keeps every pair that makes the total.
   */
  function pairStep(base, d) {
    return Object.assign(
      {
        start: start(d, function () {
          return { n: [0, 0], kept: [] };
        }),
        draw: function (ui, s) {
          var t = d[s.at];
          var v = s.v[s.at];
          var ok = function (k) {
            return s.v[k].kept.length === d[k].need;
          };
          head(ui, s, d, ok, 'Function');
          var now = t.by[0] * v.n[0] + t.by[1] * v.n[1];
          var L = t.letters.map(function (l) {
            return '*' + l + '*';
          });
          ui.eq(num(t.by[0]) + L[0] + ' + ' + num(t.by[1]) + L[1] + ' = ' + num(t.total));
          ui.board(
            Array.from({ length: t.need }, function (e, i) {
              var p = v.kept[i];
              return {
                t: p ? L[0] + ' = ' + p[0] + ', ' + L[1] + ' = ' + p[1] : 'Pair ' + (i + 1),
                cls: p ? 'ok' : '',
              };
            }),
            t.need > 2 ? 3 : 2,
          );
          if (ok(s.at)) return Lab.finish(ui, s, d.length, ok, t.ok, 'function');
          ui.line(
            num(t.by[0]) +
              ' × ' +
              v.n[0] +
              ' + ' +
              num(t.by[1]) +
              ' × ' +
              v.n[1] +
              ' = ' +
              num(now) +
              (now === t.total ? ': it fits' : now < t.total ? ': too small' : ': too large'),
          );
          t.names.forEach(function (name, i) {
            var go = function (k) {
              return function () {
                v.n[i] += k;
                s.bad = null;
              };
            };
            ui.mover(
              [
                ['−', 'One less: ' + name, go(-1), v.n[i] === 0],
                ['+', 'One more: ' + name, go(1), (v.n[i] + 1) * t.by[i] > t.total],
              ],
              name + ': ' + v.n[i],
            );
          });
          ui.button('Keep this pair', function () {
            var had = v.kept.some(function (p) {
              return p[0] === v.n[0];
            });
            s.bad =
              now !== t.total
                ? 'This pair makes ' + num(now) + ', not ' + num(t.total) + '.'
                : had
                  ? 'You have this pair already. Look for another one.'
                  : null;
            if (s.bad === null) v.kept.push(v.n.slice());
          });
          if (s.bad !== null) ui.say(s.bad, 'bad');
          else if (v.kept.length) ui.say(t.need - v.kept.length + ' more to find.', '');
          return undefined;
        },
      },
      base,
    );
  }

  /**
   * A line from its two crossings: tasks [{ q, eq, a, b, c (a x + b y = c), grid, ok }]. A child moves a point along the
   * x-axis, then along the y-axis, until the equation is true.
   */
  function axesStep(base, d) {
    return Object.assign(
      {
        start: start(d, function () {
          return { x: 0, y: 0, n: 0 };
        }),
        draw: function (ui, s) {
          var t = d[s.at];
          var v = s.v[s.at];
          var ok = function (k) {
            return s.v[k].n === 2;
          };
          head(ui, s, d, ok, 'Line');
          var first = v.n === 0;
          var done = ok(s.at);
          var p = first ? [v.x, 0] : [0, v.y];
          var dots = [[v.x, 0, '', first ? 'red' : 'blue']];
          if (!first) dots.push([0, v.y, '', done ? 'blue' : 'red']);
          var value = first ? t.a * v.x : t.b * v.y;
          ui.eq(t.eq);
          graph(
            ui,
            Object.assign({}, t.grid, {
              dots: dots,
              lines: done ? [{ m: tidy(-t.a / t.b), c: tidy(t.c / t.b) }] : [],
            }),
          );
          if (done) return Lab.finish(ui, s, d.length, ok, t.ok, 'line');
          ui.line(
            first
              ? 'On the *x*-axis *y* = 0, so only the *x* part is left:\n' +
                  num(t.a) +
                  ' × ' +
                  put(v.x) +
                  ' = ' +
                  num(value)
              : 'On the *y*-axis *x* = 0, so only the *y* part is left:\n' +
                  num(t.b) +
                  ' × ' +
                  put(v.y) +
                  ' = ' +
                  num(value),
          );
          var g = first ? t.grid.x : t.grid.y;
          var at = first ? v.x : v.y;
          var go = function (k) {
            return function () {
              if (first) v.x += k;
              else v.y += k;
              s.bad = null;
            };
          };
          ui.mover(
            first
              ? [
                  ['←', 'Left', go(-1), at <= g[0]],
                  ['→', 'Right', go(1), at >= g[1]],
                ]
              : [
                  ['↓', 'Down', go(-1), at <= g[0]],
                  ['↑', 'Up', go(1), at >= g[1]],
                ],
            '(' + num(p[0]) + ', ' + num(p[1]) + ')',
          );
          ui.button('The line crosses here', function () {
            s.bad =
              value === t.c
                ? null
                : 'Here the left side is ' + num(value) + '. It must be ' + num(t.c) + '.';
            if (s.bad === null) v.n += 1;
          });
          if (s.bad !== null) ui.say(s.bad, 'bad');
          return undefined;
        },
      },
      base,
    );
  }

  /** The height of the curve y = k x² + c. */
  function high(t, x) {
    return t.k * x * x + t.c;
  }
  /** The sum behind a point: (−2)² − 3, or 4 − (−2)². */
  function sum(t, x) {
    var sq = put(x) + '^{2}';
    if (t.k === -1) return num(t.c) + ' − ' + sq;
    return sq + (t.c ? (t.c < 0 ? ' − ' : ' + ') + num(Math.abs(t.c)) : '');
  }
  /** Many short lines that look like the curve, inside the axes o. */
  function bend(t, o) {
    var pts = [];
    for (var x = o.x[0]; x <= o.x[1] + 1e-9; x += 0.1) {
      var y = high(t, x);
      if (y >= o.y[0] && y <= o.y[1]) pts.push([tidy(x), tidy(y)]);
    }
    return pts;
  }
  /** Plot a curve point by point: tasks [{ q, eq, k: 1 or -1, c, xs, grid, ok }]. */
  function curveStep(base, d) {
    return Object.assign(
      {
        start: start(d, function () {
          return { n: 0, y: 0 };
        }),
        draw: function (ui, s) {
          var t = d[s.at];
          var v = s.v[s.at];
          var ok = function (k) {
            return s.v[k].n === d[k].xs.length;
          };
          head(ui, s, d, ok, 'Curve');
          var done = ok(s.at);
          var x = t.xs[v.n];
          var dots = t.xs.slice(0, v.n).map(function (a) {
            return [a, high(t, a), '', 'blue'];
          });
          if (!done) dots.push([x, v.y, '', 'red']);
          ui.eq(done ? t.eq : '*x* = ' + num(x) + ': *y* = ' + sum(t, x) + ' = ?');
          graph(
            ui,
            Object.assign({}, t.grid, {
              dots: dots,
              lines: done ? [{ pts: bend(t, t.grid) }] : [],
            }),
          );
          if (done) return Lab.finish(ui, s, d.length, ok, t.ok, 'curve');
          var go = function (k) {
            return function () {
              v.y += k;
              s.bad = null;
            };
          };
          ui.mover(
            [
              ['↓', 'Point lower', go(-1), v.y <= t.grid.y[0]],
              ['↑', 'Point higher', go(1), v.y >= t.grid.y[1]],
            ],
            '(' + num(x) + ', ' + num(v.y) + ')',
          );
          ui.button('Put the point here', function () {
            s.bad =
              v.y === high(t, x)
                ? null
                : 'Work out ' +
                  sum(t, x) +
                  ' first. The red point is ' +
                  (v.y < high(t, x) ? 'too low.' : 'too high.');
            if (s.bad === null) v.n += 1;
          });
          if (s.bad !== null) ui.say(s.bad, 'bad');
          return undefined;
        },
      },
      base,
    );
  }

  /**
   * An equation turned round line by line: tasks [{ q, lines: [{ eq, tiles: [[words, reason]] }], end, ok }]. The right
   * tile leads to the next line.
   */
  function turnStep(base, d) {
    return Object.assign(
      {
        start: start(d, function () {
          return 0;
        }),
        draw: function (ui, s) {
          var t = d[s.at];
          var k = s.v[s.at];
          var ok = function (i) {
            return s.v[i] === d[i].lines.length;
          };
          head(ui, s, d, ok, 'Equation');
          var done = ok(s.at);
          var lines = t.lines.slice(0, k + 1).map(function (l) {
            return l.eq;
          });
          if (done) lines.push(t.end);
          ui.eq(lines.join('\n'));
          if (done) return Lab.finish(ui, s, d.length, ok, t.ok, 'equation');
          ui.line(k ? 'And now?' : 'What do you do on both sides?');
          choose(ui, s, t.lines[k].tiles, 1, function () {
            s.v[s.at] += 1;
          });
          return undefined;
        },
      },
      base,
    );
  }

  /** One part of a graph is red: tasks [{ q, graph: one line { pts }, part: from which corner, tiles: [[words, reason]], ok }]. */
  function phaseStep(base, d) {
    return Object.assign(
      {
        start: start(d, function () {
          return false;
        }),
        draw: function (ui, s) {
          var t = d[s.at];
          var ok = function (k) {
            return s.v[k];
          };
          head(ui, s, d, ok, 'Part');
          var all = t.graph.lines[0].pts;
          graph(
            ui,
            Object.assign({}, t.graph, {
              lines: [
                { pts: all, look: 'blue' },
                { pts: all.slice(t.part, t.part + 2), look: 'red' },
              ],
              dots: [all[t.part].concat('', 'red'), all[t.part + 1].concat('', 'red')],
            }),
          );
          if (ok(s.at)) return Lab.finish(ui, s, d.length, ok, t.ok, 'part');
          choose(ui, s, t.tiles, 1, function () {
            s.v[s.at] = true;
          });
          return undefined;
        },
      },
      base,
    );
  }
  return {
    pictures: Object.assign({}, Graphs.pictures, {
      /** A curve on axes: [{ k, c }, axes with lines and dots]. */
      curve: function (ui, a) {
        graph(
          ui,
          Object.assign({}, a[1], { lines: [{ pts: bend(a[0], a[1]) }].concat(a[1].lines || []) }),
        );
      },
    }),
    pairStep: pairStep,
    axesStep: axesStep,
    curveStep: curveStep,
    turnStep: turnStep,
    phaseStep: phaseStep,
  };
})();
