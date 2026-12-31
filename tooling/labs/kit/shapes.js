/* The shape part of the plain lab kit (docs/adr/0156): flat shapes, prisms, pyramids and nets drawn
   from their real lengths, and the steps built round them. Marker "lab-kit: with shapes". */
var Shapes = (function () {
  'use strict';
  var C = Lab.C;
  var word = Lab.word;
  var num = Lab.num;
  var FILL = {
    blue: '#cfe2f3',
    gold: '#f0dfba',
    green: '#c9eadd',
    red: '#f3cfcf',
    white: '#ffffff',
    grey: '#e3e8ef',
  };

  function f1(n) {
    return Math.round(n * 10) / 10;
  }
  function path(pts, fill, line, more) {
    return (
      '<polygon points="' +
      pts
        .map(function (p) {
          return f1(p[0]) + ',' + f1(p[1]);
        })
        .join(' ') +
      '" fill="' +
      fill +
      '" stroke="' +
      (line || C.ink) +
      '" stroke-width="1.8" stroke-linejoin="round"' +
      (more || '') +
      '/>'
    );
  }
  function dash(p, q, colour) {
    return (
      '<path d="M' +
      f1(p[0]) +
      ' ' +
      f1(p[1]) +
      'L' +
      f1(q[0]) +
      ' ' +
      f1(q[1]) +
      '" stroke="' +
      (colour || C.deep) +
      '" stroke-width="1.8" stroke-dasharray="5 4" fill="none"/>'
    );
  }
  /** Puts drawings made in real lengths (y up) into a box of the scene. */
  function fit(pts, wide, high, top) {
    var xs = pts.map(function (p) {
      return p[0];
    });
    var ys = pts.map(function (p) {
      return p[1];
    });
    var x0 = Math.min.apply(null, xs);
    var y0 = Math.min.apply(null, ys);
    var w = Math.max.apply(null, xs) - x0;
    var h = Math.max.apply(null, ys) - y0;
    var u = Math.min(wide / w, high / h);
    return {
      u: u,
      at: function (x, y) {
        return [180 - (w * u) / 2 + (x - x0) * u, top + (y0 + h - y) * u];
      },
      low: top + h * u,
    };
  }
  function size(o, k) {
    if (o.t && o.t[k] !== undefined) return o.t[k];
    return o[k] === undefined ? '' : num(o[k]) + ' ' + (o.unit || 'cm');
  }
  function corner(p, side) {
    return (
      '<path d="M' +
      f1(p[0] + 9 * side) +
      ' ' +
      f1(p[1]) +
      'v-9h' +
      -9 * side +
      '" stroke="' +
      C.deep +
      '" stroke-width="1.4" fill="none"/>'
    );
  }
  /**
   * Flat shapes: polys [[points, colour]], text [[x, y, words, colour]], lines [[x, y, x, y]] dashed.
   * Everything in real lengths; the picture finds its own scale.
   */
  function flat(o) {
    var all = o.polys.reduce(function (a, p) {
      return a.concat(p[0]);
    }, []);
    var F = fit(all, o.wide || 230, o.high || 130, 24);
    var m = o.polys
      .map(function (p) {
        return path(
          p[0].map(function (q) {
            return F.at(q[0], q[1]);
          }),
          FILL[p[1] || 'blue'],
        );
      })
      .join('');
    (o.lines || []).forEach(function (l) {
      m += dash(F.at(l[0], l[1]), F.at(l[2], l[3]));
    });
    (o.text || []).forEach(function (t) {
      var p = F.at(t[0], t[1]);
      m += word(f1(p[0] + (t[4] || 0)), f1(p[1] + (t[5] || 0) + 5), t[2], C[t[3]] || C.ink, 15);
    });
    return { m: m, h: F.low + 30 };
  }
  /** A trapezium: a on top, b below, h high, k: how far the top starts to the right. */
  function trapezium(o) {
    var k = o.k === undefined ? (o.b - o.a) / 2 : o.k;
    var pts = [
      [0, 0],
      [o.b, 0],
      [k + o.a, o.h],
      [k, o.h],
    ];
    var F = fit(pts, 220, 130, 28);
    var P = pts.map(function (p) {
      return F.at(p[0], p[1]);
    });
    var x = o.at === undefined ? k + o.a * 0.35 : o.at;
    var foot = F.at(x, 0);
    var top = F.at(x, o.h);
    var mid = (foot[1] + top[1]) / 2 + 5;
    return {
      m:
        path(P, FILL[o.fill || 'blue']) +
        dash(foot, top) +
        (x > 0 && x < o.b ? corner(foot, 1) : '') +
        word(f1((P[2][0] + P[3][0]) / 2), f1(P[3][1] - 9), size(o, 'a'), C.blue) +
        word(f1((P[0][0] + P[1][0]) / 2), f1(P[0][1] + 21), size(o, 'b'), C.blue) +
        word(f1(foot[0] + 7), f1(mid), size(o, 'h'), C.deep, 15, 'start') +
        (o.s || (o.t && o.t.s)
          ? word(f1((P[1][0] + P[2][0]) / 2 + 8), f1(mid), size(o, 's'), C.mute, 15, 'start')
          : ''),
      h: F.low + 30,
    };
  }
  function front(o) {
    var a = o.a === undefined ? o.b / 2 : o.a;
    if (o.r)
      return [
        [0, 0],
        [o.b, 0],
        [o.b, o.r],
        [a, o.r + o.h],
        [0, o.r],
      ];
    return [
      [0, 0],
      [o.b, 0],
      [a, o.h],
    ];
  }
  /** A prism: triangle b by h (top corner over a), or a house front with walls r; length l. */
  function prism(o, high) {
    var a = o.a === undefined ? o.b / 2 : o.a;
    var r = o.r || 0;
    var F0 = front(o);
    var d = [o.l * 0.52, o.l * 0.3];
    var far = F0.map(function (p) {
      return [p[0] + d[0], p[1] + d[1]];
    });
    var F = fit(F0.concat(far), 236, high || 134, 20);
    var P = F0.map(function (p) {
      return F.at(p[0], p[1]);
    });
    var Q = far.map(function (p) {
      return F.at(p[0], p[1]);
    });
    var m = '';
    F0.forEach(function (p, i) {
      var j = (i + 1) % F0.length;
      var q = F0[j];
      // A side is seen when its outward normal points the way the length goes back.
      if ((q[1] - p[1]) * d[0] - (q[0] - p[0]) * d[1] > 1e-9)
        m += path([P[i], P[j], Q[j], Q[i]], i ? '#f6f9fc' : FILL.grey);
    });
    m += path(P, FILL.blue);
    var foot = F.at(a, r);
    var top = F.at(a, r + o.h);
    var edge = a === 0;
    // The height is written where the triangle has more room.
    var left = edge || (a > o.b / 2 && !o.s);
    if (r) m += dash(F.at(0, r), F.at(o.b, r));
    if (!edge) m += dash(foot, top) + corner(foot, 1);
    else m += corner(foot, 1);
    m += word(f1((P[0][0] + P[1][0]) / 2), f1(P[0][1] + 21), size(o, 'b'), C.blue);
    m += word(
      f1(foot[0] + (left ? -7 : 6)),
      f1(foot[1] - (foot[1] - top[1]) * (r ? 0.4 : 0.36)),
      size(o, 'h'),
      C.deep,
      15,
      left ? 'end' : 'start',
    );
    if (r)
      m += word(f1(P[0][0] - 7), f1((P[0][1] + P[4][1]) / 2 + 5), size(o, 'r'), C.ink, 15, 'end');
    m += word(
      f1((P[1][0] + Q[1][0]) / 2 + 9),
      f1((P[1][1] + Q[1][1]) / 2 + 15),
      size(o, 'l'),
      C.green,
      15,
      'start',
    );
    if (o.s || (o.t && o.t.s))
      m += word(
        // With an upright left side the sloping side is the right one.
        f1(edge ? (P[1][0] + P[2][0]) / 2 + 9 : (P[0][0] + P[2][0]) / 2 - 9),
        f1((P[0][1] + P[2][1]) / 2),
        size(o, 's'),
        C.mute,
        15,
        edge ? 'start' : 'end',
      );
    return { m: m, h: F.low + 30 };
  }
  /** A pyramid on a square base b (or a triangular one: o.three), face height h, height up v. */
  function pyramid(o) {
    var three = o.three;
    var B = three
      ? [
          [70, 160],
          [230, 172],
          [268, 118],
        ]
      : [
          [70, 172],
          [216, 172],
          [290, 128],
          [144, 128],
        ];
    var T = three ? [176, 26] : [180, 26];
    var mid = [(B[0][0] + B[1][0]) / 2, (B[0][1] + B[1][1]) / 2];
    var m = path([B[1], B[2], T], '#f6f9fc') + path([B[0], B[1], T], FILL.blue);
    if (!three) {
      m += dash(B[0], B[3], '#9aa7ba') + dash(B[3], B[2], '#9aa7ba') + dash(B[3], T, '#9aa7ba');
      if (o.v || (o.t && o.t.v))
        m += dash([180, 150], T, C.red) + word(186, 108, size(o, 'v'), C.red, 15, 'start');
    } else m += dash(B[0], B[2], '#9aa7ba');
    m +=
      dash(mid, T) +
      word(mid[0] - 2, three ? 146 : 156, size(o, 'h'), C.deep, 15, 'end') +
      word(mid[0], mid[1] + 21, size(o, 'b'), C.blue);
    return { m: m, h: 202 };
  }
  /** The faces of a net, in real lengths: [[letter, points]]. */
  function netFaces(o) {
    if (o.kind === 'prism') {
      var a = o.a === undefined ? o.b / 2 : o.a;
      var box = function (x, w) {
        return [
          [x, 0],
          [x + w, 0],
          [x + w, o.l],
          [x, o.l],
        ];
      };
      return [
        ['A', box(-o.s1, o.s1)],
        ['B', box(0, o.b)],
        ['C', box(o.b, o.s2)],
        [
          'D',
          [
            [0, o.l],
            [o.b, o.l],
            [a, o.l + o.h],
          ],
        ],
        [
          'E',
          [
            [0, 0],
            [o.b, 0],
            [a, -o.h],
          ],
        ],
      ];
    }
    var b = o.b;
    var h = o.h;
    if (o.three) {
      return [
        [
          'A',
          [
            [0, 0],
            [b, 0],
            [b / 2, h],
          ],
        ],
        [
          'B',
          [
            [0, 0],
            [b, 0],
            [b / 2, -h],
          ],
        ],
        [
          'C',
          [
            [0, 0],
            [b / 2, h],
            [-b / 2, h],
          ],
        ],
        [
          'D',
          [
            [b, 0],
            [b / 2, h],
            [b * 1.5, h],
          ],
        ],
      ];
    }
    return [
      [
        'A',
        [
          [0, 0],
          [b, 0],
          [b, b],
          [0, b],
        ],
      ],
      [
        'B',
        [
          [0, b],
          [b, b],
          [b / 2, b + h],
        ],
      ],
      [
        'C',
        [
          [b, 0],
          [b, b],
          [b + h, b / 2],
        ],
      ],
      [
        'D',
        [
          [0, 0],
          [b, 0],
          [b / 2, -h],
        ],
      ],
      [
        'E',
        [
          [0, 0],
          [0, b],
          [-h, b / 2],
        ],
      ],
    ];
  }
  /** A net; on: the letters that are counted already, with what is written on them. */
  function net(o, on, high) {
    var faces = netFaces(o);
    var F = fit(
      faces.reduce(function (a, f) {
        return a.concat(f[1]);
      }, []),
      310,
      high || 190,
      8,
    );
    return {
      m:
        faces
          .map(function (f) {
            var P = f[1].map(function (p) {
              return F.at(p[0], p[1]);
            });
            var x =
              P.reduce(function (t, p) {
                return t + p[0];
              }, 0) / P.length;
            var y =
              P.reduce(function (t, p) {
                return t + p[1];
              }, 0) / P.length;
            var done = on && on.indexOf(f[0]) >= 0;
            return (
              '<g class="drag" data-h="' +
              f[0] +
              '">' +
              path(P, done ? FILL.green : f[1].length === 3 ? FILL.gold : FILL.blue) +
              word(f1(x), f1(y + 6), f[0], C.ink, 16) +
              '</g>'
            );
          })
          .join('') +
        (o.lines || [])
          .map(function (l) {
            return dash(F.at(l[0], l[1]), F.at(l[2], l[3]));
          })
          .join('') +
        (o.marks || [])
          .map(function (t) {
            var p = F.at(t[0], t[1]);
            return word(f1(p[0] + (t[3] || 0)), f1(p[1] + (t[4] || 0) + 5), t[2], C.mute, 13);
          })
          .join(''),
      h: F.low + 14,
    };
  }
  /** The front of a house: the parts R (wall) and T (roof) to tap. */
  function house(o, on) {
    var c = prism(o);
    if (!on) return c;
    var F0 = front(o);
    var d = [o.l * 0.52, o.l * 0.3];
    var F = fit(
      F0.concat(
        F0.map(function (p) {
          return [p[0] + d[0], p[1] + d[1]];
        }),
      ),
      236,
      134,
      20,
    );
    var P = function (list) {
      return list.map(function (p) {
        return F.at(p[0], p[1]);
      });
    };
    var part = function (id, pts) {
      return (
        '<g class="drag" data-h="' +
        id +
        '">' +
        path(P(pts), on.indexOf(id) >= 0 ? FILL.green : 'transparent') +
        '</g>'
      );
    };
    c.m =
      c.m.replace(/<text[\s\S]*$/, '') +
      part('R', F0.slice(0, 3).concat([F0[4]])) +
      part('T', F0.slice(2)) +
      c.m.slice(c.m.search(/<text/));
    return c;
  }
  function put(ui, c, label) {
    ui.scene(Math.round(c.h), c.m, label);
  }
  var pictures = {
    flat: function (ui, a) {
      put(ui, flat(a[0]), 'Shape with its lengths');
    },
    trapezium: function (ui, a) {
      put(ui, trapezium(a[0]), 'Trapezium with its lengths');
    },
    prism: function (ui, a) {
      put(ui, prism(a[0]), 'Prism with its lengths');
    },
    pyramid: function (ui, a) {
      put(ui, pyramid(a[0]), 'Pyramid with its lengths');
    },
    net: function (ui, a) {
      put(ui, net(a[0]), 'Net of a solid');
    },
  };

  /* ---- Steps ---- */
  /** Groups of 5 miles and 8 km: tasks [{ q, n, ok }]: n groups. */
  function groupStep(base, d) {
    return Object.assign(
      {
        start: function () {
          return {
            at: 0,
            n: 1,
            got: d.tasks.map(function () {
              return false;
            }),
          };
        },
        draw: function (ui, s) {
          var t = d.tasks[s.at];
          if (s.n === t.n) s.got[s.at] = true;
          var ok = function (k) {
            return s.got[k];
          };
          var X = function (i) {
            return 26 + i * 38.5;
          };
          var m = '';
          for (var i = 0; i < 8; i += 1) {
            m +=
              '<rect x="' +
              X(i) +
              '" y="40" width="38.5" height="30" fill="' +
              (i < s.n ? '#7fb0dc' : '#fff') +
              '" stroke="' +
              C.ink +
              '"/>' +
              '<rect x="' +
              X(i) +
              '" y="70" width="38.5" height="30" fill="' +
              (i < s.n ? '#e3bc6e' : '#fff') +
              '" stroke="' +
              C.ink +
              '"/>';
          }
          for (var j = 0; j <= 8; j += 1)
            m +=
              word(X(j), 32, String(j * 5), C.blue, 12) +
              word(X(j), 117, String(j * 8), C.deep, 12);
          ui.pick(d.tasks.length, s.at, ok, 'Task', function (k) {
            s.at = k;
          });
          ui.task('Your task', t.q);
          ui.eq(s.n * 5 + ' miles = ' + s.n * 8 + ' km');
          ui.scene(
            126,
            m + word(180, 14, 'miles', C.blue, 13) + '',
            'Bars of 5 miles and 8 kilometres',
          );
          ui.line('Every block is 5 miles, and that is about 8 km.');
          var go = function (k) {
            return function () {
              s.n += k;
            };
          };
          ui.mover(
            [
              ['−', 'One group less', go(-1), s.n === 1],
              ['+', 'One group more', go(1), s.n === 8],
            ],
            s.n + (s.n === 1 ? ' group' : ' groups'),
          );
          ui.metrics([
            ['Miles', String(s.n * 5), s.n + ' × 5', 'blue'],
            ['Kilometres', String(s.n * 8), s.n + ' × 8', 'gold'],
          ]);
          if (s.got[s.at] && s.n === t.n)
            return Lab.finish(ui, s, d.tasks.length, ok, t.ok, 'task');
          return undefined;
        },
      },
      base,
    );
  }
  /** Slide an upside-down copy of a trapezium against it: tasks [{ a, b, h, k }]. */
  function joinStep(base, d) {
    var gap = 3;
    return Object.assign(
      {
        start: function () {
          return {
            at: 0,
            x: d.map(function () {
              return gap;
            }),
          };
        },
        drag: function (s, id, dx, dy, from) {
          var u = 330 / (d[s.at].a + d[s.at].b + d[s.at].k + gap);
          s.x[s.at] = Math.max(0, Math.min(gap, Math.round(from.x[s.at] + dx / u)));
        },
        draw: function (ui, s) {
          var t = d[s.at];
          var x = s.x[s.at];
          var ok = function (k) {
            return s.x[k] === 0;
          };
          var u = Math.min(330 / (t.a + t.b + t.k + gap), 34);
          var at = function (p) {
            return [14 + p[0] * u, 24 + (t.h - p[1]) * u];
          };
          var one = [
            [0, 0],
            [t.b, 0],
            [t.k + t.a, t.h],
            [t.k, t.h],
          ].map(at);
          // The copy, turned by 180 degrees: its short side lies on the base line.
          var c = t.b + x;
          var over = t.b - t.k - t.a;
          var two = [
            [c, 0],
            [c + t.a, 0],
            [c + t.a + t.k, t.h],
            [c - over, t.h],
          ].map(at);
          var sum = t.a + t.b;
          ui.pick(d.length, s.at, ok, 'Shape', function (k) {
            s.at = k;
          });
          ui.task(
            'Your task',
            ok(s.at)
              ? 'Two trapezia make one parallelogram.'
              : 'Slide the gold copy to the blue trapezium. Which shape do they make?',
          );
          ui.eq(
            ok(s.at)
              ? '(' + t.a + ' + ' + t.b + ') × ' + t.h + ' ÷ 2 = ' + (sum * t.h) / 2 + ' cm²'
              : 'Area = ?',
          );
          ui.scene(
            Math.round(t.h * u + 54),
            path(one, FILL.blue) +
              '<g' +
              (x ? Kit.piece('h', 'copy', 'The copy: slide it left') : '') +
              '>' +
              path(two, FILL.gold) +
              '</g>' +
              word(f1((one[2][0] + one[3][0]) / 2), 17, t.a + ' cm', C.blue) +
              word(f1((one[0][0] + one[1][0]) / 2), f1(one[0][1] + 21), t.b + ' cm', C.blue) +
              word(f1((two[0][0] + two[1][0]) / 2), f1(one[0][1] + 21), t.a + ' cm', C.deep) +
              word(f1((two[2][0] + two[3][0]) / 2), 17, t.b + ' cm', C.deep),
            'A trapezium and a copy of it',
          );
          if (!ok(s.at)) {
            ui.line('Drag it with your finger, or use the arrow.');
            ui.mover(
              [
                [
                  '←',
                  'Slide left',
                  function () {
                    s.x[s.at] -= 1;
                  },
                ],
                [
                  '→',
                  'Slide right',
                  function () {
                    s.x[s.at] += 1;
                  },
                  x === gap,
                ],
              ],
              x + ' cm away',
            );
            return undefined;
          }
          ui.metrics([
            ['Base of both', sum + ' cm', t.a + ' + ' + t.b, 'blue'],
            ['Height', t.h + ' cm', 'straight up', 'gold'],
            ['One of them', (sum * t.h) / 2 + ' cm²', 'half of ' + sum * t.h, 'ok'],
          ]);
          return Lab.finish(
            ui,
            s,
            d.length,
            ok,
            'The parallelogram is ' +
              sum +
              ' × ' +
              t.h +
              ' = ' +
              sum * t.h +
              ' cm². One trapezium is half of it.',
            'shape',
          );
        },
      },
      base,
    );
  }
  /** Where to take the half: tasks [{ a, b, h, best: 'sum' | 'height' | 'end' }]. */
  function halfStep(base, d) {
    return Object.assign(
      {
        start: function () {
          return {
            at: 0,
            see: d.map(function () {
              return null;
            }),
          };
        },
        draw: function (ui, s) {
          var t = d[s.at];
          var sum = t.a + t.b;
          var way = s.see[s.at];
          var ok = function (k) {
            return s.see[k] === d[k].best;
          };
          var area = num((sum * t.h) / 2);
          var line = {
            sum: num(sum / 2) + ' × ' + t.h,
            height: sum + ' × ' + num(t.h / 2),
            end: sum * t.h + ' ÷ 2',
            both: num(sum / 2) + ' × ' + num(t.h / 2),
          };
          ui.pick(d.length, s.at, ok, 'Shape', function (k) {
            s.at = k;
          });
          ui.task('Your task', 'Take the half where you need no decimals.');
          ui.eq(
            way
              ? line[way] + ' = ' + (way === 'both' ? num((sum * t.h) / 4) : area)
              : '(' + t.a + ' + ' + t.b + ') × ' + t.h + ' ÷ 2',
          );
          put(ui, trapezium({ a: t.a, b: t.b, h: t.h, k: t.k }), 'Trapezium');
          ui.board(
            [
              ['sum', 'Halve the sum, ' + sum],
              ['height', 'Halve the height, ' + t.h],
              ['end', 'Halve at the end'],
              ['both', 'Halve the sum and the height'],
            ].map(function (w) {
              return {
                t: w[1],
                cls: 'word' + (way === w[0] ? (ok(s.at) ? ' good' : ' bad') : ''),
                tap: function () {
                  s.see[s.at] = w[0];
                },
              };
            }),
            2,
            'act',
          );
          if (way === null) return undefined;
          if (ok(s.at)) return Lab.finish(ui, s, d.length, ok, t.ok, 'shape');
          return ui.say(
            way === 'both'
              ? 'You took the half twice. That gives only a quarter of the parallelogram.'
              : 'The answer ' +
                  area +
                  ' is right, but you had to use ' +
                  (way === 'end' ? 'a big number.' : 'a decimal.') +
                  ' Find an easier way.',
            'bad',
          );
        },
      },
      base,
    );
  }
  /** Change one length of a triangular prism: tasks [{ q, p, vary, min, max, want | moves, ok }]. */
  function varyStep(base, d) {
    return Object.assign(
      {
        start: function () {
          return {
            at: 0,
            v: d.map(function (t) {
              return t.p[t.vary];
            }),
            n: d.map(function () {
              return 0;
            }),
          };
        },
        draw: function (ui, s) {
          var t = d[s.at];
          var solid = function (k) {
            var p = Object.assign({}, d[k].p);
            p[d[k].vary] = s.v[k];
            return p;
          };
          var vol = function (k) {
            var p = solid(k);
            return (p.b * p.h * p.l) / 2;
          };
          var ok = function (k) {
            return d[k].moves ? s.n[k] >= d[k].moves : vol(k) === d[k].want;
          };
          var p = solid(s.at);
          var name = { l: 'Length', h: 'Height', b: 'Base', a: 'Top corner' }[t.vary];
          ui.pick(d.length, s.at, ok, 'Prism', function (k) {
            s.at = k;
          });
          ui.task('Your task', t.q);
          ui.eq(
            '½ × ' +
              num(p.b) +
              ' × ' +
              num(p.h) +
              ' × ' +
              num(p.l) +
              ' = ' +
              num(vol(s.at)) +
              ' cm³',
          );
          put(ui, prism(p, 120), 'Triangular prism');
          var go = function (k) {
            return function () {
              s.v[s.at] += k;
              s.n[s.at] += 1;
            };
          };
          ui.mover(
            [
              ['−', t.vary === 'a' ? 'Move left' : 'Shorter', go(-1), s.v[s.at] <= t.min],
              ['+', t.vary === 'a' ? 'Move right' : 'Longer', go(1), s.v[s.at] >= t.max],
            ],
            name + ' ' + num(s.v[s.at]) + ' cm',
          );
          ui.metrics([
            [
              'End triangle',
              num((p.b * p.h) / 2) + ' cm²',
              '½ × ' + num(p.b) + ' × ' + num(p.h),
              'blue',
            ],
            ['Length', num(p.l) + ' cm', 'from end to end', ''],
            [
              'Volume',
              num(vol(s.at)) + ' cm³',
              num((p.b * p.h) / 2) + ' × ' + num(p.l),
              ok(s.at) ? 'ok' : 'gold',
            ],
          ]);
          if (ok(s.at)) return Lab.finish(ui, s, d.length, ok, t.ok, 'prism');
          return undefined;
        },
      },
      base,
    );
  }
  /** Add a solid up part by part: tasks [{ q, net | house, parts: [[id, name, sum, area]], ok, then }]. */
  function partsStep(base, d) {
    var one = function (s, id) {
      var t = d[s.at];
      var known = t.parts.some(function (p) {
        return p[0] === id;
      });
      if (known && s.on[s.at].indexOf(id) < 0) s.on[s.at].push(id);
    };
    return Object.assign(
      {
        start: function () {
          return {
            at: 0,
            on: d.map(function () {
              return [];
            }),
          };
        },
        tap: one,
        draw: function (ui, s) {
          var t = d[s.at];
          var on = s.on[s.at];
          var ok = function (k) {
            return s.on[k].length === d[k].parts.length;
          };
          var got = on.map(function (id) {
            return t.parts.filter(function (p) {
              return p[0] === id;
            })[0];
          });
          var total = got.reduce(function (a, p) {
            return a + p[3];
          }, 0);
          ui.pick(d.length, s.at, ok, 'Solid', function (k) {
            s.at = k;
          });
          ui.task('Your task', t.q);
          ui.eq(
            got.length
              ? got
                  .map(function (p) {
                    return num(p[3]);
                  })
                  .join(' + ') +
                  (got.length > 1 ? ' = ' + num(total) : '') +
                  ' cm²'
              : 'Total = 0 cm²',
          );
          put(ui, t.net ? net(t.net, on) : house(t.house, on), t.net ? 'Net' : 'Prism');
          ui.board(
            t.parts.map(function (p) {
              var had = on.indexOf(p[0]) >= 0;
              return {
                t: had ? p[1] + ': ' + p[2] : p[1],
                cls: 'word' + (had ? ' good' : ''),
                off: had,
                label: p[1],
                tap: function () {
                  one(s, p[0]);
                },
              };
            }),
            t.cols || 2,
            'act',
          );
          if (ok(s.at)) return Lab.finish(ui, s, d.length, ok, t.ok, 'solid');
          return undefined;
        },
      },
      base,
    );
  }
  return {
    pictures: pictures,
    groupStep: groupStep,
    joinStep: joinStep,
    halfStep: halfStep,
    varyStep: varyStep,
    partsStep: partsStep,
    net: net,
    put: put,
  };
})();
