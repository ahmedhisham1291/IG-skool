/* The builds part of the plain lab kit (docs/adr/0156): a line that turns through one or two others, an exterior angle
   that grows, points with equal distances, compass arcs that meet. Written on top of the angles part. Marker
   "lab-kit: with angles builds". */
var Builds = (function () {
  'use strict';
  var C = Lab.C;
  var num = Lab.num;
  var RAD = Math.PI / 180;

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
  function fig(ui, o, label) {
    Angles.pictures.fig(ui, [o, label]);
  }
  function far(g, r, from) {
    return [from[0] + r * Math.cos(g * RAD), from[1] + r * Math.sin(g * RAD)];
  }
  function one(n) {
    return Math.round(n * 10) / 10;
  }

  /**
   * A line that turns through one line, or through two parallel ones: tasks [{ q, start, want, by, two: true for
   * parallel lines, ok }]. Equal angles have the same colour.
   */
  function swingStep(base, d) {
    return Object.assign(
      {
        start: start(d, function (t) {
          return t.start;
        }),
        draw: function (ui, s) {
          var t = d[s.at];
          var g = s.v[s.at];
          var ok = function (k) {
            return s.v[k] === d[k].want;
          };
          head(ui, s, d, ok, 'Drawing');
          var tall = t.two ? 2.6 : 0;
          var A = [0, 0];
          var B = [tall / Math.tan(g * RAD), tall];
          var p = {
            A: A,
            B: B,
            L: [-4, 0],
            R: [4, 0],
            M: [-4, tall],
            N: [4, tall],
            S: far(g + 180, t.two ? 1.5 : 2.2, A),
            T: far(g, t.two ? 1.5 : 2.2, B),
          };
          var arcs = [];
          var all = function (z, left, right, down, up) {
            arcs.push(
              [right, z, up, g + '°', 'blue'],
              [up, z, left, 180 - g + '°', 'gold'],
              [left, z, down, g + '°', 'blue'],
              [down, z, right, 180 - g + '°', 'gold'],
            );
          };
          all('A', 'L', 'R', 'S', 'T');
          if (t.two) all('B', 'M', 'N', 'S', 'T');
          var lines = [
            ['L', 'R'],
            ['S', 'T', 'new'],
          ];
          if (t.two) lines.push(['M', 'N']);
          fig(
            ui,
            {
              p: p,
              lines: lines,
              arcs: arcs,
              par: t.two
                ? [
                    ['A', 'R'],
                    ['B', 'N'],
                  ]
                : [],
            },
            'The turning line makes angles of ' + g + ' and ' + (180 - g) + ' degrees',
          );
          ui.metrics([
            ['Blue', g + '°', t.two ? '4 equal angles' : '2 equal angles', 'blue'],
            ['Gold', 180 - g + '°', '180° − ' + g + '°', 'gold'],
          ]);
          if (ok(s.at)) return Lab.finish(ui, s, d.length, ok, t.ok, 'drawing');
          ui.mover(
            [
              [
                '−',
                'Turn down',
                function () {
                  s.v[s.at] -= t.by;
                },
                g - t.by < 40,
              ],
              [
                '+',
                'Turn up',
                function () {
                  s.v[s.at] += t.by;
                },
                g + t.by > 140,
              ],
            ],
            'Blue: ' + g + '°',
          );
          return undefined;
        },
      },
      base,
    );
  }

  /**
   * A triangle with an exterior angle at B: tasks [{ q, a, c: the two far angles at the start, want: the exterior angle,
   * equal: true when both must be equal, lock: true when A stays, by, ok }].
   */
  function outerStep(base, d) {
    return Object.assign(
      {
        start: start(d, function (t) {
          return [t.a, t.c];
        }),
        draw: function (ui, s) {
          var t = d[s.at];
          var v = s.v[s.at];
          var ok = function (k) {
            var w = s.v[k];
            return w[0] + w[1] === d[k].want && (!d[k].equal || w[0] === w[1]);
          };
          head(ui, s, d, ok, 'Triangle');
          var out = v[0] + v[1];
          var inside = 180 - out;
          // Sides by the sine rule, the base is 5 long.
          var AC = (5 * Math.sin(inside * RAD)) / Math.sin(v[1] * RAD);
          var p = { A: [0, 0], B: [5, 0], C: far(v[0], AC, [0, 0]), D: [7.6, 0] };
          fig(
            ui,
            {
              p: p,
              shapes: ['ABC'],
              lines: [['B', 'D']],
              names: 'ABC',
              arcs: [
                ['B', 'A', 'C', v[0] + '°', 'blue'],
                ['A', 'C', 'B', v[1] + '°', 'gold'],
                ['D', 'B', 'C', out + '°', 'red'],
              ],
            },
            'A triangle with an exterior angle of ' + out + ' degrees',
          );
          ui.metrics([
            ['Exterior angle', out + '°', v[0] + '° + ' + v[1] + '°', ok(s.at) ? 'ok' : 'gold'],
            ['Next to it, inside', inside + '°', '180° − ' + out + '°', 'blue'],
          ]);
          if (ok(s.at)) return Lab.finish(ui, s, d.length, ok, t.ok, 'triangle');
          var move = function (i, name) {
            ui.mover(
              [
                [
                  '−',
                  'Less: ' + name,
                  function () {
                    v[i] -= t.by;
                  },
                  v[i] - t.by < 25,
                ],
                [
                  '+',
                  'More: ' + name,
                  function () {
                    v[i] += t.by;
                  },
                  out + t.by > 145 || v[i] + t.by > 110,
                ],
              ],
              'Angle ' + name + ': ' + v[i] + '°',
            );
          };
          if (!t.lock) move(0, 'A');
          move(1, 'C');
          return undefined;
        },
      },
      base,
    );
  }

  /** How far is P from the two things of a task: two points, or the two arms of an angle with the corner O. */
  function gaps(t, P) {
    if (t.a)
      return [t.a, t.b].map(function (q) {
        return Math.hypot(P[0] - q[0], P[1] - q[1]);
      });
    return t.arms.map(function (w) {
      return Math.abs(w[0] * (P[1] - t.o[1]) - w[1] * (P[0] - t.o[0])) / Math.hypot(w[0], w[1]);
    });
  }
  /**
   * Points with equal distances: tasks [{ q, size: [wide, high], from: [x, y], a, b: two points, or o, arms: [[x, y],
   * [x, y]]: the arms of an angle, need, ok }]. A child moves P over the grid and keeps the points that are equally far.
   */
  function equalStep(base, d) {
    return Object.assign(
      {
        start: start(d, function (t) {
          return { p: t.from.slice(), kept: [] };
        }),
        draw: function (ui, s) {
          var t = d[s.at];
          var v = s.v[s.at];
          var ok = function (k) {
            return s.v[k].kept.length === d[k].need;
          };
          head(ui, s, d, ok, 'Drawing');
          var u = Math.min(300 / t.size[0], 190 / t.size[1]);
          var left = 180 - (t.size[0] * u) / 2;
          var low = 14 + t.size[1] * u;
          var at = function (q) {
            return [one(left + q[0] * u), one(low - q[1] * u)];
          };
          var line = function (a, b, colour, wide, dash) {
            var x = at(a);
            var y = at(b);
            return (
              '<path d="M' +
              x.join(' ') +
              'L' +
              y.join(' ') +
              '" stroke="' +
              colour +
              '" stroke-width="' +
              wide +
              '"' +
              (dash ? ' stroke-dasharray="5 4"' : '') +
              '/>'
            );
          };
          var m = '';
          for (var x = 0; x <= t.size[0]; x += 1) m += line([x, 0], [x, t.size[1]], C.line, 1);
          for (var y = 0; y <= t.size[1]; y += 1) m += line([0, y], [t.size[0], y], C.line, 1);
          var spot = function (q, name, colour) {
            var z = at(q);
            return (
              '<circle cx="' +
              z[0] +
              '" cy="' +
              z[1] +
              '" r="5" fill="' +
              colour +
              '"/>' +
              (name ? Lab.word(z[0] + 12, z[1] - 8, name, C.ink, 15) : '')
            );
          };
          // How far an arm can go inside the grid.
          var reach = function (w) {
            var k = Math.min(
              w[0] > 0 ? (t.size[0] - t.o[0]) / w[0] : 99,
              w[1] > 0 ? (t.size[1] - t.o[1]) / w[1] : 99,
            );
            return [t.o[0] + w[0] * k, t.o[1] + w[1] * k];
          };
          if (t.a) m += line(t.a, t.b, C.ink, 2) + spot(t.a, 'A', C.ink) + spot(t.b, 'B', C.ink);
          else
            t.arms.forEach(function (w) {
              m += line(t.o, reach(w), C.ink, 2);
            });
          var done = ok(s.at);
          var g = gaps(t, v.p);
          if (done) m += line(t.ends[0], t.ends[1], C.blue, 2.4);
          else if (t.a) m += line(v.p, t.a, C.gold, 1.6, true) + line(v.p, t.b, C.gold, 1.6, true);
          v.kept.forEach(function (q) {
            m += spot(q, '', C.blue);
          });
          if (!done) m += spot(v.p, 'P', C.red);
          ui.scene(low + 14, m, 'P is ' + num(one(g[0])) + ' and ' + num(one(g[1])) + ' away');
          if (done) return Lab.finish(ui, s, d.length, ok, t.ok, 'drawing');
          var names = t.a ? ['From P to A', 'From P to B'] : ['To one arm', 'To the other arm'];
          ui.metrics(
            names.map(function (n, i) {
              return [n, num(one(g[i])), 'units', i ? 'gold' : 'blue'];
            }),
          );
          var go = function (dx, dy) {
            return function () {
              v.p = [v.p[0] + dx, v.p[1] + dy];
              s.bad = null;
            };
          };
          ui.mover(
            [
              ['←', 'Left', go(-1, 0), v.p[0] <= 0],
              ['→', 'Right', go(1, 0), v.p[0] >= t.size[0]],
              ['↓', 'Down', go(0, -1), v.p[1] <= 0],
              ['↑', 'Up', go(0, 1), v.p[1] >= t.size[1]],
            ],
            '',
          );
          ui.button('Keep this point', function () {
            var had = v.kept.some(function (q) {
              return q[0] === v.p[0] && q[1] === v.p[1];
            });
            s.bad =
              Math.abs(g[0] - g[1]) > 1e-9
                ? 'Here the two distances are different.'
                : g[0] < 1e-9
                  ? 'This is the corner itself. Look for other points.'
                  : had
                    ? 'You have this point already.'
                    : null;
            if (s.bad === null) v.kept.push(v.p.slice());
          });
          if (s.bad !== null) ui.say(s.bad, 'bad');
          else ui.say(t.need - v.kept.length + ' points to find.', '');
          return undefined;
        },
      },
      base,
    );
  }

  /** The third corner for a base and two compass widths, or null when the arcs do not meet. */
  function corner(t, r) {
    if (t.right) return r > t.ab ? [0, Math.sqrt(r * r - t.ab * t.ab)] : null;
    if (r >= t.ab + t.ac || r + t.ac <= t.ab || t.ac + t.ab <= r || Math.abs(t.ac - r) >= t.ab)
      return null;
    var x = (t.ab * t.ab + t.ac * t.ac - r * r) / (2 * t.ab);
    return [x, Math.sqrt(t.ac * t.ac - x * x)];
  }
  /**
   * Compasses on a base: tasks [{ q, ab, ac, start: the width at B, high: the third side that is wanted (with right), ok
   * }]: the child opens the compasses at B until the arcs meet. With `right` there is a right angle at A, and the arc
   * from B must reach the line that goes up from A.
   */
  function armsStep(base, d) {
    var fits = function (t, r) {
      var z = corner(t, r);
      return !!z && (!t.high || Math.abs(z[1] - t.high) < 1e-9);
    };
    return Object.assign(
      {
        start: start(d, function (t) {
          return { r: t.start, done: false };
        }),
        draw: function (ui, s) {
          var t = d[s.at];
          var v = s.v[s.at];
          var ok = function (k) {
            return s.v[k].done;
          };
          head(ui, s, d, ok, 'Triangle');
          var z = corner(t, v.r);
          var top = t.right ? t.high || t.ab : t.ac;
          var p = { A: [0, 0], B: [t.ab, 0] };
          var o = {
            p: p,
            lines: [['A', 'B']],
            sweeps: [],
            arcs: [],
            names: 'AB',
            dots: 'AB',
            high: 170,
          };
          // The frame keeps its size while the compasses open.
          p.E = [-1, top + 1];
          p.F = [t.ab + 1, 0];
          if (t.right) {
            p.G = [0, top + 1];
            o.lines.push(['A', 'G', 'dash']);
            o.arcs.push(['B', 'A', 'G', '90']);
          } else o.sweeps.push(['A', t.ac, 0, 130, 'blue']);
          var room = Math.min(1, (top + 1) / v.r);
          var least = Math.asin(room) / RAD;
          o.sweeps.push(['B', v.r, v.r > top + 1 ? 180 - least : 70, 180, 'red']);
          if (z) {
            p.C = z;
            o.names += 'C';
            o.lines.push(['A', 'C', 'new'], ['B', 'C', 'new']);
          }
          fig(ui, o, z ? 'The arcs meet at C' : 'The arcs do not meet');
          ui.metrics([
            t.right
              ? [
                  'A to C',
                  z ? num(one(z[1])) + ' cm' : '–',
                  z ? 'measured' : 'no corner C yet',
                  'blue',
                ]
              : ['A to C', num(t.ac) + ' cm', 'stays', 'blue'],
            ['B to C', num(v.r) + ' cm', z ? 'the arcs meet' : 'the arcs do not meet', 'gold'],
          ]);
          if (ok(s.at)) return Lab.finish(ui, s, d.length, ok, t.ok, 'triangle');
          ui.mover(
            [
              [
                '−',
                'Close the compasses',
                function () {
                  v.r -= 1;
                  s.bad = null;
                },
                v.r <= 1,
              ],
              [
                '+',
                'Open the compasses',
                function () {
                  v.r += 1;
                  s.bad = null;
                },
                v.r >= t.ab + top + 3,
              ],
            ],
            'Width at B: ' + v.r + ' cm',
          );
          ui.button('Draw this triangle', function () {
            if (fits(t, v.r)) v.done = true;
            else
              s.bad = z
                ? 'This is a triangle, but not the one you need: look at A to C.'
                : 'The arcs do not meet, so there is no corner C.';
          });
          if (s.bad !== null) ui.say(s.bad, 'bad');
          return undefined;
        },
      },
      base,
    );
  }
  return {
    pictures: Angles.pictures,
    swingStep: swingStep,
    outerStep: outerStep,
    equalStep: equalStep,
    armsStep: armsStep,
  };
})();
