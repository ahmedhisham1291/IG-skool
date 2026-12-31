/* The solids part of the plain lab kit (docs/adr/0156): prisms with any end, cylinders and their nets, planes that
   cut a solid. Marker "lab-kit: with shapes solids": the flat drawings, prisms, pyramids and nets of the shapes part
   stay there and can be used too. */
var Solids = (function () {
  'use strict';
  var C = Lab.C;
  var word = Lab.word;
  var num = Lab.num;
  var PALE = '#9aa7ba';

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
      '" stroke-width="1.6" stroke-linejoin="round"' +
      (more || '') +
      '/>'
    );
  }
  function seg(a, b, color, dash) {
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
      color +
      '" stroke-width="1.6"' +
      (dash ? ' stroke-dasharray="5 4"' : '') +
      '/>'
    );
  }

  /* ---- A prism with any end ---- */
  var BACK = [0.5, 0.32];
  /** Places [x, y, z] of a solid (z goes back) to places in the scene. */
  function view(o, high) {
    var all = [];
    o.face.forEach(function (p) {
      [0, o.len].forEach(function (z) {
        all.push([p[0] + z * BACK[0], p[1] + z * BACK[1]]);
      });
    });
    var lo = [0, 1].map(function (k) {
      return Math.min.apply(
        null,
        all.map(function (p) {
          return p[k];
        }),
      );
    });
    var hi = [0, 1].map(function (k) {
      return Math.max.apply(
        null,
        all.map(function (p) {
          return p[k];
        }),
      );
    });
    var u = Math.min(230 / (hi[0] - lo[0]), (high || 140) / (hi[1] - lo[1]));
    var left = 180 - ((hi[0] - lo[0]) * u) / 2;
    return {
      h: f1((hi[1] - lo[1]) * u + 40),
      at: function (x, y, z) {
        return [
          left + (x + (z || 0) * BACK[0] - lo[0]) * u,
          14 + (hi[1] - y - (z || 0) * BACK[1]) * u,
        ];
      },
    };
  }
  /** The corners of a half circle standing on its flat side, radius r. */
  function arch(r) {
    var pts = [];
    for (var i = 0; i <= 36; i += 1)
      pts.push([r + r * Math.cos((i * Math.PI) / 36), r * Math.sin((i * Math.PI) / 36)]);
    return pts;
  }
  /**
   * A prism: { face: corners against the clock, or arch: radius; len; marks: [[x, y, z, words, dx, dy, colour]];
   * slices: how many cm are filled; dashes: [[from, to]]; cuts: planes, each a list of [x, y, z] }.
   */
  function block(o) {
    var face = o.arch ? arch(o.arch) : o.face;
    var t = { face: face, len: o.len };
    var V = view(t, o.high);
    var near = face.map(function (p) {
      return V.at(p[0], p[1], 0);
    });
    var m = '';
    // Hidden edges first: the back end.
    m += poly(
      face.map(function (p) {
        return V.at(p[0], p[1], o.len);
      }),
      'none',
      '#c3ccd8',
      ' stroke-dasharray="4 4"',
    );
    var sides = [];
    face.forEach(function (p, i) {
      var q = face[(i + 1) % face.length];
      if ((q[1] - p[1]) * BACK[0] - (q[0] - p[0]) * BACK[1] > 1e-9)
        sides.push([p, q, (p[0] + q[0]) * BACK[0] + (p[1] + q[1]) * BACK[1]]);
    });
    sides.sort(function (a, b) {
      return b[2] - a[2];
    });
    var strip = function (from, to, fill, line) {
      sides.forEach(function (s) {
        m += poly(
          [
            V.at(s[0][0], s[0][1], from),
            V.at(s[1][0], s[1][1], from),
            V.at(s[1][0], s[1][1], to),
            V.at(s[0][0], s[0][1], to),
          ],
          fill,
          line || fill,
        );
      });
    };
    strip(0, o.len, '#f1f5f9', o.arch ? '' : C.ink);
    for (var k = (o.slices || 0) - 1; k >= 0; k -= 1) strip(k, k + 1, '#f0dfba', C.deep);
    if (o.arch) {
      // A round side has no edges: only its outline.
      var far = sides.slice().sort(function (a, b) {
        return face.indexOf(a[0]) - face.indexOf(b[0]);
      });
      far.forEach(function (s) {
        m += seg(V.at(s[0][0], s[0][1], o.len), V.at(s[1][0], s[1][1], o.len), C.ink);
      });
      [far[0][0], far[far.length - 1][1]].forEach(function (p) {
        m += seg(V.at(p[0], p[1], 0), V.at(p[0], p[1], o.len), C.ink);
      });
    }
    m += poly(near, '#cfe2f3', C.ink);
    (o.dashes || []).forEach(function (l) {
      m += seg(V.at(l[0][0], l[0][1], 0), V.at(l[1][0], l[1][1], 0), C.deep, true);
    });
    (o.cuts || []).forEach(function (c) {
      m += poly(
        c.map(function (p) {
          return V.at(p[0], p[1], p[2]);
        }),
        '#c23b3b',
        C.red,
        ' fill-opacity="0.28"',
      );
    });
    (o.marks || []).forEach(function (w) {
      var p = V.at(w[0], w[1], w[2]);
      m += word(f1(p[0] + (w[4] || 0)), f1(p[1] + (w[5] || 0)), w[3], w[6] ? C[w[6]] : C.blue, 15);
    });
    return { m: m, h: V.h };
  }

  /* ---- Cylinders ---- */
  /** A cylinder that stands: { r, h, t: { r, d, h: words }, layers: true, most: [r, h] for a fixed scale }. */
  function tin(o) {
    var big = o.most || [o.r, o.h];
    var u = Math.min(200 / (2 * big[0]), 130 / (big[1] + 0.6 * big[0]));
    var rx = o.r * u;
    var ry = rx * 0.3;
    var foot = 26 + big[1] * u + 2 * 0.3 * big[0] * u - 0.3 * big[0] * u;
    var top = foot - o.h * u;
    var t = o.t || {};
    var ring = function (y, fill, dash) {
      return (
        '<ellipse cx="180" cy="' +
        f1(y) +
        '" rx="' +
        f1(rx) +
        '" ry="' +
        f1(ry) +
        '" fill="' +
        fill +
        '" stroke="' +
        C.ink +
        '" stroke-width="1.6"' +
        (dash ? ' stroke-dasharray="4 4"' : '') +
        '/>'
      );
    };
    var half = function (y, line) {
      return (
        '<path d="M' +
        f1(180 - rx) +
        ' ' +
        f1(y) +
        'A' +
        f1(rx) +
        ' ' +
        f1(ry) +
        ' 0 0 0 ' +
        f1(180 + rx) +
        ' ' +
        f1(y) +
        '" fill="none" stroke="' +
        line +
        '" stroke-width="1.4"/>'
      );
    };
    var m =
      '<path d="M' +
      f1(180 - rx) +
      ' ' +
      f1(top) +
      'V' +
      f1(foot) +
      'A' +
      f1(rx) +
      ' ' +
      f1(ry) +
      ' 0 0 0 ' +
      f1(180 + rx) +
      ' ' +
      f1(foot) +
      'V' +
      f1(top) +
      'Z" fill="#eef3f8" stroke="' +
      C.ink +
      '" stroke-width="1.6"/>';
    if (o.layers) for (var i = 1; i < o.h; i += 1) m += half(foot - i * u, PALE);
    m += ring(top, '#cfe2f3');
    if (t.d)
      m +=
        seg([180 - rx, top], [180 + rx, top], C.deep) +
        word(180, f1(top - ry - 6), t.d, C.deep, 15);
    else
      m +=
        seg([180, top], [180 + rx, top], C.deep) +
        word(f1(180 + rx / 2), f1(top - ry - 6), t.r || num(o.r) + ' cm', C.deep, 15) +
        '<circle cx="180" cy="' +
        f1(top) +
        '" r="2.6" fill="' +
        C.deep +
        '"/>';
    m +=
      seg([180 + rx + 12, top], [180 + rx + 12, foot], C.blue) +
      word(
        f1(180 + rx + 20),
        f1((top + foot) / 2 + 5),
        t.h || num(o.h) + ' cm',
        C.blue,
        15,
        'start',
      );
    return { m: m, h: f1(foot + 0.3 * big[0] * u + 12) };
  }
  /** The net of a cylinder: { r, h, ends: 0 to 2, t: { r, h, w: words } }; on: the parts that are green. */
  function tinNet(o, on) {
    var ends = o.ends === undefined ? 2 : o.ends;
    var w = 2 * Math.PI * o.r;
    var tall = o.h + 2 * o.r * ends;
    var u = Math.min(250 / w, 190 / tall);
    var x = 180 - (w * u) / 2;
    var y = 12 + (ends === 2 ? 2 * o.r * u : 0);
    var t = o.t || {};
    var look = function (id) {
      return on.indexOf(id) >= 0 ? ['#c9eadd', C.green] : ['#cfe2f3', C.ink];
    };
    var R = look('R');
    var m =
      '<rect x="' +
      f1(x) +
      '" y="' +
      f1(y) +
      '" width="' +
      f1(w * u) +
      '" height="' +
      f1(o.h * u) +
      '" fill="' +
      R[0] +
      '" stroke="' +
      R[1] +
      '" stroke-width="1.6"/>';
    for (var i = 0; i < ends; i += 1) {
      // One end stands under the rectangle, the second one above it.
      var cy = i ? y - o.r * u : y + (o.h + o.r) * u;
      var K = look('C');
      m +=
        '<circle cx="180" cy="' +
        f1(cy) +
        '" r="' +
        f1(o.r * u) +
        '" fill="' +
        K[0] +
        '" stroke="' +
        K[1] +
        '" stroke-width="1.6"/>';
      if (!i)
        m +=
          seg([180, cy], [180 + o.r * u, cy], C.deep) +
          word(f1(180 + o.r * u + 8), f1(cy + 5), t.r || num(o.r) + ' cm', C.deep, 15, 'start');
    }
    m += word(
      f1(x + w * u + 8),
      f1(y + (o.h * u) / 2 + 5),
      t.h || num(o.h) + ' cm',
      C.blue,
      15,
      'start',
    );
    m += word(180, f1(y + (o.h * u) / 2 + 5), t.w || '?', C.ink, 15);
    return { m: m, h: f1(tall * u + 26) };
  }

  /** A pyramid on a regular polygon: { n, cuts: [corners that a plane goes through] }. */
  function spire(o) {
    var at = function (i) {
      var a = ((i + 0.5) / o.n) * 2 * Math.PI + Math.PI / 2;
      return [180 + 92 * Math.cos(a), 128 + 34 * Math.sin(a)];
    };
    var top = [180, 16];
    var base = [];
    for (var i = 0; i < o.n; i += 1) base.push(at(i));
    var m = poly(base, '#cfe2f3', 'none');
    // A side is seen when its corners run with the clock on the screen.
    var seen = base.map(function (p, i) {
      var q = base[(i + 1) % o.n];
      return (q[0] - p[0]) * (top[1] - p[1]) - (q[1] - p[1]) * (top[0] - p[0]) > 0;
    });
    base.forEach(function (p, i) {
      var before = seen[(i + o.n - 1) % o.n];
      m += seg(p, base[(i + 1) % o.n], seen[i] ? C.ink : PALE, !seen[i]);
      m += seg(p, top, seen[i] || before ? C.ink : PALE, !(seen[i] || before));
    });
    return { m: m, h: 172 };
  }

  function show(ui, p, label) {
    ui.scene(p.h, p.m, label);
  }
  var pictures = Object.assign({}, Shapes.pictures, {
    table: Lab.table,
    block: function (ui, a) {
      show(ui, block(a[0]), 'A prism with its lengths');
    },
    tin: function (ui, a) {
      show(ui, tin(a[0]), 'A cylinder with its lengths');
    },
    tinNet: function (ui, a, on) {
      show(ui, tinNet(a[0], on || []), 'The net of a cylinder');
    },
    net: function (ui, a, on) {
      Shapes.put(ui, Shapes.net(a[0], on || []), 'Net');
    },
    spire: function (ui, a) {
      show(ui, spire(a[0]), 'A pyramid on a polygon with ' + a[0].n + ' sides');
    },
  });

  /**
   * First the area of the end, then slices of 1 cm: tasks [{ q, solid: as for `block`, area, ways: [[words,
   * reason]], want: how many slices, ok }].
   */
  function sliceStep(base, d) {
    return Object.assign(
      {
        start: start(d, function () {
          return { area: false, n: 0 };
        }),
        draw: function (ui, s) {
          var t = d[s.at];
          var v = s.v[s.at];
          var ok = function (k) {
            return s.v[k].area && s.v[k].n === d[k].want;
          };
          head(ui, s, d, ok, 'Prism');
          ui.eq(
            v.area
              ? num(t.area) + ' × ' + v.n + ' = ' + num(tidy(t.area * v.n)) + ' cm³'
              : 'Area of the blue end = ?',
          );
          show(
            ui,
            block(Object.assign({}, t.solid, { slices: v.n })),
            'A prism with ' + v.n + ' slices filled',
          );
          if (ok(s.at)) return Lab.finish(ui, s, d.length, ok, t.ok, 'prism');
          if (!v.area) {
            choose(ui, s, t.ways, 1, function () {
              v.area = true;
            });
            return undefined;
          }
          var go = function (n) {
            return function () {
              v.n += n;
            };
          };
          ui.line('Each slice is 1 cm thick: ' + num(t.area) + ' cm³.');
          ui.mover(
            [
              ['−', 'One slice less', go(-1), v.n === 0],
              ['+', 'One slice more', go(1), v.n === t.solid.len],
            ],
            v.n + ' of ' + t.solid.len + ' cm',
          );
          return undefined;
        },
      },
      base,
    );
  }

  /** Change a cylinder: tasks [{ q, r, h, most: [r, h], free: 'r' or 'h', want: the new length, ok }]. */
  function tinStep(base, d) {
    return Object.assign(
      {
        start: start(d, function (t) {
          return t[t.free];
        }),
        draw: function (ui, s) {
          var t = d[s.at];
          var v = s.v[s.at];
          var ok = function (k) {
            return s.v[k] === d[k].want;
          };
          head(ui, s, d, ok, 'Cylinder');
          var r = t.free === 'r' ? v : t.r;
          var h = t.free === 'h' ? v : t.h;
          ui.eq('π × ' + r + '² × ' + h + ' = ' + num(r * r * h) + 'π cm³');
          show(
            ui,
            tin({ r: r, h: h, layers: true, most: t.most }),
            'A cylinder, radius ' + r + ', height ' + h,
          );
          ui.metrics([
            ['Circle', num(r * r) + 'π cm²', 'π × ' + r + '²', 'blue'],
            [
              'Volume',
              num(r * r * h) + 'π cm³',
              'at the start ' + num(t.r * t.r * t.h) + 'π',
              ok(s.at) ? 'ok' : 'gold',
            ],
          ]);
          if (ok(s.at)) return Lab.finish(ui, s, d.length, ok, t.ok, 'cylinder');
          var go = function (n) {
            return function () {
              s.v[s.at] += n;
            };
          };
          var name = t.free === 'r' ? 'Radius' : 'Height';
          ui.mover(
            [
              ['−', name + ' less', go(-1), v === 1],
              ['+', name + ' more', go(1), v === t.most[t.free === 'r' ? 0 : 1]],
            ],
            name,
          );
          return undefined;
        },
      },
      base,
    );
  }

  /**
   * A drawing and some questions about it: tasks [{ q, asks: [{ pic, say, tiles: [[words, reason]], got: what is
   * written down, on: the parts of a net that turn green }], pic: the drawing at the end, ok }].
   */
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
          head(ui, s, d, ok, 'Solid');
          var done = t.asks.slice(0, n);
          var now = t.asks[n];
          ui.eq(
            done.length
              ? done
                  .map(function (a) {
                    return a.got;
                  })
                  .join('\n')
              : 'Total area = ?',
          );
          var on = done.reduce(function (a, x) {
            return a.concat(x.on || []);
          }, []);
          var pic = (now && now.pic) || t.pic;
          pictures[pic[0]](ui, pic.slice(1), on);
          if (ok(s.at)) return Lab.finish(ui, s, d.length, ok, t.ok, 'solid');
          ui.line(now.say);
          choose(ui, s, now.tiles, 1, function () {
            s.v[s.at] += 1;
          });
          return undefined;
        },
      },
      base,
    );
  }

  /**
   * Is this a plane of symmetry? Tasks [{ q, solid: as for `block`, planes: [[corners [x, y, z], yes, reason]], ok
   * }]: the reason is shown after a wrong answer.
   */
  function planeStep(base, d) {
    return Object.assign(
      {
        start: start(d, function () {
          return 0;
        }),
        draw: function (ui, s) {
          var t = d[s.at];
          var n = s.v[s.at];
          var ok = function (k) {
            return s.v[k] === d[k].planes.length;
          };
          head(ui, s, d, ok, 'Solid');
          var found = t.planes.slice(0, n).filter(function (p) {
            return p[1];
          });
          ui.eq('Planes of symmetry: ' + found.length);
          var here = t.planes[n];
          show(
            ui,
            block(
              Object.assign({}, t.solid, {
                cuts: here
                  ? [here[0]]
                  : found.map(function (p) {
                      return p[0];
                    }),
              }),
            ),
            here ? 'A solid with a plane' : 'A solid with all its planes of symmetry',
          );
          if (ok(s.at)) return Lab.finish(ui, s, d.length, ok, t.ok, 'solid');
          ui.line(
            'Plane ' + (n + 1) + ' of ' + t.planes.length + ': are the two parts mirror images?',
          );
          choose(
            ui,
            s,
            [
              ['Yes', here[1] ? '' : here[2]],
              ['No', here[1] ? here[2] : ''],
            ],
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
  return {
    pictures: pictures,
    sliceStep: sliceStep,
    tinStep: tinStep,
    askStep: askStep,
    planeStep: planeStep,
  };
})();
