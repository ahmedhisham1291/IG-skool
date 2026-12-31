/* The angles part of the plain lab kit (docs/adr/0156): drawings with real angles, polygons, constructions with ruler
   and compasses, and Pythagoras. Marker "lab-kit: with angles". */
var Angles = (function () {
  'use strict';
  var C = Lab.C;
  var word = Lab.word;
  var num = Lab.num;
  var FILL = { blue: '#e4eef8', gold: '#f0dfba', green: '#cfe8d8', none: 'none' };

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
  function zero() {
    return 0;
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
  function next(s) {
    return function () {
      s.v[s.at] += 1;
    };
  }
  function line(a, b, colour, width, dash) {
    return (
      '<path d="M' +
      f1(a[0]) +
      ' ' +
      f1(a[1]) +
      'L' +
      f1(b[0]) +
      ' ' +
      f1(b[1]) +
      '" fill="none" stroke="' +
      colour +
      '" stroke-width="' +
      width +
      '"' +
      (dash ? ' stroke-dasharray="' + dash + '"' : '') +
      '/>'
    );
  }
  function shape(pts, fill, width) {
    return (
      '<path d="M' +
      pts
        .map(function (p) {
          return f1(p[0]) + ' ' + f1(p[1]);
        })
        .join('L') +
      'Z" fill="' +
      fill +
      '" stroke="' +
      C.ink +
      '" stroke-width="' +
      (width || 1.8) +
      '" stroke-linejoin="round"/>'
    );
  }

  /**
   * A drawing with real lengths and angles, y up: { p: { A: [x, y] }, shapes: ['ABC'], lines: [['A', 'B', 'dash']],
   * arcs: [['B', 'A', 'C', words, colour]] for the angle at A (words '90' is a small square), sides: [['A', 'B',
   * words]], names: 'ABC', same: [['A', 'B']] for equal sides, par: [['A', 'B']] for parallel lines, circles: [['O',
   * r]], sweeps: [['O', r, from, to]] for compass arcs in degrees, dots: 'AB', big: words are written larger,
   * high }.
   */
  function fig(o) {
    var list = Object.keys(o.p).map(function (k) {
      return o.p[k];
    });
    (o.circles || []).forEach(function (c) {
      list.push(
        [o.p[c[0]][0] - c[1], o.p[c[0]][1] - c[1]],
        [o.p[c[0]][0] + c[1], o.p[c[0]][1] + c[1]],
      );
    });
    var xs = list.map(function (p) {
      return p[0];
    });
    var ys = list.map(function (p) {
      return p[1];
    });
    var lo = [Math.min.apply(null, xs), Math.min.apply(null, ys)];
    var hi = [Math.max.apply(null, xs), Math.max.apply(null, ys)];
    var high = o.high || 150;
    var u = Math.min((o.sides ? 220 : 270) / (hi[0] - lo[0]), high / (hi[1] - lo[1]));
    var tall = (hi[1] - lo[1]) * u;
    var left = 180 - ((hi[0] - lo[0]) * u) / 2;
    var at = function (k) {
      var p = o.p[k];
      return [left + (p[0] - lo[0]) * u, 24 + tall - (p[1] - lo[1]) * u];
    };
    var m = '';
    (o.shapes || []).forEach(function (t) {
      m += shape(t.split('').map(at), FILL.blue);
    });
    (o.circles || []).forEach(function (c) {
      var z = at(c[0]);
      m +=
        '<circle cx="' +
        f1(z[0]) +
        '" cy="' +
        f1(z[1]) +
        '" r="' +
        f1(c[1] * u) +
        '" fill="none" stroke="' +
        C.ink +
        '" stroke-width="1.6"/>';
    });
    (o.sweeps || []).forEach(function (c) {
      var z = at(c[0]);
      var r = c[1] * u;
      var end = function (g) {
        return (
          f1(z[0] + r * Math.cos((g * Math.PI) / 180)) +
          ' ' +
          f1(z[1] - r * Math.sin((g * Math.PI) / 180))
        );
      };
      m +=
        '<path d="M' +
        end(c[2]) +
        'A' +
        f1(r) +
        ' ' +
        f1(r) +
        ' 0 ' +
        (c[3] - c[2] > 180 ? 1 : 0) +
        ' 0 ' +
        end(c[3]) +
        '" fill="none" stroke="' +
        C[c[4] || 'deep'] +
        '" stroke-width="1.8"/>';
    });
    (o.lines || []).forEach(function (l) {
      m += line(
        at(l[0]),
        at(l[1]),
        l[2] === 'new' ? C.blue : C.ink,
        l[2] === 'new' ? 2.4 : 1.8,
        l[2] === 'dash' ? '5 4' : '',
      );
    });
    var middle = function (l) {
      var a = at(l[0]);
      var b = at(l[1]);
      var w = Math.sqrt(Math.pow(b[0] - a[0], 2) + Math.pow(b[1] - a[1], 2));
      return {
        x: (a[0] + b[0]) / 2,
        y: (a[1] + b[1]) / 2,
        dx: (b[0] - a[0]) / w,
        dy: (b[1] - a[1]) / w,
      };
    };
    (o.same || []).forEach(function (l) {
      var c = middle(l);
      m += line([c.x - c.dy * 5, c.y + c.dx * 5], [c.x + c.dy * 5, c.y - c.dx * 5], C.ink, 1.8);
    });
    (o.par || []).forEach(function (l) {
      var c = middle(l);
      m +=
        '<path d="M' +
        f1(c.x - c.dx * 5 - c.dy * 5) +
        ' ' +
        f1(c.y - c.dy * 5 + c.dx * 5) +
        'L' +
        f1(c.x + c.dx * 3) +
        ' ' +
        f1(c.y + c.dy * 3) +
        'L' +
        f1(c.x - c.dx * 5 + c.dy * 5) +
        ' ' +
        f1(c.y - c.dy * 5 - c.dx * 5) +
        '" fill="none" stroke="' +
        C.ink +
        '" stroke-width="1.8"/>';
    });
    (o.arcs || []).forEach(function (g) {
      if (!g[3]) return;
      var z = at(g[1]);
      var from = at(g[0]);
      var to = at(g[2]);
      var a = Math.atan2(z[1] - from[1], from[0] - z[0]);
      var b = Math.atan2(z[1] - to[1], to[0] - z[0]);
      // Anticlockwise from the first arm to the second one.
      while (b <= a) b += 2 * Math.PI;
      var wide = b - a;
      var colour = C[g[4] || 'deep'];
      var P = function (r, t) {
        return [z[0] + r * Math.cos(t), z[1] - r * Math.sin(t)];
      };
      if (g[3] === '90') {
        var k = [P(11, a), P(15.5, a + wide / 2), P(11, b)];
        m +=
          '<path d="M' +
          k
            .map(function (p) {
              return f1(p[0]) + ' ' + f1(p[1]);
            })
            .join('L') +
          '" fill="none" stroke="' +
          colour +
          '" stroke-width="1.6"/>';
        return;
      }
      var r = wide < 0.7 ? 34 : 20;
      var s = P(r, a);
      var e = P(r, b);
      m +=
        '<path d="M' +
        f1(s[0]) +
        ' ' +
        f1(s[1]) +
        'A' +
        r +
        ' ' +
        r +
        ' 0 ' +
        (wide > Math.PI ? 1 : 0) +
        ' 0 ' +
        f1(e[0]) +
        ' ' +
        f1(e[1]) +
        '" fill="none" stroke="' +
        colour +
        '" stroke-width="1.8"/>';
      var out = r + (g[3].length > 3 ? 17 : 13) + (wide < 0.7 ? 6 : 0);
      var w = P(out, a + wide / 2);
      m += word(f1(w[0]), f1(w[1] + 5), g[3], colour, 14);
    });
    var heart = [0, 0];
    list.forEach(function (p) {
      heart[0] += p[0] / list.length;
      heart[1] += p[1] / list.length;
    });
    var core = [left + (heart[0] - lo[0]) * u, 24 + tall - (heart[1] - lo[1]) * u];
    (o.sides || []).forEach(function (l) {
      var c = middle(l);
      var nx = -c.dy;
      var ny = c.dx;
      // Written on the side that looks away from the middle of the drawing.
      if ((core[0] - c.x) * nx + (core[1] - c.y) * ny > 0) {
        nx = -nx;
        ny = -ny;
      }
      m += word(
        f1(c.x + nx * 11),
        f1(c.y + ny * 13 + 5),
        l[2],
        C.blue,
        14,
        nx > 0.5 ? 'start' : nx < -0.5 ? 'end' : 'middle',
      );
    });
    (o.dots || '').split('').forEach(function (k) {
      m +=
        '<circle cx="' +
        f1(at(k)[0]) +
        '" cy="' +
        f1(at(k)[1]) +
        '" r="3.4" fill="' +
        C.ink +
        '"/>';
    });
    (o.names || '').split('').forEach(function (k) {
      var z = at(k);
      var away = [z[0] - core[0], z[1] - core[1]];
      var w = Math.sqrt(away[0] * away[0] + away[1] * away[1]) || 1;
      m += word(f1(z[0] + (away[0] / w) * 13), f1(z[1] + (away[1] / w) * 13 + 5), k, C.ink, 15);
    });
    return { m: m, h: Math.round(tall + 50) };
  }
  function show(ui, o, label) {
    var c = fig(o);
    ui.scene(c.h, c.m, label);
  }
  var pictures = {
    table: Lab.table,
    fig: function (ui, a) {
      show(ui, a[0], a[1] || 'Drawing with angles');
    },
  };

  /**
   * One angle after another: tasks [{ q, fig, asks: [{ arc: which one, tiles: [[words, reason]], got: words }], ok }].
   * The angle that is asked for is blue.
   */
  function chaseStep(base, d) {
    return Object.assign(
      {
        start: start(d, zero),
        draw: function (ui, s) {
          var t = d[s.at];
          var n = s.v[s.at];
          var ok = function (k) {
            return s.v[k] === d[k].asks.length;
          };
          head(ui, s, d, ok, 'Drawing');
          var o = Object.assign({}, t.fig, {
            arcs: t.fig.arcs.map(function (g, i) {
              var c = g.slice();
              t.asks.forEach(function (a, k) {
                if (a.arc !== i) return;
                if (k < n) c[3] = a.got;
                c[4] = k < n ? 'green' : k === n ? 'blue' : 'mute';
              });
              return c;
            }),
          });
          show(ui, o, 'Drawing, ' + n + ' of ' + t.asks.length + ' angles found');
          if (ok(s.at)) return Lab.finish(ui, s, d.length, ok, t.ok, 'drawing');
          choose(ui, s, t.asks[n].tiles, 1, next(s));
          return undefined;
        },
      },
      base,
    );
  }

  /** The corners of a regular polygon in the scene. */
  function regular(n, cx, cy, r) {
    var pts = [];
    for (var i = 0; i < n; i += 1) {
      var g = -Math.PI / 2 + Math.PI / n + (2 * Math.PI * i) / n;
      pts.push([cx + r * Math.cos(g), cy - r * Math.sin(g)]);
    }
    return pts;
  }
  function sides(ui, s, t, most) {
    ui.mover(
      [
        [
          '−',
          'One side less',
          function () {
            s.v[s.at] -= 1;
          },
          s.v[s.at] === 3,
        ],
        [
          '+',
          'One side more',
          function () {
            s.v[s.at] += 1;
          },
          s.v[s.at] === most,
        ],
      ],
      s.v[s.at] + ' sides',
    );
  }
  /** A polygon cut into triangles from one corner: tasks [{ q, want: sides, each: true for one angle, start, ok }]. */
  function cutStep(base, d) {
    return Object.assign(
      {
        start: start(d, function (t) {
          return t.start;
        }),
        draw: function (ui, s) {
          var t = d[s.at];
          var n = s.v[s.at];
          var ok = function (k) {
            return s.v[k] === d[k].want;
          };
          head(ui, s, d, ok, 'Polygon');
          var sum = (n - 2) * 180;
          ui.eq(
            n -
              2 +
              ' × 180° = ' +
              num(sum) +
              '°' +
              (t.each
                ? '\n' + num(sum) + '° ÷ ' + n + ' = ' + num(Math.round((sum / n) * 10) / 10) + '°'
                : ''),
          );
          var pts = regular(n, 180, 80, 70);
          var m = shape(pts, FILL.blue);
          for (var i = 2; i < n - 1; i += 1) m += line(pts[0], pts[i], C.blue, 1.6);
          m +=
            '<circle cx="' +
            f1(pts[0][0]) +
            '" cy="' +
            f1(pts[0][1]) +
            '" r="4" fill="' +
            C.deep +
            '"/>';
          ui.scene(160, m, 'Polygon with ' + n + ' sides cut into ' + (n - 2) + ' triangles');
          if (ok(s.at)) return Lab.finish(ui, s, d.length, ok, t.ok, 'polygon');
          sides(ui, s, t, 12);
          return undefined;
        },
      },
      base,
    );
  }
  /** The outside angles of a regular polygon: tasks [{ q, want: sides, inside: true shows the inside angle, start, most, ok }]. */
  function turnStep(base, d) {
    return Object.assign(
      {
        start: start(d, function (t) {
          return t.start;
        }),
        draw: function (ui, s) {
          var t = d[s.at];
          var n = s.v[s.at];
          var ok = function (k) {
            return s.v[k] === d[k].want;
          };
          head(ui, s, d, ok, 'Polygon');
          var turn = Math.round((360 / n) * 10) / 10;
          ui.eq(
            '360° ÷ ' +
              n +
              ' = ' +
              num(turn) +
              '°' +
              (t.inside ? '\n180° − ' + num(turn) + '° = ' + num(tidy(180 - turn)) + '°' : ''),
          );
          var pts = regular(n, 180, 92, 62);
          var m = shape(pts, FILL.blue);
          pts.forEach(function (p, i) {
            // Walk from the corner before to this one and a little further, then turn.
            var q = pts[(i + n - 1) % n];
            var w = Math.sqrt(Math.pow(p[0] - q[0], 2) + Math.pow(p[1] - q[1], 2));
            var e = [(p[0] - q[0]) / w, (p[1] - q[1]) / w];
            var z = pts[(i + 1) % n];
            var g = [(z[0] - p[0]) / w, (z[1] - p[1]) / w];
            m += line(p, [p[0] + e[0] * 24, p[1] + e[1] * 24], C.mute, 1.3, '4 3');
            m +=
              '<path d="M' +
              f1(p[0] + e[0] * 14) +
              ' ' +
              f1(p[1] + e[1] * 14) +
              'A14 14 0 0 0 ' +
              f1(p[0] + g[0] * 14) +
              ' ' +
              f1(p[1] + g[1] * 14) +
              '" fill="none" stroke="' +
              C.deep +
              '" stroke-width="2"/>';
          });
          ui.scene(
            184,
            m,
            'Regular polygon with ' + n + ' sides and its ' + n + ' exterior angles',
          );
          if (ok(s.at)) return Lab.finish(ui, s, d.length, ok, t.ok, 'polygon');
          sides(ui, s, t, t.most);
          return undefined;
        },
      },
      base,
    );
  }

  var NAMES = {
    3: 'triangle',
    4: 'square',
    5: 'pentagon',
    6: 'hexagon',
    8: 'octagon',
    10: 'decagon',
    12: 'dodecagon',
  };
  function inner(n) {
    return 180 - 360 / n;
  }
  /** Regular polygons round one point: tasks [{ q, put: [sides], may: [sides], ok }]: done when nothing is open. */
  function roundStep(base, d) {
    var sum = function (list) {
      return list.reduce(function (a, n) {
        return a + inner(n);
      }, 0);
    };
    return Object.assign(
      {
        start: start(d, function () {
          return [];
        }),
        draw: function (ui, s) {
          var t = d[s.at];
          var all = function (k) {
            return d[k].put.concat(s.v[k]);
          };
          var ok = function (k) {
            return sum(all(k)) === 360;
          };
          head(ui, s, d, ok, 'Pattern');
          var list = all(s.at);
          var open = 360 - sum(list);
          ui.eq(
            list
              .map(function (n) {
                return inner(n) + '°';
              })
              .join(' + ') +
              ' = ' +
              sum(list) +
              '°',
          );
          var big = Math.max.apply(null, t.put.concat(t.may));
          var side = big > 6 ? 34 : 50;
          var m = '';
          var g = 90;
          list.forEach(function (n, i) {
            var p = [180, 100];
            var way = g;
            var pts = [];
            for (var k = 0; k < n; k += 1) {
              pts.push(p.slice());
              p = [
                p[0] + side * Math.cos((way * Math.PI) / 180),
                p[1] - side * Math.sin((way * Math.PI) / 180),
              ];
              way += 360 / n;
            }
            m += shape(pts, i < t.put.length ? FILL.gold : FILL.blue, 1.5);
            g += inner(n);
          });
          m += '<circle cx="180" cy="100" r="4" fill="' + C.deep + '"/>';
          ui.scene(200, m, list.length + ' polygons round a point, ' + open + ' degrees open');
          if (ok(s.at)) return Lab.finish(ui, s, d.length, ok, t.ok, 'pattern');
          ui.line(open + '° are still open.');
          ui.board(
            t.may
              .map(function (n, i) {
                return {
                  t: NAMES[n] + ' ' + inner(n) + '°',
                  cls: 'word' + (s.bad === i ? ' bad' : ''),
                  tap: function () {
                    s.bad = inner(n) > open ? i : null;
                    if (s.bad === null) s.v[s.at].push(n);
                  },
                };
              })
              .concat([
                {
                  t: 'Take one away',
                  cls: 'word',
                  tap: function () {
                    s.bad = null;
                    s.v[s.at].pop();
                  },
                },
              ]),
            2,
            'act',
          );
          if (s.bad !== null)
            ui.say(
              'A ' +
                NAMES[t.may[s.bad]] +
                ' needs ' +
                inner(t.may[s.bad]) +
                '°. Only ' +
                open +
                '° are open.',
              'bad',
            );
          return undefined;
        },
      },
      base,
    );
  }

  /**
   * Ruler and compasses: tasks [{ q, fig: the drawing at the start (all its points, also the later ones), moves: [{
   * tiles: [[words, reason]], add: more of `fig`: lines, sweeps, dots ... }], ok }].
   */
  function buildStep(base, d) {
    return Object.assign(
      {
        start: start(d, zero),
        draw: function (ui, s) {
          var t = d[s.at];
          var n = s.v[s.at];
          var ok = function (k) {
            return s.v[k] === d[k].moves.length;
          };
          head(ui, s, d, ok, 'Construction');
          var o = Object.assign({}, t.fig);
          t.moves.slice(0, n).forEach(function (v) {
            Object.keys(v.add).forEach(function (k) {
              o[k] =
                typeof v.add[k] === 'string'
                  ? (o[k] || '') + v.add[k]
                  : (o[k] || []).concat(v.add[k]);
            });
          });
          show(ui, o, 'Construction after ' + n + ' of ' + t.moves.length + ' steps');
          if (ok(s.at)) return Lab.finish(ui, s, d.length, ok, t.ok, 'construction');
          choose(ui, s, t.moves[n].tiles, 1, next(s));
          return undefined;
        },
      },
      base,
    );
  }

  /**
   * The three squares on a right-angled triangle: tasks [{ q, a, b, ask: 'c' | 'b', ok }]: a lies, b stands, c is the
   * hypotenuse. First the area of the open square, then its side.
   */
  function squareStep(base, d) {
    return Object.assign(
      {
        start: start(d, zero),
        draw: function (ui, s) {
          var t = d[s.at];
          var n = s.v[s.at];
          var ok = function (k) {
            return s.v[k] === 2;
          };
          head(ui, s, d, ok, 'Triangle');
          var A = t.a * t.a;
          var B = t.b * t.b;
          var c = Math.sqrt(A + B);
          var long = t.ask === 'c';
          var wide = t.a + 2 * t.b;
          var u = Math.min(300 / wide, 190 / (t.a * 2 + t.b));
          var X = 180 - (wide * u) / 2 + t.b * u;
          var Y = 10 + (t.a + t.b) * u;
          var P = [X, Y];
          var Q = [X + t.a * u, Y];
          var R = [X, Y - t.b * u];
          var part = function (pts, name, side, area, fill) {
            var open = name === t.ask;
            var x = 0;
            var y = 0;
            pts.forEach(function (p) {
              x += p[0] / 4;
              y += p[1] / 4;
            });
            return (
              shape(pts, open && n < 1 ? '#fff' : fill, 1.5) +
              word(f1(x), f1(y + 6), open && n < 1 ? '?' : num(area), open ? C.blue : C.ink, 17)
            );
          };
          var m = part(
            [P, Q, [Q[0], Q[1] + t.a * u], [P[0], P[1] + t.a * u]],
            'a',
            t.a,
            A,
            FILL.blue,
          );
          m += part([P, R, [R[0] - t.b * u, R[1]], [P[0] - t.b * u, P[1]]], 'b', t.b, B, FILL.gold);
          m += part(
            [Q, R, [R[0] + t.b * u, R[1] - t.a * u], [Q[0] + t.b * u, Q[1] - t.a * u]],
            'c',
            c,
            A + B,
            FILL.green,
          );
          m +=
            shape([P, Q, R], '#fff', 2.2) +
            '<path d="M' +
            f1(P[0]) +
            ' ' +
            f1(P[1] - 9) +
            'h9v9" fill="none" stroke="' +
            C.ink +
            '" stroke-width="1.4"/>';
          var sum = long ? A + B : A + B - A;
          var side = Math.sqrt(sum);
          ui.eq(
            n < 1
              ? long
                ? '*c*^{2} = ?'
                : '*b*^{2} = ?'
              : long
                ? '*c*^{2} = ' +
                  num(A) +
                  ' + ' +
                  num(B) +
                  ' = ' +
                  num(sum) +
                  (n > 1 ? '\n*c* = ' + num(side) : '')
                : '*b*^{2} = ' +
                  num(A + B) +
                  ' − ' +
                  num(A) +
                  ' = ' +
                  num(sum) +
                  (n > 1 ? '\n*b* = ' + num(side) : ''),
          );
          ui.scene(
            Math.round(20 + (2 * t.a + t.b) * u),
            m,
            'Right-angled triangle with a square on each side',
          );
          if (ok(s.at)) return Lab.finish(ui, s, d.length, ok, t.ok, 'triangle');
          if (n < 1)
            choose(
              ui,
              s,
              long
                ? [
                    [num(A) + ' + ' + num(B), ''],
                    [
                      num(Math.max(A, B)) + ' − ' + num(Math.min(A, B)),
                      'The hypotenuse has the largest square: add.',
                    ],
                  ]
                : [
                    [
                      num(A + B) + ' + ' + num(A),
                      'The largest square is given already. It is the sum of the other two.',
                    ],
                    [num(A + B) + ' − ' + num(A), ''],
                  ],
              2,
              next(s),
            );
          else
            choose(
              ui,
              s,
              [
                [
                  num(sum / 2),
                  'The side is not half of the area. Which number has the square ' + num(sum) + '?',
                ],
                [num(side), ''],
                [long ? num(t.a + t.b) : num(tidy(c - t.a)), 'Take the root of ' + num(sum) + '.'],
              ],
              3,
              next(s),
            );
          return undefined;
        },
      },
      base,
    );
  }
  return {
    pictures: pictures,
    chaseStep: chaseStep,
    cutStep: cutStep,
    turnStep: turnStep,
    roundStep: roundStep,
    buildStep: buildStep,
    squareStep: squareStep,
  };
})();
