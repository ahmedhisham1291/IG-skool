/* The graphs part of the plain lab kit (docs/adr/0156): straight lines and graphs with several parts on axes with
   any scale, small graphs without numbers, and a jar that fills. Marker "lab-kit: with graphs". */
var Graphs = (function () {
  'use strict';
  var C = Lab.C;
  var word = Lab.word;
  var num = Lab.num;
  var PALE = '#e3e8ef';
  var LOOKS = ['blue', 'deep', 'green', 'red'];

  function f1(n) {
    return Math.round(n * 10) / 10;
  }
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
            if (!t[1]) take(i);
          },
        };
      }),
      cols,
      'act',
    );
    if (s.bad !== null) ui.say(list[s.bad][1], 'bad');
  }
  function path(pts, color, more) {
    return (
      '<path d="M' +
      pts
        .map(function (p) {
          return f1(p[0]) + ' ' + f1(p[1]);
        })
        .join('L') +
      '" fill="none" stroke="' +
      color +
      '" stroke-width="2.4" stroke-linejoin="round"' +
      (more || '') +
      '/>'
    );
  }
  function dot(p, color, r) {
    return (
      '<circle cx="' +
      f1(p[0]) +
      '" cy="' +
      f1(p[1]) +
      '" r="' +
      (r || 5) +
      '" fill="' +
      color +
      '" stroke="#fff" stroke-width="1.4"/>'
    );
  }

  /* ---- Lines ---- */
  /** The words of m x + c. */
  function rule(m, c, x) {
    var front =
      m === 1 ? '' : m === -1 ? '−' : Math.abs(m) === 0.5 ? (m < 0 ? '−' : '') + '½' : num(m);
    if (!m) return num(c);
    return front + '*' + (x || 'x') + '*' + (c ? (c < 0 ? ' − ' : ' + ') + num(Math.abs(c)) : '');
  }
  /** The corners of a line { m, c } or { pts } inside the axes o. */
  function corners(l, o) {
    if (l.pts) return l.pts;
    var out = [];
    var add = function (x, y) {
      if (x >= o.x[0] - 1e-9 && x <= o.x[1] + 1e-9 && y >= o.y[0] - 1e-9 && y <= o.y[1] + 1e-9)
        out.push([x, y]);
    };
    [0, 1].forEach(function (k) {
      add(o.x[k], l.m * o.x[k] + l.c);
      if (l.m) add((o.y[k] - l.c) / l.m, o.y[k]);
    });
    out.sort(function (a, b) {
      return a[0] - b[0];
    });
    return [out[0], out[out.length - 1]];
  }
  /** The height of a line at x; null where it is not drawn. */
  function height(l, x) {
    if (!l.pts) return tidy(l.m * x + l.c);
    for (var i = 1; i < l.pts.length; i += 1) {
      var a = l.pts[i - 1];
      var b = l.pts[i];
      if (x >= a[0] && x <= b[0] && b[0] > a[0])
        return tidy(a[1] + ((x - a[0]) / (b[0] - a[0])) * (b[1] - a[1]));
    }
    return null;
  }

  /**
   * Axes and what is on them: { x: [from, to, step, a number every so many steps], y: the same, xn, yn: names, xl:
   * words along the bottom in place of numbers, lines: [{ m, c } or { pts }, with name, tag: [x, y], look, dash],
   * dots: [[x, y, name, look]], guide: [x, y], high }.
   */
  function graph(o) {
    var left = o.x[0] < 0 ? 16 : 46;
    var top = o.yn ? 26 : 12;
    var high = o.high || 166;
    var foot = top + high;
    var X = function (v) {
      return left + ((v - o.x[0]) / (o.x[1] - o.x[0])) * (346 - left);
    };
    var Y = function (v) {
      return foot - ((v - o.y[0]) / (o.y[1] - o.y[0])) * high;
    };
    var at = function (p) {
      return [X(p[0]), Y(p[1])];
    };
    var zero = [X(Math.max(0, o.x[0])), Y(Math.max(0, o.y[0]))];
    var m = '';
    var late = '';
    var steps = function (a, draw) {
      var n = Math.round((a[1] - a[0]) / a[2]);
      for (var i = 0; i <= n; i += 1) draw(tidy(a[0] + i * a[2]), i);
    };
    steps(o.x, function (v, i) {
      m +=
        '<path d="M' +
        f1(X(v)) +
        ' ' +
        top +
        'V' +
        foot +
        '" stroke="' +
        PALE +
        '" stroke-width="1"/>';
      var shown = Math.round(v / o.x[2]) % (o.x[3] || 1) === 0;
      if (o.bare || !shown || (v === 0 && o.x[0] < 0)) return;
      var last = o.xl && i === o.xl.length - 1;
      late += word(
        last ? 352 : f1(X(v)),
        f1(zero[1] + 15),
        o.xl ? o.xl[i] : num(v),
        C.mute,
        12,
        last ? 'end' : 'middle',
      );
    });
    steps(o.y, function (v) {
      m += '<path d="M' + left + ' ' + f1(Y(v)) + 'H346" stroke="' + PALE + '" stroke-width="1"/>';
      if (o.bare || Math.round(v / o.y[2]) % (o.y[3] || 1) || (v === 0 && o.x[0] < 0)) return;
      late += word(f1(zero[0] - 6), f1(Y(v) + 4), num(v), C.mute, 12, 'end');
    });
    m +=
      '<path d="M' +
      left +
      ' ' +
      f1(zero[1]) +
      'H346M' +
      f1(zero[0]) +
      ' ' +
      top +
      'V' +
      foot +
      '" stroke="' +
      C.ink +
      '" stroke-width="1.6" fill="none"/>';
    if (o.guide) {
      var g = at(o.guide);
      m +=
        '<path d="M' +
        f1(zero[0]) +
        ' ' +
        f1(g[1]) +
        'H' +
        f1(g[0]) +
        'V' +
        f1(zero[1]) +
        '" fill="none" stroke="' +
        C.deep +
        '" stroke-width="1.6" stroke-dasharray="5 4"/>';
    }
    (o.lines || []).forEach(function (l, i) {
      m += path(
        corners(l, o).map(at),
        C[l.look || LOOKS[i]],
        l.dash ? ' stroke-dasharray="7 5"' : '',
      );
    });
    m += late;
    (o.lines || []).forEach(function (l, i) {
      if (l.name) m += word(f1(X(l.tag[0])), f1(Y(l.tag[1])), l.name, C[l.look || LOOKS[i]], 14);
    });
    (o.dots || []).forEach(function (d) {
      var p = at(d);
      m += dot(p, C[d[3] || 'ink']);
      // The name stands on the right, or on the left when d[4] says so.
      if (d[2])
        m += word(
          f1(p[0] + (d[4] ? -9 : 9)),
          f1(p[1] - 8),
          d[2],
          C[d[3] || 'ink'],
          14,
          d[4] ? 'end' : 'start',
        );
    });
    if (o.yn) m += word(left - 2 > 20 ? 6 : left, 14, o.yn, C.ink, 13, 'start');
    else if (o.x[0] < 0) m += word(f1(zero[0] + 9), top + 10, 'y', C.ink, 13);
    var under = zero[1] > foot - 16 ? 20 : 6;
    if (o.xn) m += word(346, foot + under + 14, o.xn, C.ink, 13, 'end');
    else if (o.x[0] < 0) m += word(342, f1(zero[1] - 7), 'x', C.ink, 13);
    return { m: m, h: foot + under + (o.xn ? 20 : 4), at: at };
  }

  /** The shapes a small graph can have, from 0 to 1. */
  var SHAPES = {
    up: function (x) {
      return x;
    },
    down: function (x) {
      return 1 - x;
    },
    flat: function () {
      return 0.6;
    },
    'gentle, then steep': function (x) {
      return x * x;
    },
    'steep, then gentle': function (x) {
      return Math.sqrt(x);
    },
    'falls fast, then slowly': function (x) {
      return Math.exp(-3.2 * x);
    },
    'falls slowly, then fast': function (x) {
      return 1 - x * x;
    },
    hill: function (x) {
      return 4 * x * (1 - x);
    },
  };
  /** Small graphs side by side, named A, B, C: { x, y: names of the axes, list: [shape or corners in 0 to 1] }. */
  function minis(o) {
    var m = '';
    o.list.forEach(function (g, i) {
      var x0 = 24 + i * 114;
      var pts = [];
      if (typeof g === 'string')
        for (var k = 0; k <= 24; k += 1) pts.push([k / 24, SHAPES[g](k / 24)]);
      else pts = g;
      m +=
        '<path d="M' +
        x0 +
        ' 24V112H' +
        (x0 + 92) +
        '" fill="none" stroke="' +
        C.ink +
        '" stroke-width="1.6"/>';
      m += path(
        pts.map(function (p) {
          return [x0 + p[0] * 84, 112 - p[1] * 78];
        }),
        C.blue,
      );
      m += word(x0 + 46, 146, 'ABC'[i], C.ink, 16);
      m += word(x0 + 92, 127, o.x, C.mute, 11, 'end') + word(x0 - 4, 16, o.y, C.mute, 11, 'start');
    });
    return { m: m, h: 154 };
  }

  /* ---- A jar that fills ---- */
  function size(w) {
    return w.reduce(function (t, p) {
      return t + p[0] * p[1];
    }, 0);
  }
  /** How high the water stands in a jar w: [[width, height], ...] from the bottom, with so much in it. */
  function level(w, water) {
    var h = 0;
    for (var i = 0; i < w.length; i += 1) {
      var full = w[i][0] * w[i][1];
      if (water <= full + 1e-9) return h + water / w[i][0];
      water -= full;
      h += w[i][1];
    }
    return h;
  }
  /** The jar with its middle at cx, foot at y, water up to `up`; all lengths in points. */
  function vessel(w, cx, y, up) {
    var m = '';
    var h = 0;
    var L = [];
    var R = [];
    w.forEach(function (p) {
      var wet = Math.max(0, Math.min(p[1], up - h));
      if (wet)
        m +=
          '<rect x="' +
          (cx - p[0] / 2) +
          '" y="' +
          f1(y - h - wet) +
          '" width="' +
          p[0] +
          '" height="' +
          f1(wet) +
          '" fill="#bcd9f0"/>';
      L.push([cx - p[0] / 2, y - h], [cx - p[0] / 2, y - h - p[1]]);
      R.push([cx + p[0] / 2, y - h], [cx + p[0] / 2, y - h - p[1]]);
      h += p[1];
    });
    return m + path(L.reverse().concat(R), C.ink);
  }

  function show(ui, p, label) {
    ui.scene(p.h, p.m, label);
  }
  var pictures = {
    table: Lab.table,
    graph: function (ui, a) {
      show(ui, graph(a[0]), 'A graph');
    },
    minis: function (ui, a) {
      show(ui, minis(a[0]), 'Three small graphs: A, B and C');
    },
    jar: function (ui, a) {
      show(ui, { m: vessel(a[0].w, 180, 130, 0), h: 140 }, 'A glass, seen from the side');
    },
  };

  /** The sum behind a point: 2 × (−3) + 1. */
  function sum(t, x) {
    var by = num(Math.abs(t.m)) + ' × ' + (x < 0 ? '(' + num(x) + ')' : num(x));
    if (Math.abs(t.m) === 1) by = x < 0 ? '(' + num(x) + ')' : num(x);
    if (t.m < 0) return num(t.c) + ' − ' + by;
    return (
      by.replace(/^\((.*)\)$/, '$1') + (t.c ? (t.c < 0 ? ' − ' : ' + ') + num(Math.abs(t.c)) : '')
    );
  }
  /** Plot a line point by point: tasks [{ q, m, c, xs, by: how far one tap moves, grid, ok }]. */
  function plotStep(base, d) {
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
          head(ui, s, d, ok, 'Line');
          var x = t.xs[v.n];
          var y = function (a) {
            return t.m * a + t.c;
          };
          var dots = t.xs.slice(0, v.n).map(function (a) {
            return [a, y(a), '', 'blue'];
          });
          var done = ok(s.at);
          if (!done) dots.push([x, v.y, '', 'red']);
          ui.eq(
            done
              ? 'All ' + t.xs.length + ' points lie on one line'
              : '*x* = ' + num(x) + ': *y* = ' + sum(t, x) + ' = ?',
          );
          show(
            ui,
            graph(
              Object.assign({}, t.grid, { dots: dots, lines: done ? [{ m: t.m, c: t.c }] : [] }),
            ),
            'Grid with ' + v.n + ' points',
          );
          if (done) return Lab.finish(ui, s, d.length, ok, t.ok, 'line');
          var go = function (n) {
            return function () {
              v.y += n;
              s.bad = null;
            };
          };
          ui.mover(
            [
              ['↓', 'Point lower', go(-t.by), v.y - t.by < t.grid.y[0]],
              ['↑', 'Point higher', go(t.by), v.y + t.by > t.grid.y[1]],
            ],
            '(' + num(x) + ', ' + num(v.y) + ')',
          );
          ui.button('Put the point here', function () {
            s.bad = v.y === y(x) ? null : 0;
            if (s.bad === null) v.n += 1;
          });
          if (s.bad !== null)
            ui.say(
              'Work out ' +
                sum(t, x) +
                ' first. The red point is ' +
                (v.y < y(x) ? 'too low.' : 'too high.'),
              'bad',
            );
          return undefined;
        },
      },
      base,
    );
  }

  /** Tap the points that fit: tasks [{ q, grid, pts: [[x, y, reason]], line: { m, c } or { pts }, ok }]: '' fits. */
  function pickStep(base, d) {
    return Object.assign(
      {
        start: start(d, function () {
          return [];
        }),
        draw: function (ui, s) {
          var t = d[s.at];
          var on = s.v[s.at];
          var ok = function (k) {
            return (
              s.v[k].length ===
              d[k].pts.filter(function (p) {
                return !p[2];
              }).length
            );
          };
          head(ui, s, d, ok, 'Line');
          var done = ok(s.at);
          var name = function (p) {
            return '(' + num(p[0]) + ', ' + num(p[1]) + ')';
          };
          var dots = on.map(function (i) {
            return [t.pts[i][0], t.pts[i][1], '', 'blue'];
          });
          if (s.bad !== null) dots.push([t.pts[s.bad][0], t.pts[s.bad][1], '', 'red']);
          show(
            ui,
            graph(Object.assign({}, t.grid, { dots: dots, lines: done ? [t.line] : [] })),
            'Grid with ' + on.length + ' points',
          );
          ui.board(
            t.pts.map(function (p, i) {
              var had = on.indexOf(i) >= 0;
              return {
                t: name(p),
                cls: 'word' + (had ? ' good' : s.bad === i ? ' bad' : ''),
                off: had || done,
                tap: function () {
                  s.bad = p[2] ? i : null;
                  if (!p[2]) on.push(i);
                },
              };
            }),
            3,
            'act',
          );
          if (done) return Lab.finish(ui, s, d.length, ok, t.ok, 'line');
          if (s.bad !== null) ui.say(t.pts[s.bad][2], 'bad');
          return undefined;
        },
      },
      base,
    );
  }

  /**
   * Go across, then up or down, from A to B: tasks [{ q, grid, a, b, dx, dy: one tap, xu, yu: units, more: other
   * lines, tiles: [[words, reason]], ok }].
   */
  function climbStep(base, d) {
    return Object.assign(
      {
        start: start(d, function () {
          return { x: 0, y: 0, done: false };
        }),
        draw: function (ui, s) {
          var t = d[s.at];
          var v = s.v[s.at];
          var dx = t.dx || 1;
          var dy = t.dy || 1;
          var ok = function (k) {
            return s.v[k].done;
          };
          head(ui, s, d, ok, 'Line');
          var P = [t.a[0] + v.x * dx, t.a[1] + v.y * dy];
          var there = P[0] === t.b[0] && P[1] === t.b[1];
          var xu = t.xu ? ' ' + t.xu : '';
          var yu = t.yu ? ' ' + t.yu : '';
          ui.eq(
            'Across: ' +
              num(v.x * dx) +
              (v.x * dx === 1 ? xu.replace(/s$/, '') : xu) +
              '\n' +
              (v.y < 0 ? 'Down: ' : 'Up: ') +
              num(Math.abs(v.y * dy)) +
              yu,
          );
          var G = graph(
            Object.assign({}, t.grid, {
              lines: t.more || [{ pts: [t.a, t.b] }],
              dots: [
                [t.a[0], t.a[1], 'A', 'ink', t.b[1] > t.a[1]],
                [t.b[0], t.b[1], 'B'],
              ],
            }),
          );
          var legs = [t.a, [P[0], t.a[1]], P].map(G.at);
          G.m +=
            path(legs.slice(0, 2), C.deep) + path(legs.slice(1), C.green) + dot(legs[2], C.red, 6);
          show(ui, G, 'A line from A to B, and a way across and up');
          if (v.done) return Lab.finish(ui, s, d.length, ok, t.ok, 'line');
          if (there) {
            ui.line(t.ask || 'What is the gradient?');
            choose(ui, s, t.tiles, 1, function () {
              v.done = true;
            });
            return undefined;
          }
          ui.line('Go from A to B: first across, then up or down.');
          var go = function (x, y) {
            return function () {
              v.x += x;
              v.y += y;
            };
          };
          ui.mover(
            [
              ['←', 'Back', go(-1, 0), v.x === 0],
              ['→', 'Across', go(1, 0), P[0] + dx > t.grid.x[1]],
              ['↓', 'Down', go(0, -1), P[1] - dy < t.grid.y[0]],
              ['↑', 'Up', go(0, 1), P[1] + dy > t.grid.y[1]],
            ],
            '',
          );
          return undefined;
        },
      },
      base,
    );
  }

  /**
   * Turn and lift a line: tasks [{ q, grid, from: [m, c], want: [m, c], by: [one tap of m, of c], goal: true to show
   * the line that is wanted, more: other lines, dots, letters: [x, y], ok }].
   */
  function lineStep(base, d) {
    return Object.assign(
      {
        start: start(d, function (t) {
          return t.from.slice();
        }),
        draw: function (ui, s) {
          var t = d[s.at];
          var v = s.v[s.at];
          var by = t.by || [1, 1];
          var L = t.letters || ['x', 'y'];
          var ok = function (k) {
            return s.v[k][0] === d[k].want[0] && s.v[k][1] === d[k].want[1];
          };
          head(ui, s, d, ok, 'Line');
          ui.eq('*' + L[1] + '* = ' + rule(v[0], v[1], L[0]));
          var lines = (t.more || []).concat(
            t.goal ? [{ m: t.want[0], c: t.want[1], look: 'red', dash: true }] : [],
          );
          lines = lines.concat([{ m: v[0], c: v[1], look: ok(s.at) ? 'green' : 'blue' }]);
          show(
            ui,
            graph(
              Object.assign({}, t.grid, {
                lines: lines,
                dots: (t.dots || []).concat([[0, v[1], '', 'deep']]),
              }),
            ),
            'The line ' + rule(v[0], v[1], L[0]).replace(/\*/g, ''),
          );
          if (ok(s.at)) return Lab.finish(ui, s, d.length, ok, t.ok, 'line');
          var go = function (k, n) {
            return function () {
              v[k] = tidy(v[k] + n);
            };
          };
          var most = t.most || [4, 4];
          ui.mover(
            [
              ['−', 'Gradient less', go(0, -by[0]), v[0] - by[0] < -most[0] * by[0]],
              ['+', 'Gradient more', go(0, by[0]), v[0] + by[0] > most[0] * by[0]],
            ],
            'Gradient',
          );
          ui.mover(
            [
              ['−', 'Line lower', go(1, -by[1]), v[1] - by[1] < t.grid.y[0]],
              ['+', 'Line higher', go(1, by[1]), v[1] + by[1] > t.grid.y[1]],
            ],
            'Lift',
          );
          return undefined;
        },
      },
      base,
    );
  }

  /** Ride along the graph: tasks [{ q, graph, by, from, want: x, xu, yu: units, no: after a wrong place, ok }]. */
  function rideStep(base, d) {
    return Object.assign(
      {
        start: start(d, function (t) {
          return { x: t.from || 0, done: false };
        }),
        draw: function (ui, s) {
          var t = d[s.at];
          var v = s.v[s.at];
          var ok = function (k) {
            return s.v[k].done;
          };
          head(ui, s, d, ok, 'Graph');
          var g = t.graph;
          var seen = g.lines
            .map(function (l, i) {
              return [height(l, v.x), l.name, LOOKS[i]];
            })
            .filter(function (r) {
              return r[0] !== null;
            });
          ui.eq(
            (g.xn ? g.xn + ': ' : '*x* = ') +
              (g.xl ? g.xl[Math.round((v.x - g.x[0]) / g.x[2])] : num(v.x)),
          );
          show(
            ui,
            graph(
              Object.assign({}, g, {
                guide: seen.length === 1 ? [v.x, seen[0][0]] : null,
                dots: seen.map(function (r) {
                  return [v.x, r[0], '', 'ink'];
                }),
              }),
            ),
            'A graph with a point on it',
          );
          ui.line(
            seen
              .map(function (r) {
                return (r[1] ? r[1] + ': ' : 'Height: ') + num(r[0]) + (t.yu ? ' ' + t.yu : '');
              })
              .join(', '),
          );
          if (v.done) return Lab.finish(ui, s, d.length, ok, t.ok, 'graph');
          var go = function (n) {
            return function () {
              v.x = tidy(v.x + n);
              s.bad = null;
            };
          };
          ui.mover(
            [
              ['←', 'Back along the graph', go(-t.by), v.x - t.by < g.x[0]],
              ['→', 'On along the graph', go(t.by), v.x + t.by > g.x[1]],
            ],
            'Ride',
          );
          ui.button('It is here', function () {
            s.bad = v.x === t.want ? null : 0;
            if (s.bad === null) v.done = true;
          });
          if (s.bad !== null) ui.say(t.no, 'bad');
          return undefined;
        },
      },
      base,
    );
  }

  /** Fill a jar cup by cup: tasks [{ q, w: [[width, height]] from the bottom, cups, tiles: [[words, reason]], ok }]. */
  function pourStep(base, d) {
    return Object.assign(
      {
        start: start(d, function () {
          return { said: false, n: 0 };
        }),
        draw: function (ui, s) {
          var t = d[s.at];
          var v = s.v[s.at];
          var ok = function (k) {
            return s.v[k].said && s.v[k].n === d[k].cups;
          };
          head(ui, s, d, ok, 'Glass');
          var cup = size(t.w) / t.cups;
          var tall = level(t.w, size(t.w));
          var m = vessel(t.w, 78, 136, level(t.w, v.n * cup));
          m += '<path d="M178 20V136H346" fill="none" stroke="' + C.ink + '" stroke-width="1.6"/>';
          var pts = [];
          for (var i = 0; i <= v.n; i += 1)
            pts.push([178 + (i / t.cups) * 156, 136 - (level(t.w, i * cup) / tall) * 104]);
          if (v.n) m += path(pts, C.blue);
          pts.forEach(function (p) {
            m += dot(p, C.deep, 4);
          });
          m +=
            word(182, 14, 'Height of the water', C.mute, 12, 'start') +
            word(346, 154, 'Cups', C.mute, 12, 'end');
          ui.eq(v.n + ' of ' + t.cups + ' cups');
          ui.scene(162, m, 'A glass with ' + v.n + ' cups of water, and the graph of its height');
          if (ok(s.at)) return Lab.finish(ui, s, d.length, ok, t.ok, 'glass');
          if (!v.said) {
            ui.line('Think first: which graph will come?');
            choose(ui, s, t.tiles, 1, function () {
              v.said = true;
            });
            return undefined;
          }
          ui.line('Now fill the glass.');
          ui.button('Pour a cup', function () {
            v.n += 1;
          });
          return undefined;
        },
      },
      base,
    );
  }
  return {
    pictures: pictures,
    plotStep: plotStep,
    pickStep: pickStep,
    climbStep: climbStep,
    lineStep: lineStep,
    rideStep: rideStep,
    pourStep: pourStep,
  };
})();
