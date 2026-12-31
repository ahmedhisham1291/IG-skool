/* The inequality part of the plain lab kit (docs/adr/0156): open and closed circles, arrows and
   ranges on a number line. Marker "lab-kit: with intervals". */
var Intervals = (function () {
  'use strict';
  var C = Lab.C;
  var word = Lab.word;
  var num = Lab.num;

  function f1(n) {
    return Math.round(n * 10) / 10;
  }
  function sign(e, letter) {
    var s = e.dir > 0 ? (e.in ? ' ≥ ' : ' > ') : e.in ? ' ≤ ' : ' < ';
    return '*' + letter + '*' + s + num(e.at);
  }
  /** Does v belong to { at, in, dir }: from `at` to the right (1) or to the left (-1)? */
  function holds(e, v) {
    return (v === e.at && e.in) || (v - e.at) * e.dir > 0;
  }
  /** A number line: o = { from, to, rays: [{ at, in, dir }], seg: { lo, loIn, hi, hiIn }, step, letter, dots }. */
  function line(o) {
    var X = function (v) {
      return f1(28 + ((v - o.from) / (o.to - o.from)) * 304);
    };
    var rows = (o.rays || []).map(function (e) {
      return { a: e.at, aIn: e.in, dir: e.dir };
    });
    if (o.seg) rows.push({ a: o.seg.lo, aIn: o.seg.loIn, b: o.seg.hi, bIn: o.seg.hiIn });
    var low = 30 + rows.length * 26;
    var m = '<path d="M8 ' + low + 'H352" stroke="' + C.ink + '" stroke-width="1.6"/>';
    for (var v = o.from; v <= o.to; v += o.step || 1)
      m +=
        '<path d="M' +
        X(v) +
        ' ' +
        (low - 5) +
        'v10" stroke="' +
        C.ink +
        '" stroke-width="1.5"/>' +
        word(X(v), low + 24, num(v), C.ink, o.to - o.from > 14 ? 11 : 14);
    var ring = function (x, y, full, colour) {
      return (
        '<circle cx="' +
        x +
        '" cy="' +
        y +
        '" r="7" fill="' +
        (full ? colour : '#fff') +
        '" stroke="' +
        colour +
        '" stroke-width="2.6"/>'
      );
    };
    rows.forEach(function (r, i) {
      var y = 22 + i * 26;
      var colour = i % 2 ? C.deep : C.blue;
      var end = r.b === undefined ? (r.dir > 0 ? 350 : 10) : X(r.b);
      m +=
        '<path d="M' +
        X(r.a) +
        ' ' +
        y +
        'H' +
        end +
        '" stroke="' +
        colour +
        '" stroke-width="3"/>';
      if (r.b === undefined)
        m +=
          '<path d="M' +
          (end - r.dir * 9) +
          ' ' +
          (y - 6) +
          'L' +
          end +
          ' ' +
          y +
          'L' +
          (end - r.dir * 9) +
          ' ' +
          (y + 6) +
          '" fill="none" stroke="' +
          colour +
          '" stroke-width="3"/>';
      else m += ring(end, y, r.bIn, colour);
      m += ring(X(r.a), y, r.aIn, colour);
    });
    (o.dots || []).forEach(function (n) {
      m += '<circle cx="' + X(n) + '" cy="' + low + '" r="6" fill="' + C.green + '"/>';
    });
    return { m: m, h: low + 34 };
  }
  function put(ui, o, label) {
    var c = line(o);
    ui.scene(c.h, c.m, label);
  }
  var pictures = {
    table: Lab.table,
    line: function (ui, a) {
      put(ui, a[0], 'Number line');
    },
  };

  /** Draw one inequality: tasks [{ q, letter, from, to, start: { at, in, dir }, want: the same, ok }]. */
  function rayStep(base, d) {
    return Object.assign(
      {
        start: function () {
          return {
            at: 0,
            v: d.map(function (t) {
              return Object.assign({}, t.start);
            }),
          };
        },
        draw: function (ui, s) {
          var t = d[s.at];
          var e = s.v[s.at];
          var ok = function (k) {
            return ['at', 'in', 'dir'].every(function (p) {
              return s.v[k][p] === d[k].want[p];
            });
          };
          ui.pick(d.length, s.at, ok, 'Line', function (k) {
            s.at = k;
          });
          ui.task('Your task', t.q);
          ui.eq('Now: ' + sign(e, t.letter));
          put(ui, { from: t.from, to: t.to, rays: [e] }, 'Number line with a circle and an arrow');
          if (ok(s.at)) return Lab.finish(ui, s, d.length, ok, t.ok, 'line');
          var go = function (k) {
            return function () {
              e.at += k;
            };
          };
          ui.mover(
            [
              ['←', 'Circle to the left', go(-1), e.at <= t.from + 1],
              ['→', 'Circle to the right', go(1), e.at >= t.to - 1],
            ],
            'Circle at ' + num(e.at),
          );
          ui.board(
            [
              {
                t: e.in ? 'Empty the circle' : 'Fill the circle',
                cls: 'word',
                tap: function () {
                  e.in = !e.in;
                },
              },
              {
                t: 'Turn the arrow',
                cls: 'word',
                tap: function () {
                  e.dir = -e.dir;
                },
              },
            ],
            2,
            'act',
          );
          return undefined;
        },
      },
      base,
    );
  }
  /** Tap every integer that fits: tasks [{ q, letter, eq, from, to, ends: [{ at, in, dir }, ...], seg: true, ok }]. */
  function fitStep(base, d) {
    return Object.assign(
      {
        start: function () {
          return {
            at: 0,
            v: d.map(function () {
              return [];
            }),
            bad: null,
          };
        },
        draw: function (ui, s) {
          var t = d[s.at];
          var on = s.v[s.at];
          var all = function (k) {
            var list = [];
            for (var v = d[k].from; v <= d[k].to; v += 1) list.push(v);
            return list;
          };
          var fits = function (k, v) {
            return d[k].ends.every(function (e) {
              return holds(e, v);
            });
          };
          var ok = function (k) {
            return (
              s.v[k].length ===
              all(k).filter(function (v) {
                return fits(k, v);
              }).length
            );
          };
          ui.pick(d.length, s.at, ok, 'Range', function (k) {
            s.at = k;
            s.bad = null;
          });
          ui.task('Your task', t.q);
          ui.eq(ok(s.at) && t.join ? t.join : t.eq);
          var o = { from: t.from, to: t.to, dots: on };
          if (t.seg)
            o.seg = { lo: t.ends[0].at, loIn: t.ends[0].in, hi: t.ends[1].at, hiIn: t.ends[1].in };
          else o.rays = t.ends;
          put(ui, o, 'Number line, ' + on.length + ' numbers found');
          if (ok(s.at)) return Lab.finish(ui, s, d.length, ok, t.ok, 'range');
          ui.board(
            all(s.at).map(function (v) {
              return {
                t: num(v),
                on: on.indexOf(v) >= 0,
                cls: s.bad === v ? 'bad' : '',
                tap: function () {
                  s.bad = null;
                  if (on.indexOf(v) >= 0) return;
                  if (fits(s.at, v)) on.push(v);
                  else s.bad = v;
                },
              };
            }),
            5,
          );
          if (s.bad !== null) {
            var e = t.ends.filter(function (x) {
              return !holds(x, s.bad);
            })[0];
            ui.say(
              s.bad === e.at
                ? num(e.at) + ' is not in: the circle there is open.'
                : num(s.bad) + ' does not fit *' + sign(e, t.letter).slice(1) + '.',
              'bad',
            );
          }
          return undefined;
        },
      },
      base,
    );
  }
  return { pictures: pictures, rayStep: rayStep, fitStep: fitStep };
})();
