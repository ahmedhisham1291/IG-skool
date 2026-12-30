/* The circle part of the plain lab kit (docs/adr/0156): circles, parts of circles and shapes made
   with them, drawn from their real lengths, and the steps built round them. Marker "lab-kit: with
   circles". */
var Circles = (function () {
  'use strict';
  var C = Lab.C;
  var word = Lab.word;
  var num = Lab.num;
  var FILL = { blue: '#cfe2f3', gold: '#f0dfba', green: '#c9eadd', white: '#ffffff' };

  function f1(n) {
    return Math.round(n * 10) / 10;
  }
  function tidy(n) {
    return Math.round(n * 1e6) / 1e6;
  }
  /** Points on a circle from one angle to another (degrees, anticlockwise from the right). */
  function arc(cx, cy, r, from, to) {
    var out = [];
    var n = Math.max(2, Math.ceil(Math.abs(to - from) / 3));
    for (var i = 0; i <= n; i += 1) {
      var a = ((from + ((to - from) * i) / n) * Math.PI) / 180;
      out.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]);
    }
    return out;
  }
  /** The outline of a piece: ['poly', points, colour] or ['arc', cx, cy, r, from, to, colour]. */
  function outline(p) {
    if (p[0] === 'poly') return p[1];
    var pts = arc(p[1], p[2], p[3], p[4], p[5]);
    var turn = Math.abs(p[5] - p[4]);
    return turn === 360 || turn === 180 ? pts : pts.concat([[p[1], p[2]]]);
  }
  function path(pts, more) {
    return (
      '<path d="M' +
      pts
        .map(function (p) {
          return f1(p[0]) + ' ' + f1(p[1]);
        })
        .join('L') +
      more
    );
  }
  function area(pts, fill, line, thin) {
    return path(
      pts,
      'Z" fill="' +
        fill +
        '" stroke="' +
        (line || C.ink) +
        '" stroke-width="' +
        (thin || 1.8) +
        '" stroke-linejoin="round"/>',
    );
  }
  function stroke(pts, colour, width, dash) {
    return path(
      pts,
      '" fill="none" stroke="' +
        colour +
        '" stroke-width="' +
        width +
        '"' +
        (dash ? ' stroke-dasharray="5 4"' : '') +
        '/>',
    );
  }
  function frame(pts, wide, high, top) {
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
      low: top + h * u,
      at: function (p) {
        return [180 - (w * u) / 2 + (p[0] - x0) * u, top + (y0 + h - p[1]) * u];
      },
    };
  }
  /**
   * Any shape: pieces in the order they are drawn (a white one is a hole), lines [[x, y, x, y]] dashed,
   * text [[x, y, words, colour, dx, dy]]. Everything in real lengths.
   */
  function draw(o) {
    var all = o.pieces.reduce(function (a, p) {
      return a.concat(outline(p));
    }, []);
    var F = frame(all, o.wide || 230, o.high || 140, 24);
    var m = o.pieces
      .map(function (p) {
        return area(outline(p).map(F.at), FILL[p[p.length - 1]]);
      })
      .join('');
    (o.lines || []).forEach(function (l) {
      m += stroke([F.at([l[0], l[1]]), F.at([l[2], l[3]])], C.deep, 1.8, true);
    });
    (o.text || []).forEach(function (t) {
      var p = F.at(t);
      m += word(f1(p[0] + (t[4] || 0)), f1(p[1] + (t[5] || 0) + 5), t[2], C[t[3]] || C.ink, 15);
    });
    return { m: m, h: F.low + 32 };
  }
  /** One circle or a part of it: { r, part: 1 | 0.5 | 0.25 | 0.75, d: show the diameter, unit }. */
  function circle(o) {
    var part = o.part || 1;
    var r = o.r;
    var unit = ' ' + (o.unit || 'cm');
    // Below a semicircle a bare length could be the whole straight edge.
    var bare = o.d || part === 1 || part === 0.25 ? '' : 'r = ';
    var name = bare + num(o.d ? tidy(2 * r) : r) + unit;
    var lines = [];
    var text;
    if (o.d) {
      if (part === 1) lines = [[-r, 0, r, 0]];
      text = [[0, 0, name, 'deep', 0, part === 1 ? -14 : 16]];
    } else {
      if (part !== 0.25) lines = [[0, 0, r, 0]];
      text = [[r / 2, 0, name, 'deep', 0, part === 1 ? -14 : part === 0.75 ? 16 : 16]];
    }
    return draw({
      pieces: [['arc', 0, 0, r, 0, 360 * part, 'blue']],
      lines: lines,
      text: text,
      wide: 200,
    });
  }
  function put(ui, p, label) {
    ui.scene(p.h, p.m, label);
  }
  var pictures = {
    circle: function (ui, a) {
      put(ui, circle(a[0]), 'A circle or a part of a circle');
    },
    draw: function (ui, a) {
      put(ui, draw(a[0]), 'A shape made with circles');
    },
    table: Lab.table,
  };
  function start(d, value) {
    return function () {
      return { at: 0, v: d.map(value), no: '' };
    };
  }
  function head(ui, s, d, ok, name) {
    ui.pick(d.length, s.at, ok, name, function (k) {
      s.at = k;
    });
    ui.task('Your task', d[s.at].q);
  }

  /** Cut a circle into slices and lay them side by side: tasks [{ q, r, ok }]; done at 32 slices. */
  function sliceStep(base, d) {
    return Object.assign(
      {
        start: start(d, function () {
          return 8;
        }),
        draw: function (ui, s) {
          var t = d[s.at];
          var n = s.v[s.at];
          var ok = function (k) {
            return s.v[k] === 32;
          };
          head(ui, s, d, ok, 'Circle');
          var m = '';
          var R = 48;
          var a = 360 / n;
          var colour = function (i) {
            return i % 2 ? FILL.gold : FILL.blue;
          };
          var line = n > 16 ? '#51607a' : C.ink;
          var thin = n > 16 ? 0.6 : n > 8 ? 1 : 1.8;
          for (var i = 0; i < n; i += 1)
            m += area(
              [[180, 58]].concat(arc(180, 58, R, i * a, (i + 1) * a)),
              colour(i),
              line,
              thin,
            );
          // Every second slice points down; each one is half a slice further along.
          var half = (R * Math.sin((a * Math.PI) / 360)) / 1;
          var long = half * (n + 1);
          for (var k = 0; k < n; k += 1) {
            var x = 180 - long / 2 + half * (k + 1);
            var up = k % 2 === 0;
            var y = up ? 142 : 142 + R;
            var mid = up ? 90 : 270;
            m += area(
              [[x, y]].concat(arc(x, y, R, mid - a / 2, mid + a / 2)),
              colour(k),
              line,
              thin,
            );
          }
          m +=
            word(180, 214, 'half of the circumference = π × ' + num(t.r), C.blue, 14) +
            word(180 + long / 2 + 10, 170, num(t.r), C.deep, 14, 'start');
          ui.scene(224, m, 'A circle in ' + n + ' slices, and the slices side by side');
          ui.eq(
            ok(s.at)
              ? 'π × ' + num(t.r) + ' × ' + num(t.r) + ' = ' + num(tidy(t.r * t.r)) + 'π cm²'
              : n + ' slices',
          );
          if (ok(s.at)) return Lab.finish(ui, s, d.length, ok, t.ok, 'circle');
          ui.act('Cut every slice in two', 'primary', function () {
            s.v[s.at] = n * 2;
          });
          return undefined;
        },
      },
      base,
    );
  }

  /** Change the radius: tasks [{ q, r, want, max, look: 'C' | 'A', ok }]. */
  function growStep(base, d) {
    return Object.assign(
      {
        start: start(d, function (t) {
          return t.r;
        }),
        draw: function (ui, s) {
          var t = d[s.at];
          var r = s.v[s.at];
          var ok = function (k) {
            return s.v[k] === d[k].want;
          };
          head(ui, s, d, ok, 'Circle');
          ui.eq(
            t.look === 'C'
              ? 'C = 2 × π × ' + r + ' = ' + 2 * r + 'π cm'
              : 'A = π × ' + r + '^{2} = ' + r * r + 'π cm²',
          );
          var u = 62 / t.max;
          var m =
            area(arc(180, 72, t.r * u, 0, 360), 'none', '#9aa7ba') +
            area(arc(180, 72, r * u, 0, 360), FILL.blue) +
            (r === t.r ? '' : stroke(arc(180, 72, t.r * u, 0, 360), '#51607a', 1.6, true)) +
            stroke(
              [
                [180, 72],
                [180 + r * u, 72],
              ],
              C.deep,
              2,
            ) +
            word(180 + Math.max(r * u, 20) + 12, 77, r + ' cm', C.deep, 15, 'start');
          ui.scene(144, m, 'A circle with radius ' + r + ' cm');
          var go = function (k) {
            return function () {
              s.v[s.at] += k;
            };
          };
          ui.mover(
            [
              ['−', 'Radius 1 cm less', go(-1), r === 1],
              ['+', 'Radius 1 cm more', go(1), r === t.max],
            ],
            'Radius ' + r + ' cm',
          );
          ui.metrics([
            [
              'Circumference',
              2 * r + 'π cm',
              '2 × π × ' + r,
              ok(s.at) && t.look === 'C' ? 'ok' : 'blue',
            ],
            [
              'Area',
              r * r + 'π cm²',
              'π × ' + r + ' × ' + r,
              ok(s.at) && t.look === 'A' ? 'ok' : 'gold',
            ],
          ]);
          if (ok(s.at)) return Lab.finish(ui, s, d.length, ok, t.ok, 'circle');
          return undefined;
        },
      },
      base,
    );
  }

  /** Tap the edges that belong to the perimeter: tasks [{ q, r, part, edges: [[id, name, sum, 'on' | why not]], total, ok }]. */
  function edgeStep(base, d) {
    return Object.assign(
      {
        start: start(d, function () {
          return [];
        }),
        draw: function (ui, s) {
          var t = d[s.at];
          var got = s.v[s.at];
          var need = function (k) {
            return d[k].edges.filter(function (e) {
              return e[3] === 'on';
            }).length;
          };
          var ok = function (k) {
            return s.v[k].length === need(k);
          };
          head(ui, s, d, ok, 'Shape');
          ui.eq(
            ok(s.at)
              ? 'Perimeter = ' + t.total
              : got.length
                ? got
                    .map(function (id) {
                      return t.edges.filter(function (e) {
                        return e[0] === id;
                      })[0][2];
                    })
                    .join(' + ')
                : 'Perimeter = ?',
          );
          var end = 360 * t.part;
          var F = frame(arc(0, 0, t.r, 0, 360), 150, 150, 14);
          var whole = arc(0, 0, t.r, 0, 360).map(F.at);
          var on = function (id) {
            return got.indexOf(id) >= 0 ? [C.green, 5] : [C.ink, 2];
          };
          var O = F.at([0, 0]);
          var a = (end * Math.PI) / 180;
          var A = F.at([t.r, 0]);
          var B = F.at([t.r * Math.cos(a), t.r * Math.sin(a)]);
          var m =
            stroke(whole, '#9aa7ba', 1.4, true) +
            area(outline(['arc', 0, 0, t.r, 0, end]).map(F.at), FILL.blue, 'none') +
            stroke(arc(0, 0, t.r, 0, end).map(F.at), on('arc')[0], on('arc')[1]);
          if (t.part === 0.5) m += stroke([A, B], on('d')[0], on('d')[1]);
          else
            m +=
              stroke([O, A], on('r1')[0], on('r1')[1]) + stroke([O, B], on('r2')[0], on('r2')[1]);
          m += word((O[0] + A[0]) / 2, O[1] + 19, 'r = ' + t.r + ' cm', C.deep, 14);
          ui.scene(178, m, 'Part of a circle');
          ui.board(
            t.edges.map(function (e) {
              var has = got.indexOf(e[0]) >= 0;
              return {
                t: has ? e[1] + ': ' + e[2] : e[1],
                label: e[1],
                off: has,
                cls: 'word' + (has ? ' good' : ''),
                tap: function () {
                  s.no = e[3] === 'on' ? '' : e[3];
                  if (!s.no) got.push(e[0]);
                },
              };
            }),
            2,
            'act',
          );
          var no = s.no;
          s.no = '';
          if (ok(s.at)) return Lab.finish(ui, s, d.length, ok, t.ok, 'shape');
          if (no) ui.say(no, 'bad');
          return undefined;
        },
      },
      base,
    );
  }

  /** Add or take away each part: tasks [{ q, pic, parts: [[name, sum, area, '+' | '−']], ok }]. */
  function signStep(base, d) {
    return Object.assign(
      {
        start: start(d, function (t) {
          return t.parts.map(function () {
            return '';
          });
        }),
        draw: function (ui, s) {
          var t = d[s.at];
          var v = s.v[s.at];
          var ok = function (k) {
            return d[k].parts.every(function (p, i) {
              return s.v[k][i] === p[3];
            });
          };
          var total = t.parts.reduce(function (a, p, i) {
            return a + (v[i] === '+' ? p[2] : v[i] ? -p[2] : 0);
          }, 0);
          head(ui, s, d, ok, 'Shape');
          ui.eq('Total = ' + num(Math.round(total * 10) / 10) + ' cm²');
          put(ui, draw(t.pic), 'A compound shape');
          t.parts.forEach(function (p, i) {
            var set = function (sign) {
              return {
                t: sign,
                label: (sign === '+' ? 'Add: ' : 'Take away: ') + p[0],
                cls: v[i] === sign ? (sign === p[3] ? 'good' : 'bad') : '',
                tap: function () {
                  v[i] = sign;
                },
              };
            };
            ui.board(
              [{ t: p[0] + '\n' + p[1], cls: 'word bare part' }, set('+'), set('−')],
              4,
              'act',
            );
          });
          if (ok(s.at)) return Lab.finish(ui, s, d.length, ok, t.ok, 'shape');
          var bad = t.parts.filter(function (p, i) {
            return v[i] && v[i] !== p[3];
          })[0];
          if (bad)
            ui.say(
              'The ' +
                bad[0].toLowerCase() +
                (bad[3] === '+' ? ' is a part of the shape: add it.' : ' is a hole: take it away.'),
              'bad',
            );
          return undefined;
        },
      },
      base,
    );
  }

  /** Try sizes until the pattern shows: tasks [{ q, long, rule, ok }]: a circle in a rectangle 2r by 2r × long. */
  function tryStep(base, d) {
    return Object.assign(
      {
        start: start(d, function () {
          return [1];
        }),
        draw: function (ui, s) {
          var t = d[s.at];
          var seen = s.v[s.at];
          var r = seen[seen.length - 1];
          var k = 4 * t.long;
          var ok = function (i) {
            return s.v[i].length === 4;
          };
          head(ui, s, d, ok, 'Shape');
          ui.eq(r * r * k + ' − ' + (r === 1 ? '' : r * r) + 'π = ' + r * r + '(' + k + ' − π)');
          var u = 13;
          var w = 2 * r * u * t.long;
          var m =
            area(
              [
                [180 - w / 2, 62 - r * u],
                [180 + w / 2, 62 - r * u],
                [180 + w / 2, 62 + r * u],
                [180 - w / 2, 62 + r * u],
              ],
              FILL.blue,
            ) +
            area(arc(180, 62, r * u, 0, 360), '#fff') +
            stroke(
              [
                [180, 62],
                [180 + r * u, 62],
              ],
              C.deep,
              2,
            ) +
            word(180 + w / 2 + 10, 67, 'r = ' + r, C.deep, 15, 'start');
          ui.scene(124, m, 'A circle in a rectangle, radius ' + r);
          Lab.sheet(
            ui,
            [['*r*', 'Rectangle', 'Circle', 'Shaded']].concat(
              seen.map(function (x) {
                var q = x * x === 1 ? '' : String(x * x);
                return [x, x * x * k, q + 'π', x * x + '(' + k + ' − π)'];
              }),
            ),
            '',
          );
          if (ok(s.at)) return Lab.finish(ui, s, d.length, ok, t.ok, 'shape');
          ui.act('Next radius', 'primary', function () {
            seen.push(r + 1);
          });
          return undefined;
        },
      },
      base,
    );
  }
  return {
    pictures: pictures,
    sliceStep: sliceStep,
    growStep: growStep,
    edgeStep: edgeStep,
    signStep: signStep,
    tryStep: tryStep,
  };
})();
