/* The figures part of the plain lab kit (docs/adr/0156): symmetry of flat shapes, quadrilaterals that change, the family
   of quadrilaterals, circles that roll, solids on any polygon, buildings of cubes with their views. It needs no other
   part, and keeps the pictures of `angles` and `circles` when they come before it. Marker "lab-kit: with figures". */
var Figures = (function () {
  'use strict';
  var C = Lab.C;
  var word = Lab.word;
  var num = Lab.num;
  var FILL = {
    blue: '#cfe2f3',
    gold: '#f0dfba',
    green: '#c9eadd',
    side: '#a9c6e0',
    top: '#e6f0f9',
  };
  var RAD = Math.PI / 180;

  function f1(n) {
    return Math.round(n * 10) / 10;
  }
  function tidy(n) {
    return Math.round(n * 1e6) / 1e6;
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
    if (typeof s.bad === 'number') ui.say(list[s.bad][1], 'bad');
  }
  function poly(pts, fill, line, more) {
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
      line +
      '" stroke-width="1.8" stroke-linejoin="round"' +
      (more || '') +
      '/>'
    );
  }
  function seg(a, b, colour, width, dash) {
    return (
      '<path d="M' +
      f1(a[0]) +
      ' ' +
      f1(a[1]) +
      'L' +
      f1(b[0]) +
      ' ' +
      f1(b[1]) +
      '" stroke="' +
      colour +
      '" stroke-width="' +
      (width || 1.8) +
      '" fill="none"' +
      (dash ? ' stroke-dasharray="5 4"' : '') +
      '/>'
    );
  }
  function dot(p, colour) {
    return '<circle cx="' + f1(p[0]) + '" cy="' + f1(p[1]) + '" r="4" fill="' + colour + '"/>';
  }

  /* ---- Flat shapes and their symmetry ---- */
  /** The corners round 0: a regular polygon { n } that stands on a side, or { pts }, moved so that their middle is 0. */
  function corners(o) {
    var pts = o.pts;
    if (!pts) {
      pts = [];
      for (var i = 0; i < o.n; i += 1) {
        var a = (-90 - 180 / o.n + (i * 360) / o.n) * RAD;
        pts.push([Math.cos(a), Math.sin(a)]);
      }
      return pts;
    }
    var mid = [0, 1].map(function (k) {
      return (
        pts.reduce(function (t, p) {
          return t + p[k];
        }, 0) / pts.length
      );
    });
    return pts.map(function (p) {
      return [p[0] - mid[0], p[1] - mid[1]];
    });
  }
  function same(a, b) {
    return a.every(function (p) {
      return b.some(function (q) {
        return Math.abs(p[0] - q[0]) + Math.abs(p[1] - q[1]) < 1e-6;
      });
    });
  }
  function turned(pts, g) {
    return pts.map(function (p) {
      return [
        p[0] * Math.cos(g * RAD) - p[1] * Math.sin(g * RAD),
        p[0] * Math.sin(g * RAD) + p[1] * Math.cos(g * RAD),
      ];
    });
  }
  function mirrored(pts, g) {
    return pts.map(function (p) {
      var c = Math.cos(2 * g * RAD);
      var k = Math.sin(2 * g * RAD);
      return [p[0] * c + p[1] * k, p[0] * k - p[1] * c];
    });
  }
  function scaler(pts, size) {
    var far = Math.max.apply(
      null,
      pts.map(function (p) {
        return Math.sqrt(p[0] * p[0] + p[1] * p[1]);
      }),
    );
    return function (p) {
      return [180 + (p[0] / far) * size, 86 - (p[1] / far) * size];
    };
  }
  /** All lines of symmetry, as angles that are multiples of `by`. */
  function folds(pts, by) {
    var out = [];
    for (var g = 0; g < 180; g += by) if (same(mirrored(pts, g), pts)) out.push(g);
    return out;
  }
  /**
   * Fold a shape: tasks [{ q, shape: { n } or { pts }, by: degrees of one turn of the line, from, ok }]. A child turns the
   * line, folds along it, and says when there are no more lines.
   */
  function foldStep(base, d) {
    return Object.assign(
      {
        start: start(d, function (t) {
          return { g: t.from || 0, got: [], miss: null, done: false };
        }),
        draw: function (ui, s) {
          var t = d[s.at];
          var v = s.v[s.at];
          var pts = corners(t.shape);
          var all = folds(pts, t.by);
          var ok = function (k) {
            return s.v[k].done;
          };
          head(ui, s, d, ok, 'Shape');
          var at = scaler(pts, 66);
          var ray = function (g, colour, width, dash) {
            var e = [Math.cos(g * RAD) * 78, Math.sin(g * RAD) * 78];
            return seg([180 - e[0], 86 + e[1]], [180 + e[0], 86 - e[1]], colour, width, dash);
          };
          var m = poly(pts.map(at), FILL.blue, C.ink);
          if (v.miss !== null)
            m += poly(mirrored(pts, v.miss).map(at), 'none', C.red, ' stroke-dasharray="5 4"');
          m += v.got
            .map(function (g) {
              return ray(g, C.green, 2, false);
            })
            .join('');
          if (!v.done) m += ray(v.g, C.deep, 2.2, true);
          ui.scene(172, m, 'A shape with ' + v.got.length + ' lines of symmetry found');
          ui.metrics([['Lines found', String(v.got.length), '', v.done ? 'ok' : 'blue']]);
          if (v.done) return Lab.finish(ui, s, d.length, ok, t.ok, 'shape');
          var turn = function (k) {
            return function () {
              v.g = (v.g + k + 180) % 180;
              v.miss = null;
              s.bad = null;
            };
          };
          ui.mover(
            [
              ['⟲', 'Turn the line to the left', turn(t.by)],
              ['⟳', 'Turn the line to the right', turn(-t.by)],
            ],
            'Turn the line',
          );
          ui.act('Fold here', 'wide', function () {
            s.bad = null;
            if (v.got.indexOf(v.g) >= 0) s.bad = 'You have this line already.';
            else if (all.indexOf(v.g) >= 0) v.got.push(v.g);
            else {
              v.miss = v.g;
              s.bad = 'The two halves do not fit. The red shape shows the fold.';
            }
          });
          ui.act('There are no more lines', 'wide', function () {
            v.miss = null;
            if (v.got.length === all.length) v.done = true;
            else s.bad = 'There is at least one more line. Turn the line further.';
          });
          if (s.bad) ui.say(s.bad, 'bad');
          return undefined;
        },
      },
      base,
    );
  }
  /** One full turn: tasks [{ q, shape, by: degrees of one turn, ok }]. A child turns the shape and counts when it fits. */
  function spinStep(base, d) {
    return Object.assign(
      {
        start: start(d, function () {
          return { g: 0, fits: 0 };
        }),
        draw: function (ui, s) {
          var t = d[s.at];
          var v = s.v[s.at];
          var ok = function (k) {
            return s.v[k].g === 360;
          };
          head(ui, s, d, ok, 'Shape');
          var pts = corners(t.shape);
          var at = scaler(pts, 66);
          var now = turned(pts, -v.g);
          var fits = same(now, pts);
          ui.scene(
            172,
            poly(pts.map(at), 'none', '#8d9bb0', ' stroke-dasharray="5 4"') +
              poly(now.map(at), fits && v.g ? FILL.green : FILL.blue, C.ink) +
              dot(at(now[0]), C.red) +
              dot([180, 86], C.ink),
            'A shape turned by ' + v.g + ' degrees',
          );
          ui.metrics([
            [
              'Turned',
              v.g + '°',
              v.g ? (fits ? 'it fits' : 'it does not fit') : 'the start',
              fits && v.g ? 'ok' : 'gold',
            ],
            ['It fitted', v.fits + (v.fits === 1 ? ' time' : ' times'), 'in this turn', 'blue'],
          ]);
          if (ok(s.at)) return Lab.finish(ui, s, d.length, ok, t.ok, 'shape');
          ui.act('Turn by ' + num(t.by) + '°', 'wide', function () {
            v.g = tidy(v.g + t.by);
            if (same(turned(pts, -v.g), pts)) v.fits += 1;
          });
          return undefined;
        },
      },
      base,
    );
  }

  /* ---- Quadrilaterals ---- */
  /** The names of a parallelogram with sides a, b and the angle g, the most exact one first. */
  function names(a, b, g) {
    var out = ['parallelogram'];
    if (a === b) out.unshift('rhombus');
    if (g === 90) out.unshift('rectangle');
    if (a === b && g === 90) out.unshift('square');
    return out;
  }
  /** Change a parallelogram: tasks [{ q, a, b, g, want: a name, not: a name it must not have, ok }]. */
  function bendStep(base, d) {
    return Object.assign(
      {
        start: start(d, function (t) {
          return [t.a, t.b, t.g];
        }),
        draw: function (ui, s) {
          var t = d[s.at];
          var v = s.v[s.at];
          var ok = function (k) {
            var n = names.apply(null, s.v[k]);
            return n.indexOf(d[k].want) >= 0 && n.indexOf(d[k].not) < 0;
          };
          head(ui, s, d, ok, 'Shape');
          var u = 17;
          var up = [Math.cos(v[2] * RAD) * v[1], Math.sin(v[2] * RAD) * v[1]];
          var x0 = 180 - ((v[0] + up[0]) * u) / 2;
          var at = function (p) {
            return [x0 + p[0] * u, 140 - p[1] * u];
          };
          var P = [[0, 0], [v[0], 0], [v[0] + up[0], up[1]], up];
          var m =
            poly(P.map(at), FILL.blue, C.ink) +
            seg(at(P[0]), at(P[2]), '#8d9bb0', 1.4, true) +
            seg(at(P[1]), at(P[3]), '#8d9bb0', 1.4, true);
          var mid = at([v[0] / 2, 0]);
          m += word(f1(mid[0]), 160, v[0] + ' cm', C.deep, 15);
          var side = at([up[0] / 2, up[1] / 2]);
          m += word(f1(side[0] - 12), f1(side[1] + 4), v[1] + ' cm', C.deep, 15, 'end');
          ui.scene(
            168,
            m,
            'A parallelogram with sides ' +
              v[0] +
              ' and ' +
              v[1] +
              ' centimetres and an angle of ' +
              v[2] +
              ' degrees',
          );
          var n = names.apply(null, v);
          ui.metrics([
            ['All its names', n.join(', '), '', ok(s.at) ? 'ok' : 'blue'],
            [
              'Diagonals',
              v[2] === 90 ? 'equal' : 'not equal',
              v[0] === v[1] ? 'they cross at 90°' : 'they do not cross at 90°',
              'gold',
            ],
          ]);
          if (ok(s.at)) return Lab.finish(ui, s, d.length, ok, t.ok, 'shape');
          var go = function (i, k) {
            return function () {
              v[i] += k;
            };
          };
          ui.mover(
            [
              ['−', 'Long side shorter', go(0, -1), v[0] <= 3],
              ['+', 'Long side longer', go(0, 1), v[0] >= 8],
            ],
            'Bottom ' + v[0] + ' cm',
          );
          ui.mover(
            [
              ['−', 'Left side shorter', go(1, -1), v[1] <= 3],
              ['+', 'Left side longer', go(1, 1), v[1] >= 7],
            ],
            'Left ' + v[1] + ' cm',
          );
          ui.mover(
            [
              ['−', 'Angle 10° less', go(2, -10), v[2] <= 50],
              ['+', 'Angle 10° more', go(2, 10), v[2] >= 130],
            ],
            'Angle ' + v[2] + '°',
          );
          return undefined;
        },
      },
      base,
    );
  }
  var TREE = {
    quadrilateral: [180, 18],
    kite: [58, 74],
    trapezium: [302, 74],
    parallelogram: [180, 74],
    rhombus: [100, 130],
    rectangle: [260, 130],
    square: [180, 186],
  };
  var LINKS = [
    ['quadrilateral', 'kite'],
    ['quadrilateral', 'trapezium'],
    ['quadrilateral', 'parallelogram'],
    ['parallelogram', 'rhombus'],
    ['parallelogram', 'rectangle'],
    ['rhombus', 'square'],
    ['rectangle', 'square'],
  ];
  /** The family of quadrilaterals; on: the names on the way, now: the last one. */
  function tree(on, now) {
    var m = LINKS.map(function (l) {
      var lit = on.indexOf(l[0]) >= 0 && on.indexOf(l[1]) >= 0;
      return seg(
        [TREE[l[0]][0], TREE[l[0]][1] + 14],
        [TREE[l[1]][0], TREE[l[1]][1] - 14],
        lit ? C.blue : '#b6c0ce',
        lit ? 2.6 : 1.4,
      );
    }).join('');
    Object.keys(TREE).forEach(function (k) {
      var p = TREE[k];
      var w = k.length * 7.6 + 16;
      m +=
        '<rect x="' +
        f1(p[0] - w / 2) +
        '" y="' +
        (p[1] - 14) +
        '" width="' +
        f1(w) +
        '" height="28" rx="8" fill="' +
        (k === now ? FILL.gold : on.indexOf(k) >= 0 ? FILL.blue : '#fff') +
        '" stroke="' +
        C.ink +
        '" stroke-width="1.3"/>' +
        word(p[0], p[1] + 5, k, C.ink, 13.5);
    });
    return m;
  }
  /**
   * Walk down the family: tasks [{ q, moves: [{ say: a fact, to: the name, no: { name: reason } }], ok }]. Each new fact
   * leads to a more exact name; `to` can be the name where the child stands already.
   */
  function treeStep(base, d) {
    return Object.assign(
      {
        start: start(d, function () {
          return 0;
        }),
        draw: function (ui, s) {
          var t = d[s.at];
          var n = s.v[s.at];
          var ok = function (k) {
            return s.v[k] === d[k].moves.length;
          };
          head(ui, s, d, ok, 'Shape');
          var on = ['quadrilateral'].concat(
            t.moves.slice(0, n).map(function (m) {
              return m.to;
            }),
          );
          ui.scene(
            206,
            tree(on, on[on.length - 1]),
            'The family of quadrilaterals. You are at: ' + on[on.length - 1],
          );
          if (ok(s.at)) return Lab.finish(ui, s, d.length, ok, t.ok, 'shape');
          var move = t.moves[n];
          ui.line((n ? 'One more fact: ' : 'The first fact: ') + move.say);
          choose(
            ui,
            s,
            Object.keys(move.no)
              .concat(move.to)
              .sort()
              .map(function (k) {
                return [k, k === move.to ? '' : move.no[k]];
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

  /* ---- Circles ---- */
  /** A circle with one part in blue: radius, diameter, chord, arc, circumference, centre, and t: words at the part. */
  function ring(o) {
    var at = function (g) {
      return [180 + 62 * Math.cos(g * RAD), 76 - 62 * Math.sin(g * RAD)];
    };
    var M = [180, 76];
    var m =
      '<circle cx="180" cy="76" r="62" fill="#f5f9fd" stroke="' +
      (o.show === 'circumference' ? C.blue : C.ink) +
      '" stroke-width="' +
      (o.show === 'circumference' ? 4.5 : 1.8) +
      '"/>';
    if (o.show === 'radius') m += seg(M, at(35), C.blue, 3.6);
    if (o.show === 'diameter') m += seg(at(200), at(20), C.blue, 3.6);
    if (o.show === 'chord') m += seg(at(150), at(60), C.blue, 3.6);
    if (o.show === 'arc')
      m +=
        '<path d="M' +
        at(70).map(f1).join(' ') +
        'A62 62 0 0 0 ' +
        at(165).map(f1).join(' ') +
        '" fill="none" stroke="' +
        C.blue +
        '" stroke-width="4.5"/>';
    m += dot(M, o.show === 'centre' ? C.blue : C.ink);
    if (o.t) m += word(180, 162, o.t, C.deep, 16);
    return m;
  }
  /** A drawing with one question after another: tasks [{ q, asks: [{ pic, say, tiles }], pic: at the end, end, ok }]. */
  function askStep(base, d) {
    return Object.assign(
      {
        start: start(d, function () {
          return 0;
        }),
        draw: function (ui, s) {
          var t = d[s.at];
          var n = s.v[s.at];
          var ok = function (k) {
            return s.v[k] === d[k].asks.length;
          };
          head(ui, s, d, ok, t.name || 'Drawing');
          var now = t.asks[n];
          var pic = now ? now.pic : t.pic;
          pictures[pic[0]](ui, pic.slice(1));
          if (!now) return Lab.finish(ui, s, d.length, ok, t.ok, 'drawing');
          ui.line(now.say);
          choose(ui, s, now.tiles, now.cols || 2, function () {
            s.v[s.at] += 1;
          });
          return undefined;
        },
      },
      base,
    );
  }
  /** Roll a wheel one full turn: tasks [{ q, d: diameter in cm, ok }]. The way is measured in diameters. */
  function rollStep(base, d) {
    return Object.assign(
      {
        start: start(d, function () {
          return 0;
        }),
        draw: function (ui, s) {
          var t = d[s.at];
          var k = s.v[s.at];
          var ok = function (i) {
            return s.v[i] === 8;
          };
          head(ui, s, d, ok, 'Wheel');
          var D = 84;
          var way = (k / 8) * Math.PI * D;
          var x = 50 + way;
          var g = -90 - k * 45;
          var m = seg([10, 104], [350, 104], C.ink, 1.8);
          m +=
            '<circle cx="' +
            f1(x) +
            '" cy="' +
            (104 - D / 2) +
            '" r="' +
            D / 2 +
            '" fill="' +
            FILL.blue +
            '" fill-opacity="0.7" stroke="' +
            C.ink +
            '" stroke-width="1.8"/>';
          m += seg(
            [x, 104 - D / 2],
            [x + (D / 2) * Math.cos(g * RAD), 104 - D / 2 - (D / 2) * Math.sin(g * RAD)],
            C.red,
            2.4,
          );
          m += seg([50, 104], [x, 104], C.red, 4.5);
          for (var i = 0; i < 3; i += 1)
            m +=
              '<rect x="' +
              (50 + i * D) +
              '" y="114" width="' +
              D +
              '" height="20" fill="' +
              FILL.gold +
              '" stroke="' +
              C.ink +
              '" stroke-width="1.2"/>' +
              word(92 + i * D, 129, 'd', C.ink, 14);
          ui.scene(140, m, 'A wheel that has rolled ' + k + ' eighths of a turn');
          ui.metrics([
            ['Rolled', k + ' of 8', 'eighths of a turn', ok(s.at) ? 'ok' : 'blue'],
            [
              'Distance ÷ diameter',
              num(Math.round((k / 8) * Math.PI * 100) / 100),
              'd = ' + t.d + ' cm',
              'gold',
            ],
          ]);
          if (ok(s.at)) return Lab.finish(ui, s, d.length, ok, t.ok, 'wheel');
          ui.act('Roll on', 'wide', function () {
            s.v[s.at] += 1;
          });
          return undefined;
        },
      },
      base,
    );
  }
  /**
   * A wire round a circle: tasks [{ q, wire: cm, pi, d, by, max, half: true asks for the radius, ok }]. A child changes the
   * diameter until the circle takes all of the wire.
   */
  function wireStep(base, d) {
    return Object.assign(
      {
        start: start(d, function (t) {
          return t.d;
        }),
        draw: function (ui, s) {
          var t = d[s.at];
          var v = s.v[s.at];
          var ok = function (k) {
            return Math.abs(tidy(s.v[k] * d[k].pi) - d[k].wire) < 1e-6;
          };
          head(ui, s, d, ok, 'Wire');
          var need = tidy(v * t.pi);
          var u = 62 / (t.max / 2);
          var r = (v / 2) * u;
          var m =
            '<circle cx="180" cy="72" r="' +
            f1(r) +
            '" fill="#f5f9fd" stroke="' +
            C.red +
            '" stroke-width="3"/>' +
            seg([180 - r, 72], [180 + r, 72], C.deep, 1.8, true) +
            word(f1(190 + r), 77, num(v) + ' cm', C.deep, 15, 'start');
          var part = Math.min(1, need / t.wire);
          m +=
            '<rect x="30" y="146" width="300" height="12" fill="#fff" stroke="' +
            C.ink +
            '" stroke-width="1.2"/><rect x="30" y="146" width="' +
            f1(300 * part) +
            '" height="12" fill="' +
            (need > t.wire ? '#f3cccc' : ok(s.at) ? FILL.green : FILL.gold) +
            '" stroke="' +
            C.ink +
            '" stroke-width="1.2"/>';
          ui.scene(166, m, 'A circle with diameter ' + num(v) + ' centimetres');
          var rest = tidy(t.wire - need);
          ui.metrics([
            [
              'The circle needs',
              num(need) + ' cm',
              num(t.pi) + ' × ' + num(v),
              ok(s.at) ? 'ok' : 'blue',
            ],
            [
              'The wire: ' + num(t.wire) + ' cm',
              rest > 0
                ? num(rest) + ' cm left'
                : rest < 0
                  ? num(-rest) + ' cm too short'
                  : 'it fits',
              '',
              rest ? 'gold' : 'ok',
            ],
          ]);
          if (ok(s.at)) {
            ui.eq(
              '*d* = ' +
                num(t.wire) +
                ' ÷ ' +
                num(t.pi) +
                ' = ' +
                num(v) +
                ' cm' +
                (t.half ? '\n*r* = ' + num(v / 2) + ' cm' : ''),
            );
            return Lab.finish(ui, s, d.length, ok, t.ok, 'wire');
          }
          var go = function (k) {
            return function () {
              s.v[s.at] = tidy(v + k);
            };
          };
          ui.mover(
            [
              ['−', 'Diameter smaller', go(-t.by), v - t.by < t.by / 2],
              ['+', 'Diameter greater', go(t.by), v + t.by > t.max],
            ],
            'Diameter ' + num(v) + ' cm',
          );
          return undefined;
        },
      },
      base,
    );
  }
  /** Change the size: tasks [{ q, from: 'd' or 'r', v, max, want: the number before π, ok }]. C is shown in terms of π. */
  function sizeStep(base, d) {
    var before = function (t, v) {
      return t.from === 'd' ? v : 2 * v;
    };
    return Object.assign(
      {
        start: start(d, function (t) {
          return t.v;
        }),
        draw: function (ui, s) {
          var t = d[s.at];
          var v = s.v[s.at];
          var ok = function (k) {
            return before(d[k], s.v[k]) === d[k].want;
          };
          head(ui, s, d, ok, 'Circle');
          var dia = before(t, v);
          var r = (dia / before(t, t.max)) * 62;
          ui.eq(
            t.from === 'd'
              ? 'C = π × ' + v + ' = ' + v + 'π cm'
              : 'C = 2 × π × ' + v + ' = ' + dia + 'π cm',
          );
          ui.scene(
            146,
            '<circle cx="180" cy="72" r="' +
              f1(r) +
              '" fill="#f5f9fd" stroke="' +
              C.blue +
              '" stroke-width="3.4"/>' +
              seg([t.from === 'd' ? 180 - r : 180, 72], [180 + r, 72], C.deep, 2) +
              dot([180, 72], C.ink) +
              word(252, 130, t.from + ' = ' + v + ' cm', C.deep, 15, 'start'),
            'A circle, ' + (t.from === 'd' ? 'diameter ' : 'radius ') + v + ' centimetres',
          );
          ui.metrics([
            [
              'You have',
              dia + 'π cm',
              'about ' + num(Math.round(dia * Math.PI * 10) / 10) + ' cm',
              ok(s.at) ? 'ok' : 'blue',
            ],
            ['You want', t.want + 'π cm', '', 'gold'],
          ]);
          if (ok(s.at)) return Lab.finish(ui, s, d.length, ok, t.ok, 'circle');
          var what = t.from === 'd' ? 'Diameter' : 'Radius';
          ui.mover(
            [
              [
                '−',
                what + ' 1 cm less',
                function () {
                  s.v[s.at] -= 1;
                },
                v <= 1,
              ],
              [
                '+',
                what + ' 1 cm more',
                function () {
                  s.v[s.at] += 1;
                },
                v >= t.max,
              ],
            ],
            what + ' ' + v + ' cm',
          );
          return undefined;
        },
      },
      base,
    );
  }

  /* ---- Solids ---- */
  /** A prism, a pyramid or a house (a pyramid on a prism) on a polygon with n sides; the hidden edges are dashed. */
  function tower(o) {
    var at = function (i, y) {
      var a = ((i + 0.5) / o.n) * 2 * Math.PI + Math.PI / 2 + 0.16;
      return [180 + 82 * Math.cos(a), y + 26 * Math.sin(a)];
    };
    var low = [];
    var top = [];
    for (var i = 0; i < o.n; i += 1) {
      low.push(at(i, 138));
      top.push(o.kind === 'prism' ? at(i, 42) : o.kind === 'house' ? at(i, 84) : [180, 14]);
    }
    var seen = low.map(function (p, k) {
      var q = low[(k + 1) % o.n];
      return (q[0] - p[0]) * (top[k][1] - p[1]) - (q[1] - p[1]) * (top[k][0] - p[0]) > 0;
    });
    var m = poly(low, FILL.top, 'none');
    low.forEach(function (p, k) {
      var q = (k + 1) % o.n;
      if (seen[k])
        m += poly(
          o.kind !== 'pyramid' ? [p, low[q], top[q], top[k]] : [p, low[q], top[k]],
          FILL.blue,
          'none',
          ' fill-opacity="0.45"',
        );
    });
    if (o.kind === 'prism') m += poly(top, FILL.gold, C.ink);
    low.forEach(function (p, k) {
      var hidden = !seen[k] && !seen[(k + o.n - 1) % o.n];
      if (!seen[k]) m += seg(p, low[(k + 1) % o.n], '#8d9bb0', 1.5, true);
      if (hidden) m += seg(p, top[k], '#8d9bb0', 1.5, true);
    });
    low.forEach(function (p, k) {
      var hidden = !seen[k] && !seen[(k + o.n - 1) % o.n];
      if (seen[k]) m += seg(p, low[(k + 1) % o.n], C.ink);
      if (!hidden) m += seg(p, top[k], C.ink);
    });
    if (o.kind === 'house') {
      var tip = [180, 12];
      top.forEach(function (p, k) {
        var q = top[(k + 1) % o.n];
        if (seen[k]) m += poly([p, q, tip], FILL.gold, C.ink);
        else m += seg(p, q, '#8d9bb0', 1.5, true);
        if (!seen[k] && !seen[(k + o.n - 1) % o.n]) m += seg(p, tip, '#8d9bb0', 1.5, true);
      });
    }
    return m;
  }
  /** Faces, vertices and edges. */
  function counts(kind, n) {
    return kind === 'prism' ? [n + 2, 2 * n, 3 * n] : [n + 1, n + 1, 2 * n];
  }
  /** Change the base: tasks [{ q, kind, n, want: ['F' | 'V' | 'E', number], ok }]. */
  function growStep(base, d) {
    var ORDER = 'FVE';
    return Object.assign(
      {
        start: start(d, function (t) {
          return t.n;
        }),
        draw: function (ui, s) {
          var t = d[s.at];
          var n = s.v[s.at];
          var ok = function (k) {
            return counts(d[k].kind, s.v[k])[ORDER.indexOf(d[k].want[0])] === d[k].want[1];
          };
          head(ui, s, d, ok, 'Solid');
          var c = counts(t.kind, n);
          ui.scene(
            174,
            tower({ kind: t.kind, n: n }),
            'A ' + t.kind + ' on a base with ' + n + ' sides',
          );
          ui.metrics([
            ['Faces', String(c[0]), '', t.want[0] === 'F' ? (ok(s.at) ? 'ok' : 'blue') : 'gold'],
            ['Vertices', String(c[1]), '', t.want[0] === 'V' ? (ok(s.at) ? 'ok' : 'blue') : 'gold'],
            ['Edges', String(c[2]), '', t.want[0] === 'E' ? (ok(s.at) ? 'ok' : 'blue') : 'gold'],
          ]);
          if (ok(s.at)) {
            ui.eq('F + V − E = ' + c[0] + ' + ' + c[1] + ' − ' + c[2] + ' = 2');
            return Lab.finish(ui, s, d.length, ok, t.ok, 'solid');
          }
          ui.mover(
            [
              [
                '−',
                'One side fewer',
                function () {
                  s.v[s.at] -= 1;
                },
                n <= 3,
              ],
              [
                '+',
                'One side more',
                function () {
                  s.v[s.at] += 1;
                },
                n >= 10,
              ],
            ],
            'Base with ' + n + ' sides',
          );
          return undefined;
        },
      },
      base,
    );
  }

  /* ---- Cubes and their views ---- */
  /** A building of cubes: map[row][column] = how many on top of each other, the last row is at the front. */
  function cubes(map, high) {
    var rows = map.length;
    var cols = map[0].length;
    var tall = Math.max.apply(null, [].concat.apply([], map));
    var k = [0.46, 0.34];
    var u = Math.min(250 / (cols + rows * k[0]), (high || 130) / (tall + rows * k[1]), 42);
    var x0 = 180 - ((cols + rows * k[0]) * u) / 2;
    var y0 = 14 + (tall + rows * k[1]) * u;
    var at = function (x, y, z) {
      return [x0 + (x + z * k[0]) * u, y0 - (y + z * k[1]) * u];
    };
    var m = '';
    for (var r = 0; r < rows; r += 1) {
      var z = rows - 1 - r;
      for (var c = 0; c < cols; c += 1)
        for (var y = 0; y < map[r][c]; y += 1) {
          m += poly(
            [at(c + 1, y, z), at(c + 1, y, z + 1), at(c + 1, y + 1, z + 1), at(c + 1, y + 1, z)],
            FILL.side,
            C.ink,
          );
          m += poly(
            [at(c, y + 1, z), at(c + 1, y + 1, z), at(c + 1, y + 1, z + 1), at(c, y + 1, z + 1)],
            FILL.top,
            C.ink,
          );
          m += poly(
            [at(c, y, z), at(c + 1, y, z), at(c + 1, y + 1, z), at(c, y + 1, z)],
            FILL.blue,
            C.ink,
          );
        }
    }
    m += word(f1(x0 + (cols * u) / 2), f1(y0 + 22), 'front', C.deep, 14);
    var p = at(cols, 0, rows / 2);
    m += word(f1(p[0] + 14), f1(p[1] + 14), 'side', C.deep, 14, 'start');
    return [f1(y0 + 32), m];
  }
  /** What is seen: rows of 0 and 1 from top to bottom. The side is seen from the right: the front is on the left. */
  function look(map, view) {
    if (view === 'plan')
      return map.map(function (r) {
        return r.map(function (n) {
          return n ? 1 : 0;
        });
      });
    var tall = Math.max.apply(null, [].concat.apply([], map));
    var tops =
      view === 'front'
        ? map[0].map(function (x, c) {
            return Math.max.apply(
              null,
              map.map(function (r) {
                return r[c];
              }),
            );
          })
        : map
            .map(function (r) {
              return Math.max.apply(null, r);
            })
            .reverse();
    var out = [];
    for (var y = tall; y > 0; y -= 1)
      out.push(
        tops.map(function (n) {
          return n >= y ? 1 : 0;
        }),
      );
    return out;
  }
  var SAY = {
    plan: 'the plan, from above',
    front: 'the front elevation',
    side: 'the side elevation, from the right',
  };
  /** Draw a view: tasks [{ q, map, view: 'plan' | 'front' | 'side', ok }]. A child taps squares and checks. */
  function viewStep(base, d) {
    return Object.assign(
      {
        start: start(d, function (t) {
          return {
            on: look(t.map, t.view).map(function (r) {
              return r.map(function () {
                return 0;
              });
            }),
            done: false,
          };
        }),
        draw: function (ui, s) {
          var t = d[s.at];
          var v = s.v[s.at];
          var ok = function (k) {
            return s.v[k].done;
          };
          head(ui, s, d, ok, 'View');
          var c = cubes(t.map);
          ui.scene(c[0], c[1], 'A building of cubes');
          var want = look(t.map, t.view);
          ui.line('Draw ' + SAY[t.view] + ': tap the squares.');
          ui.board(
            [].concat.apply(
              [],
              v.on.map(function (r, i) {
                return r.map(function (x, k) {
                  return {
                    t: '',
                    label: 'Row ' + (i + 1) + ', square ' + (k + 1),
                    on: !!x,
                    cls: 'cell of' + r.length + (x ? (v.done ? ' good' : ' chosen') : ''),
                    tap: function () {
                      if (v.done) return;
                      v.on[i][k] = 1 - x;
                      s.bad = null;
                    },
                  };
                });
              }),
            ),
            want[0].length,
          );
          if (v.done) return Lab.finish(ui, s, d.length, ok, t.ok, 'view');
          ui.button('Check', function () {
            var more = 0;
            var less = 0;
            want.forEach(function (r, i) {
              r.forEach(function (x, k) {
                if (v.on[i][k] > x) more += 1;
                if (v.on[i][k] < x) less += 1;
              });
            });
            if (!more && !less) v.done = true;
            s.bad = more
              ? 'One square or more is empty in this view. Look again.'
              : less
                ? 'Something is still missing in this view.'
                : null;
          });
          if (s.bad) ui.say(s.bad, 'bad');
          return undefined;
        },
      },
      base,
    );
  }
  /** A view as squares; 1 is filled. */
  function squares(grid, x, y, u) {
    return grid
      .map(function (r, i) {
        return r
          .map(function (n, k) {
            return n
              ? '<rect x="' +
                  f1(x + k * u) +
                  '" y="' +
                  f1(y + i * u) +
                  '" width="' +
                  u +
                  '" height="' +
                  u +
                  '" fill="' +
                  FILL.blue +
                  '" stroke="' +
                  C.ink +
                  '" stroke-width="1.6"/>'
              : '';
          })
          .join('');
      })
      .join('');
  }
  /** A box with its three lengths: { l, w, h, unit }; place: [middle, wide, high] on the scene. */
  function box(o, place) {
    var b = place || [180, 210, 120];
    var k = [0.5, 0.32];
    var u = Math.min(b[1] / (o.l + o.w * k[0]), b[2] / (o.h + o.w * k[1]));
    var x0 = b[0] - ((o.l + o.w * k[0]) * u) / 2;
    var y0 = 14 + (o.h + o.w * k[1]) * u;
    var at = function (x, y, z) {
      return [x0 + (x + z * k[0]) * u, y0 - (y + z * k[1]) * u];
    };
    var q = o.unit ? ' ' + o.unit : '';
    var side = at(o.l, 0, o.w / 2);
    var left = at(0, o.h / 2, 0);
    return [
      f1(y0 + 28),
      poly([at(o.l, 0, 0), at(o.l, 0, o.w), at(o.l, o.h, o.w), at(o.l, o.h, 0)], FILL.side, C.ink) +
        poly(
          [at(0, o.h, 0), at(o.l, o.h, 0), at(o.l, o.h, o.w), at(0, o.h, o.w)],
          FILL.top,
          C.ink,
        ) +
        poly([at(0, 0, 0), at(o.l, 0, 0), at(o.l, o.h, 0), at(0, o.h, 0)], FILL.blue, C.ink) +
        word(f1(at(o.l / 2, 0, 0)[0]), f1(y0 + 20), num(o.l) + q, C.deep, 15) +
        word(f1(side[0] + 8), f1(side[1] + 14), num(o.w) + q, C.deep, 15, 'start') +
        word(f1(left[0] - 8), f1(left[1] + 5), num(o.h) + q, C.deep, 15, 'end'),
    ];
  }
  /**
   * Draw a rectangle to scale: tasks [{ q, box: as above, view: 'plan' | 'front' | 'side', scale: how many real units is
   * 1 cm, start: [w, h], ok }]. Half centimetres are allowed.
   */
  function scaleStep(base, d) {
    var real = function (t) {
      return t.view === 'plan'
        ? [t.box.l, t.box.w]
        : t.view === 'front'
          ? [t.box.l, t.box.h]
          : [t.box.w, t.box.h];
    };
    return Object.assign(
      {
        start: start(d, function (t) {
          return t.start.slice();
        }),
        draw: function (ui, s) {
          var t = d[s.at];
          var v = s.v[s.at];
          var ok = function (k) {
            return real(d[k]).every(function (x, i) {
              return s.v[k][i] * d[k].scale === x;
            });
          };
          head(ui, s, d, ok, 'View');
          var unit = t.box.unit;
          var b = box(t.box, [104, 118, 92]);
          var u = 24;
          var m = b[1];
          var y0 = 148;
          for (var i = 0; i <= 5; i += 1)
            m +=
              seg([218 + i * u, y0 - 5 * u], [218 + i * u, y0], '#dce2ea', 1) +
              seg([218, y0 - i * u], [218 + 5 * u, y0 - i * u], '#dce2ea', 1);
          m +=
            '<rect x="218" y="' +
            f1(y0 - v[1] * u) +
            '" width="' +
            f1(v[0] * u) +
            '" height="' +
            f1(v[1] * u) +
            '" fill="' +
            (ok(s.at) ? FILL.green : FILL.gold) +
            '" fill-opacity="0.8" stroke="' +
            C.ink +
            '" stroke-width="1.8"/>';
          ui.scene(
            160,
            m,
            'A box, and a rectangle of ' + v[0] + ' by ' + v[1] + ' centimetres on a grid',
          );
          ui.line('Scale: 1 cm is ' + num(t.scale) + ' ' + unit + '. Draw ' + SAY[t.view] + '.');
          ui.metrics([
            [
              'Your drawing',
              num(v[0]) + ' cm by ' + num(v[1]) + ' cm',
              'each square is 1 cm',
              ok(s.at) ? 'ok' : 'blue',
            ],
            [
              'In real life',
              num(v[0] * t.scale) + ' by ' + num(v[1] * t.scale) + ' ' + unit,
              '× ' + num(t.scale),
              ok(s.at) ? 'ok' : 'gold',
            ],
          ]);
          if (ok(s.at)) return Lab.finish(ui, s, d.length, ok, t.ok, 'view');
          var go = function (i, k) {
            return function () {
              v[i] += k;
            };
          };
          ui.mover(
            [
              ['−', 'Less across', go(0, -0.5), v[0] <= 0.5],
              ['+', 'More across', go(0, 0.5), v[0] >= 5],
            ],
            'Across ' + num(v[0]) + ' cm',
          );
          ui.mover(
            [
              ['−', 'Less up', go(1, -0.5), v[1] <= 0.5],
              ['+', 'More up', go(1, 0.5), v[1] >= 5],
            ],
            'Up ' + num(v[1]) + ' cm',
          );
          return undefined;
        },
      },
      base,
    );
  }

  /** The pictures of the angles and circles parts stay, when they come before this part. */
  var pictures = Object.assign(
    {},
    typeof Angles === 'undefined' ? {} : Angles.pictures,
    typeof Circles === 'undefined' ? {} : Circles.pictures,
    {
      table: Lab.table,
      /** A regular polygon { n } or { pts }, lines: degrees of lines through the middle. */
      shape: function (ui, a) {
        var pts = corners(a[0]);
        var at = scaler(pts, 62);
        var m = poly(pts.map(at), FILL.blue, C.ink);
        (a[0].lines || []).forEach(function (g) {
          m += seg(
            [180 - Math.cos(g * RAD) * 74, 86 + Math.sin(g * RAD) * 74],
            [180 + Math.cos(g * RAD) * 74, 86 - Math.sin(g * RAD) * 74],
            C.deep,
            2,
            true,
          );
        });
        ui.scene(166, m, 'A shape with ' + pts.length + ' sides');
      },
      tree: function (ui) {
        ui.scene(206, tree([], ''), 'The family of quadrilaterals');
      },
      ring: function (ui, a) {
        ui.scene(a[0].t ? 172 : 146, ring(a[0]), 'A circle with a blue part');
      },
      tower: function (ui, a) {
        ui.scene(174, tower(a[0]), 'A ' + a[0].kind + ' on a base with ' + a[0].n + ' sides');
      },
      cubes: function (ui, a) {
        var c = cubes(a[0], a[1]);
        ui.scene(c[0], c[1], 'A building of cubes');
      },
      box: function (ui, a) {
        var c = box(a[0]);
        ui.scene(c[0], c[1], 'A box with its lengths');
      },
      /** Three views of a building of cubes, with their names. */
      views: function (ui, a) {
        var m = '';
        ['plan', 'front', 'side'].forEach(function (v, i) {
          var g = look(a[0], v);
          m +=
            squares(g, 64 + i * 116 - (g[0].length * 24) / 2, 104 - g.length * 24, 24) +
            word(64 + i * 116, 128, v, C.deep, 15);
        });
        ui.scene(138, m, 'Plan, front elevation and side elevation');
      },
    },
  );

  return {
    pictures: pictures,
    foldStep: foldStep,
    spinStep: spinStep,
    bendStep: bendStep,
    treeStep: treeStep,
    askStep: askStep,
    rollStep: rollStep,
    wireStep: wireStep,
    sizeStep: sizeStep,
    growStep: growStep,
    viewStep: viewStep,
    scaleStep: scaleStep,
  };
})();
