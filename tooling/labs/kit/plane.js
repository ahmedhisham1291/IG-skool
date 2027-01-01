/* The coordinate grid of the plain lab kit (docs/adr/0156): points along a line, and shapes that move, flip,
   turn and grow. Marker "lab-kit: with plane". */
var Plane = (function () {
  'use strict';
  var C = Lab.C;
  var word = Lab.word;
  var num = Lab.num;
  var LOOK = {
    a: ['#cfe2f3', C.blue],
    b: ['#f0dfba', C.deep],
    ok: ['#c9eadd', C.green],
    bad: ['#f6dada', C.red],
    open: ['none', C.deep],
  };

  function f1(n) {
    return Math.round(n * 10) / 10;
  }
  function tidy(n) {
    return Number(n.toPrecision(10));
  }
  function pair(p) {
    return '(' + num(p[0]) + ', ' + num(p[1]) + ')';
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

  /**
   * A transformation of points: ['move', across, up], ['flip', 'x' or 'y', where the mirror line is], ['flip', 'd',
   * 1 for y = x or -1 for y = -x], ['turn', degrees clockwise, cx, cy] or ['grow', factor, cx, cy].
   */
  function apply(t, pts) {
    return pts.map(function (p) {
      var x = p[0];
      var y = p[1];
      if (t[0] === 'move') return [tidy(x + t[1]), tidy(y + t[2])];
      if (t[0] === 'flip' && t[1] === 'd') return [tidy(y * t[2]), tidy(x * t[2])];
      if (t[0] === 'flip') return t[1] === 'x' ? [tidy(2 * t[2] - x), y] : [x, tidy(2 * t[2] - y)];
      var dx = x - t[2];
      var dy = y - t[3];
      if (t[0] === 'grow') return [tidy(t[2] + t[1] * dx), tidy(t[3] + t[1] * dy)];
      for (var k = 0; k < (t[1] / 90) % 4; k += 1) {
        var old = dx;
        dx = dy;
        dy = -old;
      }
      return [tidy(t[2] + dx), tidy(t[3] + dy)];
    });
  }
  function same(a, b) {
    return JSON.stringify(a) === JSON.stringify(b);
  }

  /** The grid from [west, south] to [east, north], with numbers on both axes. */
  function grid(box, high) {
    var w = box[2] - box[0];
    var h = box[3] - box[1];
    var u = Math.min(304 / w, (high || 216) / h, 40);
    var left = (360 - w * u) / 2 + 4;
    var X = function (x) {
      return f1(left + (x - box[0]) * u);
    };
    var Y = function (y) {
      return f1(12 + (box[3] - y) * u);
    };
    var m = '';
    var by = u < 15 ? 2 : 1;
    // The axes run through 0 when the grid has a 0, with the numbers just outside of the shapes at the edge.
    var ax = box[0] <= 0 && box[2] >= 0 ? 0 : box[0];
    var ay = box[1] <= 0 && box[3] >= 0 ? 0 : box[1];
    for (var x = box[0]; x <= box[2]; x += 1) {
      m +=
        '<path d="M' +
        X(x) +
        ' ' +
        Y(box[1]) +
        'V' +
        Y(box[3]) +
        '" stroke="' +
        (x === ax ? C.ink : '#dce2ea') +
        '" stroke-width="' +
        (x === ax ? 1.5 : 1) +
        '"/>';
      if (x % by === 0) m += word(X(x), Y(box[1]) + 15, num(x), C.mute, 11);
    }
    for (var y = box[1]; y <= box[3]; y += 1) {
      m +=
        '<path d="M' +
        X(box[0]) +
        ' ' +
        Y(y) +
        'H' +
        X(box[2]) +
        '" stroke="' +
        (y === ay ? C.ink : '#dce2ea') +
        '" stroke-width="' +
        (y === ay ? 1.5 : 1) +
        '"/>';
      if (y % by === 0) m += word(X(box[0]) - 6, Y(y) + 4, num(y), C.mute, 11, 'end');
    }
    m += word(X(box[2]) + 11, Y(ay) + 4, 'x', C.mute, 13) + word(X(ax), 8, 'y', C.mute, 13);
    return {
      u: u,
      h: f1(h * u + 32),
      m: m,
      X: X,
      Y: Y,
      shape: function (pts, look, name, dash) {
        var L = LOOK[look];
        var mid = [0, 1].map(function (k) {
          return (
            pts.reduce(function (a, p) {
              return a + p[k];
            }, 0) / pts.length
          );
        });
        return (
          '<path d="M' +
          pts
            .map(function (p) {
              return X(p[0]) + ' ' + Y(p[1]);
            })
            .join('L') +
          'Z" fill="' +
          L[0] +
          '" fill-opacity="0.75" stroke="' +
          L[1] +
          '" stroke-width="1.8"' +
          (dash ? ' stroke-dasharray="5 4"' : '') +
          '/>' +
          (name ? word(X(mid[0]), Y(mid[1]) + 5, name, L[1], 14) : '')
        );
      },
      dot: function (p, name, color, side) {
        var D = {
          left: [-8, 4, 'end'],
          right: [8, 4, 'start'],
          below: [0, 18, 'middle'],
          above: [0, -8, 'middle'],
        }[side || 'right'];
        return (
          '<circle cx="' +
          X(p[0]) +
          '" cy="' +
          Y(p[1]) +
          '" r="4.5" fill="' +
          (color || C.ink) +
          '"/>' +
          (name ? word(X(p[0]) + D[0], Y(p[1]) + D[1], name, color || C.ink, 14, D[2]) : '')
        );
      },
      cross: function (p, color) {
        return (
          '<path d="M' +
          (X(p[0]) - 5) +
          ' ' +
          (Y(p[1]) - 5) +
          'l10 10m0 -10l-10 10" stroke="' +
          (color || C.red) +
          '" stroke-width="2.2"/>'
        );
      },
      line: function (a, b, color, dash) {
        return (
          '<path d="M' +
          X(a[0]) +
          ' ' +
          Y(a[1]) +
          'L' +
          X(b[0]) +
          ' ' +
          Y(b[1]) +
          '" stroke="' +
          color +
          '" stroke-width="1.8"' +
          (dash ? ' stroke-dasharray="5 4"' : '') +
          '/>'
        );
      },
      mirror: function (axis, at) {
        if (axis === 'd') {
          var low = Math.max(box[0], at > 0 ? box[1] : -box[3]);
          var top = Math.min(box[2], at > 0 ? box[3] : -box[1]);
          return this.line([low, low * at], [top, top * at], C.red, true);
        }
        return axis === 'x'
          ? this.line([at, box[1]], [at, box[3]], C.red, true)
          : this.line([box[0], at], [box[2], at], C.red, true);
      },
    };
  }
  /**
   * A drawing on the grid: { box, shapes: [[name, points, look]], dots: [[point, name, side]], lines: [[from, to]],
   * mirror: [axis, place], cross: [point], rays: [[from, to]] }.
   */
  function drawing(o) {
    var g = grid(o.box, o.high);
    var m = g.m;
    (o.shapes || []).forEach(function (t) {
      m += g.shape(t[1], t[2] || 'a', t[0]);
    });
    (o.lines || []).forEach(function (l) {
      m += g.line(l[0], l[1], C.blue);
    });
    (o.rays || []).forEach(function (l) {
      m += g.line(l[0], l[1], C.deep, true);
    });
    if (o.mirror) m += g.mirror(o.mirror[0], o.mirror[1]);
    (o.cross || []).forEach(function (p) {
      m += g.cross(p);
    });
    (o.dots || []).forEach(function (p) {
      m += g.dot(p[0], p[1], C.ink, p[2]);
    });
    return { m: m, h: g.h };
  }

  /** Walk along a line in equal parts: tasks [{ q, box, a, b, names, pieces, want, ok }]. */
  function alongStep(base, d) {
    return Object.assign(
      {
        start: start(d, function () {
          return 0;
        }),
        draw: function (ui, s) {
          var t = d[s.at];
          var k = s.v[s.at];
          var one = [tidy((t.b[0] - t.a[0]) / t.pieces), tidy((t.b[1] - t.a[1]) / t.pieces)];
          var at = [tidy(t.a[0] + k * one[0]), tidy(t.a[1] + k * one[1])];
          var ok = function (i) {
            return s.v[i] === d[i].want;
          };
          head(ui, s, d, ok, 'Line');
          ui.eq('[[' + k + '/' + t.pieces + ']] of the way: ' + pair(at));
          var g = grid(t.box);
          var m = g.m + g.line(t.a, t.b, C.blue);
          for (var i = 0; i < t.pieces; i += 1) {
            var p = [t.a[0] + i * one[0], t.a[1] + i * one[1]];
            if (i < k)
              m +=
                g.line(p, [p[0] + one[0], p[1]], C.deep) +
                g.line([p[0] + one[0], p[1]], [p[0] + one[0], p[1] + one[1]], C.deep);
            if (i) m += g.dot(p, '', '#9aa7ba');
          }
          m +=
            g.dot(t.a, t.names[0], C.ink, 'left') +
            g.dot(t.b, t.names[1], C.ink, 'right') +
            g.dot(at, '', C.red);
          ui.scene(g.h, m, 'A line in ' + t.pieces + ' equal parts, the point after ' + k);
          ui.metrics([
            ['One part', num(one[0]) + ' across', num(one[1]) + ' up', 'gold'],
            ['The point', pair(at), k + ' of ' + t.pieces + ' parts', ok(s.at) ? 'ok' : 'blue'],
          ]);
          if (ok(s.at)) return Lab.finish(ui, s, d.length, ok, t.ok, 'line');
          var go = function (n) {
            return function () {
              s.v[s.at] += n;
            };
          };
          ui.mover(
            [
              ['−', 'One part back', go(-1), k === 0],
              ['+', 'One part on', go(1), k === t.pieces],
            ],
            'Move the point',
          );
          return undefined;
        },
      },
      base,
    );
  }

  /**
   * One transformation after another: tasks [{ q, box, pts, steps: [{ say, t: the right transformation, place: where
   * its tile stands, not: [[another transformation, reason]] }], ok }]: tap the right image.
   */
  function moveStep(base, d) {
    var NAMES = ['P', 'Q', 'R'];
    return Object.assign(
      {
        start: start(d, function () {
          return 0;
        }),
        draw: function (ui, s) {
          var t = d[s.at];
          var n = s.v[s.at];
          var ok = function (k) {
            return s.v[k] === d[k].steps.length;
          };
          head(ui, s, d, ok, 'Shape');
          var done = t.steps.slice(0, n).reduce(
            function (list, x) {
              return list.concat([apply(x.t, list[list.length - 1])]);
            },
            [t.pts],
          );
          var now = done[done.length - 1];
          var g = grid(t.box);
          var m = g.m;
          if (ok(s.at)) {
            ui.eq('Object and image');
            done.forEach(function (pts, i) {
              var end = i === done.length - 1;
              m += g.shape(
                pts,
                i ? (end ? 'ok' : 'open') : 'a',
                i ? (end ? 'Image' : '') : 'A',
                i && !end,
              );
            });
            ui.scene(g.h, m, 'The object and its image');
            return Lab.finish(ui, s, d.length, ok, t.ok, 'shape');
          }
          var x = t.steps[n];
          ui.eq((t.steps.length > 1 ? n + 1 + '. ' : '') + x.say);
          var list = x.not.map(function (o) {
            return [apply(o[0], now), o[1]];
          });
          list.splice(x.place, 0, [apply(x.t, now), '']);
          if (x.t[0] === 'flip') m += g.mirror(x.t[1], x.t[2]);
          if (x.t[0] === 'turn') m += g.cross([x.t[2], x.t[3]]);
          list.forEach(function (o, i) {
            m += g.shape(o[0], s.bad === i ? 'bad' : 'open', NAMES[i], true);
          });
          m += g.shape(now, 'a', n ? 'B' : 'A');
          ui.scene(g.h, m, 'The shape and three possible images');
          choose(
            ui,
            s,
            list.map(function (o, i) {
              return [NAMES[i], o[1]];
            }),
            3,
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

  var SAY = {
    move: function (v) {
      return 'Translation {{' + num(v[1]) + '|' + num(v[2]) + '}}';
    },
    flip: function (v) {
      if (v[1] === 'd') return 'Reflection in *y* = ' + (v[2] < 0 ? '−' : '') + '*x*';
      return 'Reflection in *' + v[1] + '* = ' + num(v[2]);
    },
    turn: function (v) {
      return 'Rotation ' + v[1] + '° clockwise,\ncentre ' + pair([v[2], v[3]]);
    },
    grow: function (v) {
      return 'Enlargement, scale factor ' + num(v[1]) + ',\ncentre ' + pair([v[2], v[3]]);
    },
  };
  /** What can be changed in each kind: place in the list, words, least, most, step. */
  var TURNS = {
    move: [
      [1, 'Across', -9, 9, 1],
      [2, 'Up', -9, 9, 1],
    ],
    flip: [[2, 'Mirror line', -9, 9, 1]],
    turn: [
      [1, 'Angle', 0, 270, 90],
      [2, 'Centre x', -9, 9, 1],
      [3, 'Centre y', -9, 9, 1],
    ],
    grow: [
      [1, 'Scale factor', 1, 5, 1],
      [2, 'Centre x', -9, 9, 1],
      [3, 'Centre y', -9, 9, 1],
    ],
  };
  /**
   * Describe it: tasks [{ q, box, pts, want: the transformation, from: where the numbers start, kinds: [[words,
   * reason]] when the kind is asked first, tag: where the letter B stands when A lies inside B, ok }]: change the numbers until the dashed image lies on B.
   */
  function matchStep(base, d) {
    return Object.assign(
      {
        start: start(d, function (t) {
          return { named: !t.kinds, t: t.from.slice() };
        }),
        draw: function (ui, s) {
          var t = d[s.at];
          var v = s.v[s.at];
          var ok = function (k) {
            return s.v[k].named && same(apply(s.v[k].t, d[k].pts), apply(d[k].want, d[k].pts));
          };
          head(ui, s, d, ok, 'Pair');
          var b = apply(t.want, t.pts);
          var g = grid(t.box);
          var m = g.m + g.shape(b, 'b', t.tag ? '' : 'B') + g.shape(t.pts, 'a', 'A');
          var mine = apply(v.t, t.pts);
          if (v.named) {
            ui.eq(SAY[v.t[0]](v.t));
            if (v.t[0] === 'flip') m += g.mirror(v.t[1], v.t[2]);
            if (v.t[0] === 'grow')
              mine.forEach(function (p) {
                m += g.line([v.t[2], v.t[3]], p, '#9aa7ba', true);
              });
            if (v.t[0] === 'turn' || v.t[0] === 'grow') m += g.cross([v.t[2], v.t[3]]);
            if (ok(s.at)) m += g.shape(mine, 'ok', t.tag ? '' : 'B') + g.shape(t.pts, 'a', 'A');
            else m += g.shape(mine, 'open', '', true);
          } else ui.eq('From A to B');
          if (t.tag)
            m += word(g.X(t.tag[0]), g.Y(t.tag[1]) + 5, 'B', ok(s.at) ? C.green : C.deep, 14);
          ui.scene(
            g.h,
            '<svg x="0" y="0" width="360" height="' + g.h + '" overflow="hidden">' + m + '</svg>',
            'Shape A, shape B and the image that you make',
          );
          if (ok(s.at)) return Lab.finish(ui, s, d.length, ok, t.ok, 'pair');
          if (!v.named) {
            choose(ui, s, t.kinds, t.kinds.length, function () {
              v.named = true;
            });
            return undefined;
          }
          TURNS[v.t[0]].forEach(function (r) {
            var go = function (n) {
              return function () {
                v.t[r[0]] = tidy(v.t[r[0]] + n);
              };
            };
            ui.mover(
              [
                ['−', r[1] + ' less', go(-r[4]), v.t[r[0]] <= r[2]],
                ['+', r[1] + ' more', go(r[4]), v.t[r[0]] >= r[3]],
              ],
              r[1].replace(/ ([xy])$/, ' *$1*'),
            );
          });
          return undefined;
        },
      },
      base,
    );
  }

  /** A rectangle that grows: tasks [{ q, w, h, unit, most, want: scale factor, ok }]. */
  function sizeStep(base, d) {
    return Object.assign(
      {
        start: start(d, function () {
          return 1;
        }),
        draw: function (ui, s) {
          var t = d[s.at];
          var k = s.v[s.at];
          var ok = function (i) {
            return s.v[i] === d[i].want;
          };
          head(ui, s, d, ok, 'Rectangle');
          ui.eq('Scale factor ' + k);
          var u = Math.min(300 / (t.w * t.most), 170 / (t.h * t.most));
          var left = (360 - t.w * k * u) / 2;
          var m = '';
          for (var i = 0; i < k; i += 1)
            for (var j = 0; j < k; j += 1)
              m +=
                '<rect x="' +
                f1(left + i * t.w * u) +
                '" y="' +
                f1(10 + (t.most * t.h - (j + 1) * t.h) * u) +
                '" width="' +
                f1(t.w * u) +
                '" height="' +
                f1(t.h * u) +
                '" fill="' +
                (i || j ? '#e8f1fa' : '#f0dfba') +
                '" stroke="' +
                (i || j ? '#7fa6cc' : C.deep) +
                '" stroke-width="1.4"/>';
          var foot = 10 + t.most * t.h * u;
          m +=
            '<rect x="' +
            f1(left) +
            '" y="' +
            f1(foot - t.h * k * u) +
            '" width="' +
            f1(t.w * k * u) +
            '" height="' +
            f1(t.h * k * u) +
            '" fill="none" stroke="' +
            C.ink +
            '" stroke-width="2"/>' +
            word(180, f1(foot + 18), num(t.w * k) + ' cm by ' + num(t.h * k) + ' cm', C.ink, 14);
          ui.scene(f1(foot + 26), m, k * k + ' copies of the first rectangle');
          ui.metrics([
            [
              'Perimeter',
              num(2 * (t.w + t.h) * k) + ' cm',
              'first ' + 2 * (t.w + t.h) + ' cm, now × ' + k,
              'blue',
            ],
            [
              'Area',
              num(t.w * t.h * k * k) + ' cm²',
              'first ' + t.w * t.h + ' cm², now × ' + k * k,
              ok(s.at) ? 'ok' : 'gold',
            ],
          ]);
          if (ok(s.at)) return Lab.finish(ui, s, d.length, ok, t.ok, 'rectangle');
          var go = function (n) {
            return function () {
              s.v[s.at] += n;
            };
          };
          ui.mover(
            [
              ['−', 'Scale factor less', go(-1), k === 1],
              ['+', 'Scale factor more', go(1), k === t.most],
            ],
            'Scale factor',
          );
          return undefined;
        },
      },
      base,
    );
  }

  /**
   * Enlarge corner by corner: tasks [{ q, box, pts, c: centre, k, places: where the right tile stands for each
   * corner, ok }]. The wrong tiles are the usual mistakes: k times the point, and k added.
   */
  function cornerStep(base, d) {
    var list = function (t, i) {
      var p = t.pts[i];
      var side = function (n) {
        return n > 0 ? 1 : n < 0 ? -1 : 0;
      };
      var right = apply(['grow', t.k, t.c[0], t.c[1]], [p])[0];
      var wrong = [
        [
          [p[0] * t.k, p[1] * t.k],
          'That multiplies the coordinates. Count from the centre and multiply that.',
        ],
        [
          [p[0] + side(p[0] - t.c[0]) * t.k, p[1] + side(p[1] - t.c[1]) * t.k],
          'An enlargement multiplies the steps, it does not add.',
        ],
      ].filter(function (w, n, all) {
        return !same(w[0], right) && (n === 0 || !same(w[0], all[0][0]));
      });
      wrong.splice(Math.min(t.places[i], wrong.length), 0, [right, '']);
      return wrong;
    };
    return Object.assign(
      {
        start: start(d, function () {
          return 0;
        }),
        draw: function (ui, s) {
          var t = d[s.at];
          var n = s.v[s.at];
          var ok = function (i) {
            return s.v[i] === d[i].pts.length;
          };
          head(ui, s, d, ok, 'Shape');
          var image = apply(['grow', t.k, t.c[0], t.c[1]], t.pts);
          var g = grid(t.box);
          var m = g.m;
          if (ok(s.at)) m += g.shape(image, 'ok', '');
          m += g.shape(t.pts, 'a', '');
          for (var i = 0; i < Math.min(n + 1, t.pts.length); i += 1) {
            if (i < n) m += g.line(t.c, image[i], C.green, true) + g.dot(image[i], '', C.green);
            else m += g.line(t.c, t.pts[i], C.red) + g.dot(t.pts[i], '', C.red);
          }
          m += g.cross(t.c);
          if (!ok(s.at)) {
            var dx = t.pts[n][0] - t.c[0];
            var dy = t.pts[n][1] - t.c[1];
            var way = function (v, plus, minus) {
              return v === 0 ? '' : Math.abs(v) + (v > 0 ? plus : minus);
            };
            ui.eq(
              pair(t.pts[n]) +
                ' is ' +
                ([way(dx, ' right', ' left'), way(dy, ' up', ' down')].filter(Boolean).join(', ') ||
                  'the centre'),
            );
          } else ui.eq('Scale factor ' + t.k + ', centre ' + pair(t.c));
          ui.scene(g.h, m, 'The shape, its centre and ' + n + ' corners of the image');
          if (ok(s.at)) return Lab.finish(ui, s, d.length, ok, t.ok, 'shape');
          ui.line('Where does the red corner go?');
          choose(
            ui,
            s,
            list(t, n).map(function (w) {
              return [pair(w[0]), w[1]];
            }),
            3,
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
  return {
    pictures: {
      table: Lab.table,
      grid: function (ui, a) {
        var p = drawing(a[0]);
        ui.scene(p.h, p.m, 'A coordinate grid');
      },
    },
    apply: apply,
    grid: grid,
    pair: pair,
    alongStep: alongStep,
    moveStep: moveStep,
    matchStep: matchStep,
    sizeStep: sizeStep,
    cornerStep: cornerStep,
  };
})();
