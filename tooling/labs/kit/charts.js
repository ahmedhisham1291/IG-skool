/* The chart part of the plain lab kit (docs/adr/0156): charts drawn from plain data, as pictures of
   questions and as steps where the kid builds or changes the chart. Marker "lab-kit: with charts". */
var Charts = (function () {
  'use strict';
  var C = Lab.C;
  var word = Lab.word;
  var num = Lab.num;
  var FILL = ['#7fb0dc', '#e3bc6e', '#8fcfb8', '#e2a3a3', '#c3ccd8', '#b9a5d8'];
  var X0 = 40;
  var W = 306;

  function many(v) {
    return v === undefined ? [] : Array.isArray(v) ? v : [v];
  }
  /** The empty chart: o = { title, y: name, x: name, min, max, step, top, bottom }. */
  function axes(o, height) {
    var min = o.min || 0;
    var top = 40;
    var low = height - (o.x ? 42 : 26) - (o.drop || 0);
    var Y = function (v) {
      return Math.round((low - ((v - min) / (o.max - min)) * (low - top)) * 10) / 10;
    };
    var m =
      word(180, 14, o.title || '', C.ink, 14) +
      word(4, 30, o.y || 'Frequency', C.mute, 12, 'start');
    for (var v = min; v <= o.max + 1e-9; v += o.step) {
      var t = Math.round(v * 100) / 100;
      m +=
        '<path d="M' +
        X0 +
        ' ' +
        Y(t) +
        'H' +
        (X0 + W) +
        '" stroke="' +
        (t === 0 ? C.ink : C.line) +
        '" stroke-width="1"/>' +
        word(X0 - 5, Y(t) + 4, num(t), C.mute, 12, 'end');
    }
    m +=
      '<path d="M' + X0 + ' ' + top + 'V' + low + '" stroke="' + C.ink + '" stroke-width="1.5"/>';
    if (min > 0 && !o.quiet)
      m +=
        '<path d="M' +
        (X0 - 6) +
        ' ' +
        (low - 5) +
        'l6 -4l-0 -4l6 -4" stroke="' +
        C.red +
        '" stroke-width="1.5" fill="none"/>';
    if (o.x) m += word(X0 + W / 2, height - 6, o.x, C.mute, 12);
    return { m: m, Y: Y, low: low, unit: (low - top) / (o.max - min) };
  }
  function rect(x, y, w, h, fill, line) {
    return (
      '<rect x="' +
      x +
      '" y="' +
      y +
      '" width="' +
      w +
      '" height="' +
      Math.max(0, h) +
      '" fill="' +
      fill +
      '" stroke="' +
      (line || C.ink) +
      '" stroke-width="1.2"/>'
    );
  }
  /**
   * Bars. o.names: one name a bar, with gaps (counted data and categories). o.edges: the ends of the
   * classes, and the bars touch (measured data). o.v: one list, or lists for dual or compound (o.stack).
   */
  function bars(o, on, extra) {
    var height = o.height || 214;
    var a = axes(o, height);
    var sets = Array.isArray(o.v[0]) ? o.v : [o.v];
    var n = sets[0].length;
    var slot = W / n;
    var wide = o.edges ? slot : Math.min(54, slot * 0.72);
    var m = a.m;
    for (var i = 0; i < n; i += 1) {
      var x = X0 + i * slot + (slot - wide) / 2;
      var low = o.min || 0;
      sets.forEach(function (s, k) {
        if (s[i] === null) return;
        var part = o.stack || sets.length === 1 ? wide : wide / sets.length;
        var from = o.stack
          ? sets.slice(0, k).reduce(function (t, p) {
              return t + p[i];
            }, 0)
          : low;
        var fill = sets.length > 1 ? FILL[k] : on.indexOf(i) >= 0 ? FILL[1] : FILL[0];
        m += rect(
          o.stack || sets.length === 1 ? x : x + k * part,
          a.Y(from + s[i] - (o.stack ? 0 : low)),
          part,
          a.Y(from) - a.Y(from + s[i] - (o.stack ? 0 : low)),
          fill,
        );
      });
      if (o.names)
        m += word(
          X0 + (i + 0.5) * slot,
          a.low + 15 + (o.drop || 0),
          o.names[i],
          C.ink,
          n > 5 ? 11 : 12,
        );
    }
    if (o.edges)
      o.edges.forEach(function (e, j) {
        m += word(X0 + j * slot, a.low + 15 + (o.drop || 0), num(e), C.ink, 12);
      });
    if (o.key) {
      height += 22;
      m += key(o.key, height - 8);
    }
    return { m: m + (extra ? extra(a, slot) : ''), h: height, a: a, slot: slot };
  }
  function key(names, y) {
    var w = 336 / names.length;
    return names
      .map(function (t, i) {
        return (
          '<rect x="' +
          (14 + i * w) +
          '" y="' +
          (y - 10) +
          '" width="12" height="12" rx="3" fill="' +
          FILL[i] +
          '" stroke="' +
          C.ink +
          '"/>' +
          word(31 + i * w, y, t, C.ink, 12, 'start')
        );
      })
      .join('');
  }
  /** Lines over time: o.names along the bottom, o.v lists with null for a missing point. */
  function lines(o, on, extra) {
    var height = o.height || 224;
    var a = axes(o, height);
    var sets = Array.isArray(o.v[0]) ? o.v : [o.v];
    var n = o.names.length;
    var gap = W / n;
    var X = function (i) {
      return Math.round((X0 + (i + 0.5) * gap) * 10) / 10;
    };
    var m = a.m;
    var under = a.low + 15 + (o.drop || 0);
    o.names.forEach(function (t, i) {
      m +=
        '<path d="M' +
        X(i) +
        ' ' +
        a.low +
        'v4" stroke="' +
        C.ink +
        '"/>' +
        word(X(i), under, t, C.ink, n > 8 ? 11 : 12);
    });
    sets.forEach(function (s, k) {
      var colour = [C.blue, C.deep][k];
      for (var i = 0; i < n - 1; i += 1)
        if (s[i] !== null && s[i + 1] !== null)
          m +=
            '<path d="M' +
            X(i) +
            ' ' +
            a.Y(s[i]) +
            'L' +
            X(i + 1) +
            ' ' +
            a.Y(s[i + 1]) +
            '" stroke="' +
            (on.indexOf(i) >= 0 ? C.green : colour) +
            '" stroke-width="' +
            (on.indexOf(i) >= 0 ? 5 : 2.2) +
            '"' +
            (k ? ' stroke-dasharray="6 4"' : '') +
            '/>';
      s.forEach(function (v, i2) {
        if (v !== null)
          m +=
            '<circle cx="' +
            X(i2) +
            '" cy="' +
            a.Y(v) +
            '" r="4" fill="' +
            colour +
            '" stroke="#fff" stroke-width="1.2"/>';
      });
    });
    if (o.key) {
      height += 22;
      o.key.forEach(function (t, k) {
        m +=
          '<path d="M' +
          (30 + k * 165) +
          ' ' +
          (height - 10) +
          'h28" stroke="' +
          [C.blue, C.deep][k] +
          '" stroke-width="2.5"' +
          (k ? ' stroke-dasharray="6 4"' : '') +
          '/>' +
          word(64 + k * 165, height - 6, t, C.ink, 12, 'start');
      });
    }
    return { m: m + (extra ? extra(a, X) : ''), h: height, a: a, X: X };
  }
  function arc(cx, cy, r, from, to) {
    var p = function (d) {
      var t = ((d - 90) * Math.PI) / 180;
      return (
        Math.round((cx + r * Math.cos(t)) * 10) / 10 +
        ' ' +
        Math.round((cy + r * Math.sin(t)) * 10) / 10
      );
    };
    return (
      'M' +
      cx +
      ' ' +
      cy +
      'L' +
      p(from) +
      'A' +
      r +
      ' ' +
      r +
      ' 0 ' +
      (to - from > 180 ? 1 : 0) +
      ' 1 ' +
      p(to) +
      'Z'
    );
  }
  /** One pie: parts [[name, size, label]], sizes in degrees or percent (o.unit). */
  function pie(p, unit, cx, cy, r) {
    var whole = unit === '%' ? 100 : 360;
    var at = 0;
    return p.parts
      .map(function (s, i) {
        var a = (at / whole) * 360;
        at += s[1];
        var b = (at / whole) * 360;
        var t = (((a + b) / 2 - 90) * Math.PI) / 180;
        var small = b - a < 26;
        var d = small ? r + 13 : r * 0.64;
        var full = b - a >= 359.9;
        return (
          (full
            ? '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '"'
            : '<path d="' + arc(cx, cy, r, a, b) + '"') +
          ' fill="' +
          (s[3] ? '#fff' : FILL[i % 6]) +
          '" stroke="' +
          C.ink +
          '" stroke-width="1.2"/>' +
          (s[2] === ''
            ? ''
            : word(
                Math.round(cx + d * Math.cos(t)),
                Math.round(cy + d * Math.sin(t)) + 5,
                s[2] || s[1] + unit,
                C.ink,
                13,
              ))
        );
      })
      .join('');
  }
  function pies(o) {
    var two = o.pies.length === 2;
    var r = two ? 68 : 82;
    var m = o.pies
      .map(function (p, i) {
        var cx = two ? 92 + i * 176 : 180;
        return (
          pie(p, o.unit || '°', cx, r + 46, r) +
          word(cx, 14, p.name, C.ink, 14) +
          (p.under ? word(cx, 31, p.under, C.mute, 13) : '')
        );
      })
      .join('');
    var y = r * 2 + 76;
    var names = o.pies[0].parts
      .map(function (s) {
        return s[0];
      })
      .filter(Boolean);
    var per = names.length > 4 ? 3 : names.length > 2 && two ? 4 : names.length;
    if (names.join('').length > 34) per = 2;
    for (var i = 0; i < names.length; i += per) {
      m += names
        .slice(i, i + per)
        .map(function (t, k) {
          var x = 14 + (k * 336) / per;
          return (
            '<rect x="' +
            x +
            '" y="' +
            (y - 10) +
            '" width="12" height="12" rx="3" fill="' +
            FILL[(i + k) % 6] +
            '" stroke="' +
            C.ink +
            '"/>' +
            word(x + 17, y, t, C.ink, 12, 'start')
          );
        })
        .join('');
      y += 19;
    }
    return { m: m, h: y - 6 };
  }
  /** Stem-and-leaf: rows [[stem, [leaves]]], key [stem, leaf, meaning], on: leaves to mark "row.leaf". */
  function stem(o, on, extra) {
    var m = o.key
      ? word(180, 16, 'Key: ' + o.key[0] + ' | ' + o.key[1] + ' means ' + o.key[2], C.mute, 14)
      : '';
    var y = 42;
    o.rows.forEach(function (r, i) {
      m += word(52, y, String(r[0]), C.blue, 18, 'end');
      r[1].forEach(function (l, j) {
        var hit = on.indexOf(i + '.' + j) >= 0;
        if (hit)
          m +=
            '<circle cx="' +
            (76 + j * 23) +
            '" cy="' +
            (y - 6) +
            '" r="11.5" fill="#f0dfba" stroke="' +
            C.deep +
            '"/>';
        m += word(76 + j * 23, y, String(l), C.ink, 18);
      });
      y += 28;
    });
    m = '<path d="M60 26V' + (y - 18) + '" stroke="' + C.ink + '" stroke-width="1.5"/>' + m;
    return { m: m + (extra || ''), h: y - 8 };
  }
  function scatter(o) {
    var a = axes(o, 224);
    var X = function (v) {
      return Math.round((X0 + ((v - o.from) / (o.to - o.from)) * W) * 10) / 10;
    };
    var m = a.m;
    for (var v = o.from; v <= o.to; v += o.by)
      m += word(X(v), a.low + 15 + (o.drop || 0), num(v), C.mute, 12);
    o.dots.forEach(function (d) {
      m +=
        '<circle cx="' +
        X(d[0]) +
        '" cy="' +
        a.Y(d[1]) +
        '" r="5" fill="' +
        C.blue +
        '" stroke="#fff"/>';
    });
    return { m: m, h: 224 };
  }
  /** A table: the first row is the head; on: "row.column" cells to mark. */
  function table(ui, rows, title, on) {
    var t = Kit.make('table', { cls: 'data' });
    if (title) t.appendChild(ui.text(Kit.make('caption'), title));
    rows.forEach(function (r, i) {
      var tr = Kit.make('tr');
      r.forEach(function (c, j) {
        tr.appendChild(
          ui.text(
            Kit.make(i && j ? 'td' : 'th', on && on.indexOf(i + '.' + j) >= 0 ? { cls: 'on' } : {}),
            typeof c === 'number' ? num(c) : c,
          ),
        );
      });
      t.appendChild(tr);
    });
    document.getElementById('boards').appendChild(t);
  }
  function put(ui, c, label) {
    ui.scene(c.h, c.m, label);
  }
  var say = function (o, kind) {
    return (o.title || '') + ', ' + kind;
  };
  /** Pictures of questions: pic: ['bars', {...}]. What o.hi names is marked once it is answered. */
  var pictures = {
    bars: function (ui, a, st) {
      put(ui, bars(a[0], st.done ? many(a[0].hi) : []), say(a[0], 'bar chart'));
    },
    lines: function (ui, a, st) {
      put(ui, lines(a[0], st.done ? many(a[0].hi) : []), say(a[0], 'time series graph'));
    },
    pies: function (ui, a) {
      put(ui, pies(a[0]), 'Pie chart');
    },
    stem: function (ui, a, st) {
      put(ui, stem(a[0], st.done ? many(a[0].hi) : []), 'Stem-and-leaf diagram');
    },
    scatter: function (ui, a) {
      put(ui, scatter(a[0]), say(a[0], 'scatter graph'));
    },
    table: function (ui, a, st) {
      table(ui, a[0], a[1], st.done ? a[2] : null);
    },
  };

  /* ---- Steps where the kid builds or changes a chart ---- */
  /**
   * Put each value in its class: d = { values, classes: [[low, high, text]], ends: 'low' | 'high' |
   * 'both', chart }. ends says which end of a class belongs to it.
   */
  function inside(v, c, ends) {
    return (
      (v > c[0] || (v === c[0] && ends !== 'high')) && (v < c[1] || (v === c[1] && ends !== 'low'))
    );
  }
  function sortStep(base, d) {
    return Object.assign(
      {
        start: function () {
          return { n: 0, bad: null, last: null };
        },
        draw: function (ui, s) {
          var counts = d.classes.map(function (c) {
            return d.values.slice(0, s.n).filter(function (v) {
              return inside(v, c, d.ends);
            }).length;
          });
          var done = s.n === d.values.length;
          var v = d.values[s.n];
          ui.task(
            done ? 'Done' : 'Number ' + (s.n + 1) + ' of ' + d.values.length,
            done ? 'Every number is in one class.' : 'Which class does it go in?',
          );
          ui.eq(done ? 'Total: ' + d.values.length : num(v) + (d.unit || ''));
          put(
            ui,
            bars(Object.assign({}, d.chart, { v: counts }), s.last === null ? [] : [s.last]),
            say(d.chart, 'frequency diagram'),
          );
          if (done) return ui.done(d.end);
          ui.board(
            d.classes.map(function (c, i) {
              return {
                t: c[2],
                cls: s.bad === i ? 'bad' : '',
                tap: function () {
                  if (inside(v, c, d.ends)) {
                    s.n += 1;
                    s.last = i;
                    s.bad = null;
                  } else s.bad = i;
                },
              };
            }),
            d.cols || 3,
            'act',
          );
          if (s.bad !== null) {
            var c = d.classes[s.bad];
            ui.say(
              v === c[0]
                ? num(v) + ' is not in this class. The class starts after ' + num(c[0]) + '.'
                : v === c[1]
                  ? num(v) + ' is not in this class. The class stops before ' + num(c[1]) + '.'
                  : v < c[0]
                    ? num(v) + ' is too small for this class.'
                    : num(v) + ' is too big for this class.',
              'bad',
            );
          }
          return undefined;
        },
      },
      base,
    );
  }
  /** Set each bar or point to the table: d = { chart, want, kind: 'bars' | 'lines', by, table }. */
  function drawStep(base, d) {
    // The names stand lower, clear of the circles at 0.
    var o = Object.assign({ drop: 9 }, d.chart);
    var line = d.kind === 'lines';
    var names =
      o.names ||
      o.edges.slice(1).map(function (e, i) {
        return num(o.edges[i]) + ' to ' + num(e);
      });
    return Object.assign(
      {
        start: function () {
          return {
            v: d.want.map(function () {
              return d.from || 0;
            }),
            at: 0,
            bad: null,
            ok: false,
          };
        },
        drag: function (s, id, dx, dy, from) {
          var i = Number(id.slice(1));
          var a = axes(o, line ? 224 : 214);
          s.at = i;
          s.bad = null;
          if (!s.ok)
            s.v[i] = Math.max(
              o.min || 0,
              Math.min(o.max, from.v[i] + Math.round(dy / a.unit / d.by) * d.by),
            );
        },
        tap: function (s, id) {
          s.at = Number(id.slice(1));
        },
        draw: function (ui, s) {
          ui.task('Your task', s.ok ? d.title : d.ask);
          table(ui, d.table[0].map ? d.table : [d.table], d.caption);
          var piece = function (x, y, i) {
            if (s.ok) return '';
            return (
              '<g' +
              Kit.piece('h', 'b' + i, names[i]) +
              '><circle cx="' +
              x +
              '" cy="' +
              y +
              '" r="26" fill="transparent"/><circle class="ring" cx="' +
              x +
              '" cy="' +
              y +
              '" r="9" fill="' +
              (s.at === i ? C.gold : '#f3e6cb') +
              '" stroke="' +
              (s.bad === i ? C.red : C.deep) +
              '" stroke-width="' +
              (s.bad === i ? 3.5 : 2) +
              '"/></g>'
            );
          };
          var c = line
            ? lines(Object.assign({}, o, { v: s.v }), [], function (a, X) {
                return s.v
                  .map(function (v, i) {
                    return piece(X(i), a.Y(v), i);
                  })
                  .join('');
              })
            : bars(Object.assign({}, o, { v: s.v }), [], function (a, slot) {
                return s.v
                  .map(function (v, i) {
                    return piece(X0 + (i + 0.5) * slot, a.Y(v), i);
                  })
                  .join('');
              });
          put(ui, c, say(o, 'chart to draw'));
          if (s.ok) return ui.done(d.end);
          ui.line('Drag a gold circle up or down, or choose one and use the arrows.');
          var i = s.at;
          var go = function (k) {
            return function () {
              s.v[i] = Math.round((s.v[i] + k * d.by) * 100) / 100;
              s.bad = null;
            };
          };
          ui.mover(
            [
              [
                '‹',
                'One before',
                function () {
                  s.at = i - 1;
                },
                i === 0,
              ],
              ['↓', 'Lower', go(-1), s.v[i] <= (o.min || 0)],
              ['↑', 'Higher', go(1), s.v[i] >= o.max],
              [
                '›',
                'Next one',
                function () {
                  s.at = i + 1;
                },
                i === d.want.length - 1,
              ],
            ],
            names[i] + ': ' + num(s.v[i]),
          );
          ui.button('Check', function () {
            s.bad = null;
            d.want.forEach(function (w, k) {
              if (s.bad === null && s.v[k] !== w) s.bad = k;
            });
            s.ok = s.bad === null;
            if (!s.ok) s.at = s.bad;
          });
          if (s.bad !== null)
            ui.say(
              names[s.bad] +
                ' is at ' +
                num(s.v[s.bad]) +
                '. Read the table again: what must it be?',
              'bad',
            );
          return undefined;
        },
      },
      base,
    );
  }
  /** Move a marker along the lines: d = { chart, tasks: [{ q, at: [indexes], ok }] , names }. */
  function scanStep(base, d) {
    return Object.assign(
      {
        start: function () {
          return {
            at: 0,
            i: 5,
            got: d.tasks.map(function () {
              return false;
            }),
            bad: false,
          };
        },
        draw: function (ui, s) {
          var t = d.tasks[s.at];
          var c = lines(d.chart, [], function (a, X) {
            return (
              '<path d="M' +
              X(s.i) +
              ' 36V' +
              a.low +
              '" stroke="' +
              C.gold +
              '" stroke-width="3" stroke-opacity=".7"/>'
            );
          });
          var a = d.chart.v[0][s.i];
          var b = d.chart.v[1][s.i];
          ui.pick(
            d.tasks.length,
            s.at,
            function (k) {
              return s.got[k];
            },
            'Task',
            function (k) {
              s.at = k;
              s.bad = false;
            },
          );
          ui.task('Your task', t.q);
          put(ui, c, say(d.chart, 'time series graph'));
          var go = function (k) {
            return function () {
              s.i += k;
              s.bad = false;
            };
          };
          ui.mover(
            [
              ['←', 'Earlier', go(-1), s.i === 0],
              ['→', 'Later', go(1), s.i === d.chart.names.length - 1],
            ],
            d.long[s.i],
          );
          ui.metrics([
            [d.chart.key[0], num(a) + d.unit, d.long[s.i], 'blue'],
            ['Difference', num(Math.abs(a - b)) + d.unit, 'between them', ''],
            [d.chart.key[1], num(b) + d.unit, d.long[s.i], 'gold'],
          ]);
          if (s.got[s.at])
            return Lab.finish(
              ui,
              s,
              d.tasks.length,
              function (k) {
                return s.got[k];
              },
              t.ok,
              'task',
            );
          ui.button('Here', function () {
            if (t.at.indexOf(s.i) >= 0) s.got[s.at] = true;
            else s.bad = true;
          });
          if (s.bad) ui.say(t.no, 'bad');
          return undefined;
        },
      },
      base,
    );
  }
  /** Put each value on its row: d = { values, stems, key, per }: value = stem × per + leaf. */
  function stemStep(base, d) {
    return Object.assign(
      {
        start: function () {
          return { n: 0, bad: null };
        },
        draw: function (ui, s) {
          var rows = d.stems.map(function (k) {
            return [
              k,
              d.values
                .slice(0, s.n)
                .filter(function (v) {
                  return Math.floor(v / 10) === k;
                })
                .map(function (v) {
                  return v % 10;
                })
                .sort(function (a, b) {
                  return a - b;
                }),
            ];
          });
          var done = s.n === d.values.length;
          var v = d.values[s.n];
          ui.task(
            done ? 'Done' : 'Number ' + (s.n + 1) + ' of ' + d.values.length,
            done ? 'Every value is there, in order.' : 'Which row does it go on?',
          );
          ui.eq(done ? d.values.length + ' values, ' + d.values.length + ' leaves' : num(v));
          put(ui, stem({ rows: rows, key: d.key }, []), 'Stem-and-leaf diagram');
          if (done) return ui.done(d.end);
          ui.board(
            d.stems.map(function (k, i) {
              return {
                t: 'Stem ' + k,
                cls: s.bad === i ? 'bad' : '',
                tap: function () {
                  if (Math.floor(v / 10) === k) {
                    s.n += 1;
                    s.bad = null;
                  } else s.bad = i;
                },
              };
            }),
            d.stems.length,
            'act',
          );
          if (s.bad !== null)
            ui.say(
              v < 10
                ? num(v) + ' has no tens. Which stem means no tens?'
                : num(v) +
                    ' is ' +
                    Math.floor(v / 10) +
                    ' tens and ' +
                    (v % 10) +
                    '. The stem is the tens.',
              'bad',
            );
          return undefined;
        },
      },
      base,
    );
  }
  function mean(list) {
    return (
      list.reduce(function (a, b) {
        return a + b;
      }, 0) / list.length
    );
  }
  function median(list) {
    var s = list.slice().sort(function (a, b) {
      return a - b;
    });
    var h = s.length / 2;
    return h % 1 ? s[h - 0.5] : (s[h - 1] + s[h]) / 2;
  }
  /** One value moves away: d = { fixed, from, max, by, tasks: [{ q, mean } | { q, last }] }. */
  function outlierStep(base, d) {
    return Object.assign(
      {
        start: function () {
          return {
            at: 0,
            x: d.from,
            got: d.tasks.map(function () {
              return false;
            }),
          };
        },
        draw: function (ui, s) {
          var list = d.fixed.concat(s.x);
          var t = d.tasks[s.at];
          if (t.mean === mean(list)) s.got[s.at] = true;
          var ok = function (k) {
            return s.got[k];
          };
          ui.pick(d.tasks.length, s.at, ok, 'Task', function (k) {
            s.at = k;
          });
          ui.task('Your task', t.q);
          var L = Lab.numberLine(
            {
              min: 0,
              max: d.max,
              step: 10,
              marks: d.fixed
                .map(function (v) {
                  return [v, '#9fc3e4'];
                })
                .concat([[s.x, C.gold]]),
            },
            62,
          );
          ui.scene(
            92,
            L + word(180, 20, list.map(num).join(', '), C.ink, 16),
            'The values on a number line',
          );
          var go = function (k) {
            return function () {
              s.x += k;
            };
          };
          ui.mover(
            [
              ['−' + d.big, 'Much smaller', go(-d.big), s.x - d.big < d.low],
              ['−' + d.by, 'Smaller', go(-d.by), s.x - d.by < d.low],
              ['+' + d.by, 'Bigger', go(d.by), s.x + d.by > d.max],
              ['+' + d.big, 'Much bigger', go(d.big), s.x + d.big > d.max],
            ],
            'Gold: ' + num(s.x),
          );
          ui.metrics([
            [
              'Mean',
              num(Math.round(mean(list) * 10) / 10),
              'total ' +
                list.reduce(function (a, b) {
                  return a + b;
                }, 0) +
                ' ÷ ' +
                list.length,
              s.got[s.at] ? 'ok' : 'blue',
            ],
            ['Median', num(median(list)), 'the middle value', 'gold'],
          ]);
          if (s.got[s.at]) return Lab.finish(ui, s, d.tasks.length, ok, t.ok, 'task');
          return undefined;
        },
      },
      base,
    );
  }
  /** Two pies with the same sector, and a total that changes: d = { angle, a, from, by, max, tasks }. */
  function totalStep(base, d) {
    return Object.assign(
      {
        start: function () {
          return {
            at: 0,
            b: d.from,
            got: d.tasks.map(function () {
              return false;
            }),
          };
        },
        draw: function (ui, s) {
          var t = d.tasks[s.at];
          var A = (d.angle * d.a) / 360;
          var B = (t.angle * s.b) / 360;
          if (B === t.want) s.got[s.at] = true;
          var ok = function (k) {
            return s.got[k];
          };
          ui.pick(d.tasks.length, s.at, ok, 'Task', function (k) {
            s.at = k;
          });
          ui.task('Your task', t.q);
          put(
            ui,
            pies({
              pies: [
                {
                  name: d.names[0],
                  under: d.a + ' people',
                  parts: [
                    [d.sector, d.angle],
                    [d.other, 360 - d.angle, ''],
                  ],
                },
                {
                  name: d.names[1],
                  under: s.b + ' people',
                  parts: [
                    [d.sector, t.angle],
                    [d.other, 360 - t.angle, ''],
                  ],
                },
              ],
            }),
            'Two pie charts',
          );
          var go = function (k) {
            return function () {
              s.b += k * d.by;
            };
          };
          ui.mover(
            [
              ['−', 'Fewer people', go(-1), s.b <= d.by],
              ['+', 'More people', go(1), s.b >= d.max],
            ],
            d.names[1] + ': ' + s.b,
          );
          ui.metrics([
            [d.sector + ', ' + d.names[0], String(A), '[[' + d.angle + '/360]] of ' + d.a, 'blue'],
            [
              d.sector + ', ' + d.names[1],
              num(Math.round(B * 10) / 10),
              '[[' + t.angle + '/360]] of ' + s.b,
              s.got[s.at] ? 'ok' : 'gold',
            ],
          ]);
          if (s.got[s.at]) return Lab.finish(ui, s, d.tasks.length, ok, t.ok, 'task');
          return undefined;
        },
      },
      base,
    );
  }
  /** Copies of a sector until the circle is full: d = [{ angle, n, what }]. */
  function copyStep(base, d) {
    return Object.assign(
      {
        start: function () {
          return {
            at: 0,
            n: d.map(function () {
              return 1;
            }),
          };
        },
        draw: function (ui, s) {
          var t = d[s.at];
          var n = s.n[s.at];
          var ok = function (k) {
            return s.n[k] * d[k].angle === 360;
          };
          var parts = [];
          for (var i = 0; i < n; i += 1) parts.push(['', t.angle, String(t.n)]);
          if (n * t.angle < 360) parts.push(['', 360 - n * t.angle, '', true]);
          ui.pick(d.length, s.at, ok, 'Pie', function (k) {
            s.at = k;
          });
          ui.task(
            'Your task',
            ok(s.at)
              ? 'The circle is full.'
              : 'This sector is ' +
                  t.angle +
                  '° and stands for ' +
                  t.n +
                  ' ' +
                  t.what +
                  '. Add copies until the circle is full.',
          );
          ui.eq(n + ' × ' + t.n + ' = ' + n * t.n);
          put(
            ui,
            pies({ pies: [{ name: '', parts: parts }] }),
            n + ' sectors of ' + t.angle + ' degrees',
          );
          ui.metrics([
            ['Angle', n * t.angle + '°', n + ' × ' + t.angle + '°', ''],
            ['Number', String(n * t.n), n + ' × ' + t.n, ok(s.at) ? 'ok' : 'blue'],
          ]);
          if (ok(s.at))
            return Lab.finish(
              ui,
              s,
              d.length,
              ok,
              '360 ÷ ' +
                t.angle +
                ' = ' +
                n +
                ' sectors, so the total is ' +
                n +
                ' × ' +
                t.n +
                ' = ' +
                n * t.n +
                ' ' +
                t.what +
                '.',
              'pie',
            );
          ui.mover(
            [
              [
                '−',
                'One copy less',
                function () {
                  s.n[s.at] -= 1;
                },
                n === 1,
              ],
              [
                '+',
                'One copy more',
                function () {
                  s.n[s.at] += 1;
                },
              ],
            ],
            n + (n === 1 ? ' copy' : ' copies'),
          );
          return undefined;
        },
      },
      base,
    );
  }
  /** The same data in several charts: d = { charts: [[name, pic, options]], asks: [{ q, a, ok, why }] }. */
  function chooseStep(base, d) {
    return Object.assign(
      {
        start: function () {
          return {
            at: 0,
            see: d.asks.map(function () {
              return 0;
            }),
            got: d.asks.map(function () {
              return false;
            }),
            bad: false,
          };
        },
        draw: function (ui, s) {
          var t = d.asks[s.at];
          var see = s.see[s.at];
          var all = t.charts || d.charts;
          var ok = function (k) {
            return s.got[k];
          };
          ui.pick(d.asks.length, s.at, ok, 'Task', function (k) {
            s.at = k;
            s.bad = false;
          });
          ui.task('Look at each chart, then choose', t.q);
          ui.board(
            all.map(function (c, i) {
              return {
                t: c[0],
                on: see === i,
                cls: 'word',
                tap: function () {
                  s.see[s.at] = i;
                  s.bad = false;
                },
              };
            }),
            all.length > 3 ? 2 : all.length,
          );
          pictures[all[see][1]](ui, all[see].slice(2), { done: false });
          if (ok(s.at)) return Lab.finish(ui, s, d.asks.length, ok, t.ok, 'task');
          ui.button('This one answers it best', function () {
            if (see === t.a) s.got[s.at] = true;
            else s.bad = true;
          });
          if (s.bad) ui.say(t.why[see], 'bad');
          return undefined;
        },
      },
      base,
    );
  }
  /** Where the axis starts: d = { chart, by, last, tasks: [{ q, start }] }. */
  function axisStep(base, d) {
    var v = d.chart.v;
    return Object.assign(
      {
        start: function () {
          return {
            at: 0,
            low: d.from,
            got: d.tasks.map(function () {
              return false;
            }),
          };
        },
        draw: function (ui, s) {
          var t = d.tasks[s.at];
          if (s.low === t.start) s.got[s.at] = true;
          var ok = function (k) {
            return s.got[k];
          };
          ui.pick(d.tasks.length, s.at, ok, 'Task', function (k) {
            s.at = k;
          });
          ui.task('Your task', t.q);
          put(
            ui,
            bars(Object.assign({}, d.chart, { min: s.low, step: (d.chart.max - s.low) / 4 }), []),
            say(d.chart, 'bar chart from ' + s.low),
          );
          var go = function (k) {
            return function () {
              s.low += k * d.by;
            };
          };
          ui.mover(
            [
              ['−', 'Start lower', go(-1), s.low === 0],
              ['+', 'Start higher', go(1), s.low === d.last],
            ],
            'Axis from ' + s.low,
          );
          ui.metrics([
            [
              'It looks',
              num(Math.round(((v[1] - s.low) / (v[0] - s.low)) * 10) / 10) + ' times',
              'bar heights ' + (v[0] - s.low) + ' and ' + (v[1] - s.low),
              s.low ? 'gold' : 'ok',
            ],
            [
              'It really is',
              num(Math.round((v[1] / v[0]) * 10) / 10) + ' times',
              v[1] + ' ÷ ' + v[0],
              'blue',
            ],
          ]);
          if (s.got[s.at]) return Lab.finish(ui, s, d.tasks.length, ok, t.ok, 'task');
          return undefined;
        },
      },
      base,
    );
  }
  /** Level the bars, one at a time: d = [{ v, names, title }]. */
  function levelStep(base, d) {
    return Object.assign(
      {
        start: function () {
          return {
            at: 0,
            v: d.map(function (t) {
              return t.v.slice();
            }),
            hold: null,
            why: '',
          };
        },
        draw: function (ui, s) {
          var t = d[s.at];
          var v = s.v[s.at];
          var ok = function (k) {
            return s.v[k].every(function (x) {
              return x === s.v[k][0];
            });
          };
          var m = mean(t.v);
          ui.pick(d.length, s.at, ok, 'Task', function (k) {
            s.at = k;
            s.hold = null;
          });
          ui.task(
            'Your task',
            ok(s.at)
              ? 'The bars are level.'
              : 'Make the bars level. Take 1 from a tall bar and give it to a short one.',
          );
          put(
            ui,
            bars(
              { title: t.title, y: t.y, names: t.names, v: v, max: t.max, step: t.max > 8 ? 2 : 1 },
              s.hold === null ? [] : [s.hold],
            ),
            t.title,
          );
          if (ok(s.at))
            return Lab.finish(
              ui,
              s,
              d.length,
              ok,
              'Total ' +
                t.v.reduce(function (a, b) {
                  return a + b;
                }, 0) +
                ', shared by ' +
                v.length +
                ': the mean is ' +
                m +
                '.' +
                (t.end ? ' ' + t.end : ''),
              'task',
            );
          ui.board(
            v.map(function (x, i) {
              return {
                t: (s.hold === null ? 'Take: ' : 'Give: ') + t.names[i],
                cls: 'word' + (s.hold === i ? ' gold' : ''),
                off: s.hold === null && x === 0,
                tap: function () {
                  if (s.hold === null) s.hold = i;
                  else {
                    v[s.hold] -= 1;
                    v[i] += 1;
                    s.hold = null;
                  }
                },
              };
            }),
            v.length > 4 ? 3 : 2,
            'act',
          );
          ui.line(
            'Total: ' +
              v.reduce(function (a, b) {
                return a + b;
              }, 0) +
              '. It never changes.',
          );
          return undefined;
        },
      },
      base,
    );
  }
  /** Put values in order, then the middle shows: d = [[values]]. */
  function orderStep(base, d) {
    return Object.assign(
      {
        start: function () {
          return {
            at: 0,
            got: d.map(function () {
              return [];
            }),
            bad: null,
          };
        },
        draw: function (ui, s) {
          var v = d[s.at];
          var got = s.got[s.at];
          var ok = function (k) {
            return s.got[k].length === d[k].length;
          };
          var next = Math.min.apply(
            null,
            v.filter(function (x, i) {
              return got.indexOf(i) < 0;
            }),
          );
          var h = (v.length - 1) / 2;
          var mid = [Math.floor(h), Math.ceil(h)];
          ui.pick(d.length, s.at, ok, 'List', function (k) {
            s.at = k;
            s.bad = null;
          });
          ui.task(
            'Your task',
            ok(s.at)
              ? h % 1
                ? 'Two values are in the middle.'
                : 'One value is in the middle.'
              : 'Tap the numbers from smallest to largest.',
          );
          ui.board(
            got
              .map(function (i, k) {
                return { t: num(v[i]), cls: ok(s.at) && mid.indexOf(k) >= 0 ? 'gold' : 'on' };
              })
              .concat(
                v.slice(got.length).map(function () {
                  return { t: '', cls: 'dim' };
                }),
              ),
            v.length,
          );
          if (ok(s.at))
            return Lab.finish(
              ui,
              s,
              d.length,
              ok,
              h % 1
                ? 'The median is halfway between ' +
                    num(v[got[mid[0]]]) +
                    ' and ' +
                    num(v[got[mid[1]]]) +
                    ': ' +
                    num(median(v)) +
                    '.'
                : 'The median is ' + num(median(v)) + ', with ' + mid[0] + ' values on each side.',
              'list',
            );
          ui.board(
            v.map(function (x, i) {
              var used = got.indexOf(i) >= 0;
              return {
                t: used ? '' : num(x),
                label: num(x),
                cls: (used ? 'dim' : '') + (s.bad === i ? ' bad' : ''),
                tap: used
                  ? null
                  : function () {
                      if (x === next) {
                        got.push(i);
                        s.bad = null;
                      } else s.bad = i;
                    },
              };
            }),
            v.length,
            'act',
          );
          if (s.bad !== null) ui.say('There is a smaller number left.', 'bad');
          return undefined;
        },
      },
      base,
    );
  }
  return {
    pictures: pictures,
    sortStep: sortStep,
    drawStep: drawStep,
    scanStep: scanStep,
    stemStep: stemStep,
    outlierStep: outlierStep,
    totalStep: totalStep,
    copyStep: copyStep,
    chooseStep: chooseStep,
    axisStep: axisStep,
    levelStep: levelStep,
    orderStep: orderStep,
    table: table,
  };
})();
