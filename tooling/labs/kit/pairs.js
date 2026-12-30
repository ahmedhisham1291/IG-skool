/* Two sets of data, and grouped data (docs/adr/0156): frequency polygons, scatter graphs with a line
   of best fit, back-to-back stem-and-leaf diagrams, and the steps built round them. It builds on the
   charts part. Marker "lab-kit: with charts pairs". */
var Pairs = (function () {
  'use strict';
  var C = Lab.C;
  var word = Lab.word;
  var num = Lab.num;
  var X0 = 40;
  var W = 306;
  var INK = [C.blue, C.deep];

  function f1(n) {
    return Math.round(n * 10) / 10;
  }
  function tidy(n) {
    return Math.round(n * 1e6) / 1e6;
  }
  function add(list) {
    return list.reduce(function (a, b) {
      return a + b;
    }, 0);
  }
  function middle(edges, i) {
    return tidy((edges[i] + edges[i + 1]) / 2);
  }
  function spot(x, y, colour, r) {
    return (
      '<circle cx="' +
      x +
      '" cy="' +
      y +
      '" r="' +
      (r || 4.5) +
      '" fill="' +
      colour +
      '" stroke="#fff" stroke-width="1.2"/>'
    );
  }
  function line(x1, y1, x2, y2, colour, wide, dash) {
    return (
      '<path d="M' +
      f1(x1) +
      ' ' +
      f1(y1) +
      'L' +
      f1(x2) +
      ' ' +
      f1(y2) +
      '" stroke="' +
      colour +
      '" stroke-width="' +
      wide +
      '"' +
      (dash ? ' stroke-dasharray="6 4"' : '') +
      '/>'
    );
  }
  function across(from, to) {
    return function (v) {
      return f1(X0 + ((v - from) / (to - from)) * W);
    };
  }
  function legend(names, y) {
    return names
      .map(function (t, k) {
        return (
          line(30 + k * 165, y - 4, 58 + k * 165, y - 4, INK[k], 2.5, k) +
          word(64 + k * 165, y, t, C.ink, 12, 'start')
        );
      })
      .join('');
  }

  /**
   * Frequency polygons: o = { title, x, max, step, edges, v: list or two lists, key, bars: the bars
   * behind, upTo: only the first points }.
   */
  function poly(o) {
    var a = Charts.axes(o, 224);
    var e = o.edges;
    var X = across(e[0], e[e.length - 1]);
    var sets = Array.isArray(o.v[0]) ? o.v : [o.v];
    var m = a.m;
    if (o.bars)
      sets[0].forEach(function (v, i) {
        m +=
          '<rect x="' +
          X(e[i]) +
          '" y="' +
          a.Y(v) +
          '" width="' +
          f1(X(e[i + 1]) - X(e[i])) +
          '" height="' +
          f1(a.low - a.Y(v)) +
          '" fill="' +
          (i === o.upTo ? '#a9cbea' : '#e6eef7') +
          '" stroke="#9aa7ba"/>';
      });
    e.forEach(function (v) {
      m += line(X(v), a.low, X(v), a.low + 4, C.ink, 1) + word(X(v), a.low + 16, num(v), C.ink, 12);
    });
    sets.forEach(function (s, k) {
      var on = o.upTo === undefined ? s : s.slice(0, o.upTo);
      on.forEach(function (v, i) {
        if (i)
          m += line(
            X(middle(e, i - 1)),
            a.Y(on[i - 1]),
            X(middle(e, i)),
            a.Y(v),
            INK[k],
            2.2,
            k === 1,
          );
      });
      on.forEach(function (v, i) {
        m += spot(X(middle(e, i)), a.Y(v), INK[k]);
      });
    });
    if (o.key) m += legend(o.key, 240);
    return { m: m, h: o.key ? 246 : 224, a: a, X: X };
  }
  /**
   * A scatter graph: o = { title, x, y, from, to, by, max, step, dots: [[x, y]], line: its height at
   * both ends, out: the point that does not fit, cross: a point to mark }.
   */
  function dots(o, line2) {
    var a = Charts.axes(o, 236);
    var X = across(o.from, o.to);
    var m = a.m;
    for (var v = o.from; v <= o.to + 1e-9; v += o.by)
      m +=
        line(X(v), a.low, X(v), 40, C.line, 1) +
        word(X(tidy(v)), a.low + 16, num(tidy(v)), C.mute, 12);
    var l = line2 || o.line;
    if (l) m += line(X(o.from), a.Y(l[0]), X(o.to), a.Y(l[1]), C.deep, 2.4);
    o.dots.forEach(function (d, i) {
      m += spot(X(d[0]), a.Y(d[1]), i === o.out ? C.red : C.blue, 5);
    });
    if (o.cross) {
      var x = X(o.cross[0]);
      var y = a.Y(o.cross[1]);
      m +=
        line(x, a.low, x, y, C.green, 2, true) +
        line(x, y, X0, y, C.green, 2, true) +
        spot(x, y, C.green, 5);
    }
    return { m: m, h: 236 };
  }
  /**
   * Back-to-back: o = { names, stems, left, right: leaves of each row from the stem outwards, keys:
   * two lines, gap, on: leaves to mark, "L0.2" is the third leaf from the stem in the first row }.
   */
  function back(o, on) {
    var g = o.gap || 20;
    var top = 50 + (o.keys ? o.keys.length * 18 : 0);
    var m = (o.keys || [])
      .map(function (t, i) {
        return word(180, 14 + i * 18, t, C.mute, 13);
      })
      .join('');
    m += word(148, top - 24, o.names[0], C.blue, 14, 'end');
    m += word(212, top - 24, o.names[1], C.deep, 14, 'start');
    o.stems.forEach(function (s, i) {
      var y = top + i * 28;
      m += word(180, y, String(s), C.ink, 18);
      [
        ['L', o.left[i], -1],
        ['R', o.right[i], 1],
      ].forEach(function (side) {
        side[1].forEach(function (l, j) {
          var x = 180 + side[2] * (24 + g / 2 + j * g);
          if (on.indexOf(side[0] + i + '.' + j) >= 0)
            m +=
              '<rect x="' +
              (x - g / 2 + 0.5) +
              '" y="' +
              (y - 18) +
              '" width="' +
              (g - 1) +
              '" height="24" rx="8" fill="#f0dfba" stroke="' +
              C.deep +
              '"/>';
          m += word(x, y, String(l), C.ink, g > 24 ? 15 : 17);
        });
      });
    });
    var end = top + o.stems.length * 28 - 18;
    m += line(160, top - 18, 160, end, C.ink, 1.5) + line(200, top - 18, 200, end, C.ink, 1.5);
    return { m: m, h: end + 6 };
  }
  function put(ui, c, label) {
    ui.scene(c.h, c.m, label);
  }
  var pictures = Object.assign({}, Charts.pictures, {
    poly: function (ui, a) {
      put(ui, poly(a[0]), (a[0].title || '') + ', frequency polygon');
    },
    dots: function (ui, a, st) {
      var o = st.done ? a[0] : Object.assign({}, a[0], { cross: null });
      put(ui, dots(o), (a[0].title || '') + ', scatter graph');
    },
    back: function (ui, a, st) {
      put(ui, back(a[0], st.done ? a[0].hi || [] : []), 'Back-to-back stem-and-leaf diagram');
    },
  });
  // A step of the charts part shows these drawings too.
  Object.assign(Charts.pictures, pictures);

  function start(d, value) {
    return function () {
      return { at: 0, v: d.map(value), bad: null };
    };
  }
  function head(ui, s, d, ok, name, words) {
    ui.pick(d.length, s.at, ok, name, function (k) {
      s.at = k;
      s.bad = null;
    });
    ui.task('Your task', words || d[s.at].q);
  }

  /** Put each point over its class: tasks [{ q, chart: a poly, ok }]; the choices are start, middle, end. */
  function pointStep(base, d) {
    return Object.assign(
      {
        start: start(d, function () {
          return 0;
        }),
        draw: function (ui, s) {
          var t = d[s.at];
          var n = s.v[s.at];
          var e = t.chart.edges;
          var ok = function (k) {
            return s.v[k] === d[k].chart.v.length;
          };
          head(ui, s, d, ok, 'Graph');
          ui.eq(ok(s.at) ? n + ' classes, ' + n + ' points' : num(e[n]) + ' to ' + num(e[n + 1]));
          put(
            ui,
            poly(Object.assign({}, t.chart, { bars: true, upTo: n })),
            t.chart.title + ': ' + n + ' points of the frequency polygon',
          );
          if (ok(s.at)) return Lab.finish(ui, s, d.length, ok, t.ok, 'graph');
          var mid = middle(e, n);
          ui.board(
            [e[n], mid, e[n + 1]].map(function (v, i) {
              return {
                t: num(v),
                label: 'Over ' + num(v),
                cls: s.bad === i ? 'bad' : '',
                tap: function () {
                  if (i === 1) {
                    s.v[s.at] += 1;
                    s.bad = null;
                  } else s.bad = i;
                },
              };
            }),
            3,
            'act',
          );
          if (s.bad !== null)
            ui.say(
              num(s.bad ? e[n + 1] : e[n]) +
                ' is the ' +
                (s.bad ? 'end' : 'start') +
                ' of the class. The point stands for the whole class.',
              'bad',
            );
          return undefined;
        },
      },
      base,
    );
  }

  /** How far a line is from the points that count: the sum of the squares. */
  function off(o, l) {
    return add(
      o.dots.map(function (p, i) {
        if (i === o.out) return 0;
        var y = l[0] + ((l[1] - l[0]) * (p[0] - o.from)) / (o.to - o.from);
        return (p[1] - y) * (p[1] - y);
      }),
    );
  }
  /** Move the two ends of a line until it fits: tasks [{ q, chart: dots, start, by, fit, ok }]. */
  function fitStep(base, d) {
    return Object.assign(
      {
        start: start(d, function (t) {
          return t.start.slice();
        }),
        draw: function (ui, s) {
          var t = d[s.at];
          var o = t.chart;
          var l = s.v[s.at];
          var ok = function (k) {
            return off(d[k].chart, s.v[k]) <= d[k].fit;
          };
          head(ui, s, d, ok, 'Graph');
          var gaps = o.dots
            .filter(function (p, i) {
              return i !== o.out;
            })
            .map(function (p) {
              return p[1] - l[0] - ((l[1] - l[0]) * (p[0] - o.from)) / (o.to - o.from);
            });
          var above = gaps.filter(function (g) {
            return g > 0;
          }).length;
          put(ui, dots(o, l), o.title + ', with a line you can move');
          if (ok(s.at)) return Lab.finish(ui, s, d.length, ok, t.ok, 'graph');
          ['Left end', 'Right end'].forEach(function (name, i) {
            var go = function (k) {
              return function () {
                l[i] += k * t.by;
              };
            };
            ui.mover(
              [
                ['↓', name + ' down', go(-1), l[i] - t.by < (o.min || 0)],
                ['↑', name + ' up', go(1), l[i] + t.by > o.max],
              ],
              name,
            );
          });
          ui.metrics([
            ['Above the line', String(above), 'points', 'blue'],
            ['Below the line', String(gaps.length - above), 'points', 'gold'],
          ]);
          return undefined;
        },
      },
      base,
    );
  }

  /** Build the left side: d = { names, stems, right, values: in order of size, end }. */
  function backStep(base, d) {
    return Object.assign(
      {
        start: function () {
          return { n: 0, bad: null };
        },
        draw: function (ui, s) {
          var left = d.stems.map(function (k) {
            return d.values
              .slice(0, s.n)
              .filter(function (v) {
                return Math.floor(v / 10) === k;
              })
              .map(function (v) {
                return v % 10;
              });
          });
          var done = s.n === d.values.length;
          var v = d.values[s.n];
          ui.task(
            done ? 'Done' : 'Number ' + (s.n + 1) + ' of ' + d.values.length + ' for ' + d.names[0],
            done
              ? 'Both sides start at the stem.'
              : 'Which row does it go on? The smallest leaf stands next to the stem.',
          );
          ui.eq(done ? d.values.length + ' values, ' + d.values.length + ' leaves' : num(v));
          put(
            ui,
            back({ names: d.names, stems: d.stems, left: left, right: d.right }, []),
            'Back-to-back stem-and-leaf diagram',
          );
          if (done) return ui.done(d.end);
          ui.board(
            d.stems.map(function (k, i) {
              return {
                t: 'Stem ' + k,
                cls: s.bad === i ? 'bad word' : 'word',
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
                    (v < 20 ? ' ten and ' : ' tens and ') +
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

  /** Where are the people in their class? Tasks [{ q, edges, f, unit, ok }]: all at the start, middle, end. */
  function placeStep(base, d) {
    var WHERE = ['start', 'middle', 'end'];
    return Object.assign(
      {
        start: start(d, function () {
          return { now: 0, seen: [0] };
        }),
        draw: function (ui, s) {
          var t = d[s.at];
          var v = s.v[s.at];
          var ok = function (k) {
            return s.v[k].seen.length === 3 && s.v[k].now === 1;
          };
          var n = add(t.f);
          var at = function (i, w) {
            return tidy(t.edges[i] + ((t.edges[i + 1] - t.edges[i]) * w) / 2);
          };
          var mean = function (w) {
            return tidy(
              add(
                t.f.map(function (f, i) {
                  return f * at(i, w);
                }),
              ) / n,
            );
          };
          head(ui, s, d, ok, 'Table');
          ui.eq('Mean = ' + num(mean(v.now)) + ' ' + t.unit);
          var last = t.edges.length - 1;
          var X = function (x) {
            return f1(40 + ((x - t.edges[0]) / (t.edges[last] - t.edges[0])) * 280);
          };
          // The scene is as high as the highest pile.
          var low = 24 + Math.max.apply(null, t.f) * 10.5;
          var m = line(40, low, 320, low, C.ink, 1.5);
          t.edges.forEach(function (x) {
            m +=
              line(X(x), 8, X(x), low + 6, C.line, 1.5) + word(X(x), low + 22, num(x), C.ink, 14);
          });
          t.f.forEach(function (f, i) {
            // Classes that meet at one number stand side by side there.
            var side = (1 - v.now) * 9;
            for (var k = 0; k < f; k += 1)
              m += spot(X(at(i, v.now)) + side, low - 10 - k * 10.5, INK[i % 2], 4.8);
          });
          var x = X(mean(v.now));
          m += '<path d="M' + x + ' ' + (low + 28) + 'l-7 12h14z" fill="' + C.green + '"/>';
          m += word(x, low + 56, 'mean', C.green, 13);
          ui.scene(low + 62, m, n + ' values, all at the ' + WHERE[v.now] + ' of their class');
          ui.board(
            WHERE.map(function (w, i) {
              return {
                t: 'All at\nthe ' + w,
                label: 'All at the ' + w,
                on: v.now === i,
                cls: 'word',
                tap: function () {
                  v.now = i;
                  if (v.seen.indexOf(i) < 0) v.seen.push(i);
                },
              };
            }),
            3,
          );
          if (ok(s.at)) return Lab.finish(ui, s, d.length, ok, t.ok, 'table');
          if (v.seen.length === 3) ui.say('Now go back to the middle: the best guess.', '');
          return undefined;
        },
      },
      base,
    );
  }
  return {
    pictures: pictures,
    pointStep: pointStep,
    fitStep: fitStep,
    backStep: backStep,
    placeStep: placeStep,
  };
})();
