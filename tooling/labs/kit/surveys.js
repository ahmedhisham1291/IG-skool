/* The surveys part of the plain lab kit (docs/adr/0156): measure more and more people, choose a sample from a crowd,
   share a sample between groups, mend a question, and pictures that mislead. Written on top of the charts part.
   Marker "lab-kit: with charts surveys". */
var Surveys = (function () {
  'use strict';
  var C = Lab.C;
  var word = Lab.word;
  var num = Lab.num;
  var FILL = ['#7fb0dc', '#e3bc6e', '#8fcfb8', '#e2a3a3'];

  function f1(n) {
    return Math.round(n * 10) / 10;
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
            if (!t[1]) take();
          },
        };
      }),
      cols,
      'act',
    );
    if (s.bad !== null) ui.say(list[s.bad][1], 'bad');
  }
  function mean(list) {
    return (
      list.reduce(function (a, b) {
        return a + b;
      }, 0) / list.length
    );
  }
  function dot(x, y, r, fill, line) {
    return (
      '<circle cx="' +
      f1(x) +
      '" cy="' +
      f1(y) +
      '" r="' +
      r +
      '" fill="' +
      fill +
      '" stroke="' +
      (line || C.ink) +
      '" stroke-width="1.3"/>'
    );
  }

  /**
   * Two groups measured, a few more each time: tasks [{ q, names, unit, v: [list, list], by, lo, hi, tiles: [[words,
   * reason]], ok }]. When all are measured, a child says what the data show.
   */
  function gatherStep(base, d) {
    return Object.assign(
      {
        start: start(d, function (t) {
          return { n: t.by, said: false };
        }),
        draw: function (ui, s) {
          var t = d[s.at];
          var v = s.v[s.at];
          var ok = function (k) {
            return s.v[k].said;
          };
          head(ui, s, d, ok, 'Prediction');
          var X = function (x) {
            return 24 + ((x - t.lo) / (t.hi - t.lo)) * 312;
          };
          var m = '';
          t.v.forEach(function (all, k) {
            var low = 74 + k * 98;
            var piled = {};
            m += word(24, low - 57, t.names[k], C.ink, 14, 'start');
            m += '<path d="M14 ' + low + 'H346" stroke="' + C.ink + '" stroke-width="1.4"/>';
            for (var a = t.lo; a <= t.hi; a += 1) m += word(X(a), low + 15, a, C.mute, 11);
            all.slice(0, v.n).forEach(function (x) {
              piled[x] = (piled[x] || 0) + 1;
              m += dot(X(x), low + 3 - piled[x] * 11, 4.6, FILL[k]);
            });
            var c = X(mean(all.slice(0, v.n)));
            m +=
              '<path d="M' +
              f1(c) +
              ' ' +
              low +
              'V' +
              (low - 50) +
              '" stroke="' +
              C.deep +
              '" stroke-width="2" stroke-dasharray="4 3"/>';
          });
          ui.scene(192, m, v.n + ' results in each group, the dashed line is the mean');
          ui.metrics(
            t.v.map(function (all, k) {
              return [
                t.names[k],
                num(f1(mean(all.slice(0, v.n)))) + ' ' + t.unit,
                'mean of ' + v.n,
                k ? 'gold' : 'blue',
              ];
            }),
          );
          if (ok(s.at)) return Lab.finish(ui, s, d.length, ok, t.ok, 'prediction');
          if (v.n < t.v[0].length)
            ui.act('Measure ' + t.by + ' more in each group', 'wide', function () {
              v.n += t.by;
            });
          else
            choose(ui, s, t.tiles, 1, function () {
              v.said = true;
            });
          return undefined;
        },
      },
      base,
    );
  }

  /**
   * A crowd and several ways to choose a sample: tasks [{ q, crowd: 'x.x.' (x: has it), across, yes, ways: [[name,
   * [places in the crowd]]], best: which way, no: [reason of each way], ok }].
   */
  function crowdStep(base, d) {
    return Object.assign(
      {
        start: start(d, function () {
          return { way: null, done: false };
        }),
        draw: function (ui, s) {
          var t = d[s.at];
          var v = s.v[s.at];
          var ok = function (k) {
            return s.v[k].done;
          };
          head(ui, s, d, ok, 'Sample');
          var in_ = v.way === null ? [] : t.ways[v.way][1];
          var rows = Math.ceil(t.crowd.length / t.across);
          var gap = 320 / t.across;
          var m = '';
          var share = function (list) {
            var yes = list.filter(function (i) {
              return t.crowd.charAt(i) === 'x';
            }).length;
            return [yes, list.length, Math.round((yes / list.length) * 100)];
          };
          for (var i = 0; i < t.crowd.length; i += 1) {
            var x = 20 + gap * ((i % t.across) + 0.5);
            var y = 16 + 27 * Math.floor(i / t.across);
            if (in_.indexOf(i) >= 0) m += dot(x, y, 12, '#fff', C.blue);
            m += dot(x, y, 7, t.crowd.charAt(i) === 'x' ? FILL[1] : '#e6eaf0');
          }
          ui.scene(
            rows * 27 + 8,
            m,
            'A crowd of ' + t.crowd.length + ', ' + in_.length + ' of them in the sample',
          );
          var all = share(
            t.crowd.split('').map(function (c, k) {
              return k;
            }),
          );
          var some = in_.length ? share(in_) : null;
          ui.metrics([
            ['Everybody', all[2] + '%', all[0] + ' of ' + all[1] + ' ' + t.yes, 'blue'],
            [
              'Your sample',
              some ? some[2] + '%' : '?',
              some ? some[0] + ' of ' + some[1] + ' ' + t.yes : 'choose a way',
              'gold',
            ],
          ]);
          if (ok(s.at)) return Lab.finish(ui, s, d.length, ok, t.ok, 'sample');
          ui.board(
            t.ways.map(function (w, k) {
              return {
                t: w[0],
                cls: 'word' + (v.way === k ? ' chosen' : ''),
                tap: function () {
                  v.way = k;
                  s.bad = null;
                },
              };
            }),
            1,
            'act',
          );
          if (v.way !== null)
            ui.act('This sample is fair', 'wide', function () {
              if (v.way === t.best) v.done = true;
              else s.bad = v.way;
            });
          if (s.bad !== null) ui.say(t.no[s.bad], 'bad');
          return undefined;
        },
      },
      base,
    );
  }

  /**
   * A sample shared between groups: tasks [{ q, groups: [[name, how many]], first: [numbers at the start], ok }]. The
   * sample keeps its size when a child has moved everyone; it is done when each group has its fair share.
   */
  function quotaStep(base, d) {
    var sum = function (list) {
      return list.reduce(function (a, b) {
        return a + b;
      }, 0);
    };
    var many = function (t) {
      return sum(
        t.groups.map(function (g) {
          return g[1];
        }),
      );
    };
    return Object.assign(
      {
        start: start(d, function (t) {
          return t.first.slice();
        }),
        draw: function (ui, s) {
          var t = d[s.at];
          var v = s.v[s.at];
          var ok = function (k) {
            return d[k].groups.every(function (g, i) {
              return s.v[k][i] * many(d[k]) === g[1] * sum(d[k].first);
            });
          };
          head(ui, s, d, ok, 'Group');
          var size = sum(t.first);
          var bar = function (list, y, words) {
            var x = 20;
            var all = sum(list);
            var m = word(20, y - 7, words, C.mute, 13, 'start');
            list.forEach(function (n, i) {
              var w = (320 * n) / Math.max(all, 1);
              if (!n) return;
              m +=
                '<rect x="' +
                f1(x) +
                '" y="' +
                y +
                '" width="' +
                f1(w) +
                '" height="34" fill="' +
                FILL[i] +
                '" stroke="' +
                C.ink +
                '" stroke-width="1.3"/>';
              if (w > 24) m += word(f1(x + w / 2), y + 22, num(n), C.ink, 15);
              x += w;
            });
            return m;
          };
          var m = bar(
            t.groups.map(function (g) {
              return g[1];
            }),
            22,
            'Everybody: ' + num(many(t)),
          );
          m += bar(v, 84, 'Your sample: ' + sum(v));
          ui.scene(122, m, 'Two bars: everybody, and the sample with ' + v.join(', '));
          if (ok(s.at)) return Lab.finish(ui, s, d.length, ok, t.ok, 'group');
          var full = sum(v) >= size;
          t.groups.forEach(function (g, i) {
            var go = function (k) {
              return function () {
                v[i] += k;
              };
            };
            ui.mover(
              [
                ['−', 'One less: ' + g[0], go(-1), v[i] === 0],
                ['+', 'One more: ' + g[0], go(1), full],
              ],
              g[0] + ': ' + v[i],
            );
          });
          ui.say(
            full
              ? 'The cuts in both bars must stand under each other. First take one away, then give it to another group.'
              : size - sum(v) + ' still to give. The sample has ' + size + ' people.',
            '',
          );
          return undefined;
        },
      },
      base,
    );
  }

  /**
   * A question with words that push: tasks [{ q, parts: [[words, true when they push, what the push does]], fair: the
   * mended question, ok }]. A child taps every part that pushes.
   */
  function mendStep(base, d) {
    return Object.assign(
      {
        start: start(d, function () {
          return [];
        }),
        draw: function (ui, s) {
          var t = d[s.at];
          var found = s.v[s.at];
          var ok = function (k) {
            return (
              s.v[k].length ===
              d[k].parts.filter(function (p) {
                return p[1];
              }).length
            );
          };
          head(ui, s, d, ok, 'Question');
          var done = ok(s.at);
          ui.board(
            t.parts.map(function (p, i) {
              return {
                t: p[0],
                cls: 'word' + (found.indexOf(i) >= 0 ? ' chosen' : s.bad === i ? ' bad' : ''),
                tap: done
                  ? undefined
                  : function () {
                      s.bad = null;
                      if (!p[1]) s.bad = i;
                      else if (found.indexOf(i) < 0) found.push(i);
                    },
              };
            }),
            1,
          );
          if (done) ui.eq(t.fair);
          if (done) return Lab.finish(ui, s, d.length, ok, t.ok, 'question');
          if (s.bad !== null) ui.say('These words only say what the question is about.', 'bad');
          else if (found.length)
            ui.say(
              t.parts[found[found.length - 1]][2] + ' There is one more part that pushes.',
              '',
            );
          return undefined;
        },
      },
      base,
    );
  }

  /** A line graph of a time series in a window: o = { title, y, names, v, max, step }, only from place `from` on. */
  function run(o, from) {
    var low = 150;
    var n = o.v.length - from;
    var X = function (i) {
      return n === 1 ? 193 : 56 + ((i - from) * 274) / (n - 1);
    };
    var Y = function (v) {
      return low - (v / o.max) * 112;
    };
    var m = word(180, 14, o.title, C.ink, 14) + word(4, 30, o.y, C.mute, 12, 'start');
    for (var v = 0; v <= o.max; v += o.step)
      m +=
        '<path d="M40 ' +
        f1(Y(v)) +
        'H346" stroke="' +
        (v ? C.line : C.ink) +
        '" stroke-width="1"/>' +
        word(34, f1(Y(v)) + 4, v, C.mute, 12, 'end');
    var path = '';
    for (var i = from; i < o.v.length; i += 1) {
      path += (path ? 'L' : 'M') + f1(X(i)) + ' ' + f1(Y(o.v[i]));
      m += dot(X(i), Y(o.v[i]), 4.4, FILL[0]) + word(X(i), low + 17, o.names[i], C.ink, 12);
    }
    return '<path d="' + path + '" fill="none" stroke="' + C.blue + '" stroke-width="2.2"/>' + m;
  }
  /**
   * A graph that shows only a part: tasks [{ q, chart, from: where the window starts, ok }]. A child opens the window
   * until all of the data are there.
   */
  function windowStep(base, d) {
    return Object.assign(
      {
        start: start(d, function (t) {
          return t.from;
        }),
        draw: function (ui, s) {
          var t = d[s.at];
          var from = s.v[s.at];
          var ok = function (k) {
            return s.v[k] === 0;
          };
          head(ui, s, d, ok, 'Graph');
          var o = t.chart;
          ui.scene(176, run(o, from), o.title + ', from ' + o.names[from]);
          var end = o.v.length - 1;
          var change = function (k) {
            var by = o.v[end] - o.v[k];
            return by > 0 ? 'up by ' + num(by) : by < 0 ? 'down by ' + num(-by) : 'the same';
          };
          ui.metrics([
            ['The poster', change(t.from), 'since ' + o.names[t.from], 'gold'],
            [
              'All of it',
              from ? '?' : change(0),
              from ? 'open the graph' : 'since ' + o.names[0],
              'blue',
            ],
          ]);
          if (ok(s.at)) return Lab.finish(ui, s, d.length, ok, t.ok, 'graph');
          ui.act('Show one more on the left', 'wide', function () {
            s.v[s.at] -= 1;
          });
          return undefined;
        },
      },
      base,
    );
  }

  /** Two squares that stand for two numbers: o = { names, v, wide: [side, side] }. */
  function icons(o) {
    var u = 96 / Math.max(o.wide[0], o.wide[1]);
    return o.wide
      .map(function (w, i) {
        var a = w * u;
        var x = 100 + i * 160;
        return (
          '<rect x="' +
          f1(x - a / 2) +
          '" y="' +
          f1(108 - a) +
          '" width="' +
          f1(a) +
          '" height="' +
          f1(a) +
          '" rx="5" fill="' +
          FILL[i] +
          '" stroke="' +
          C.ink +
          '" stroke-width="1.4"/>' +
          word(x, 126, o.names[i], C.ink, 14) +
          word(x, 144, num(o.v[i]), C.mute, 13)
        );
      })
      .join('');
  }
  /**
   * A picture that grows both ways: tasks [{ q, names, v: [small, large], by: a tenth of a side, ok }]. A child makes
   * the second square so large that its area is right.
   */
  function iconStep(base, d) {
    var right = function (t) {
      return Math.round(Math.sqrt(t.v[1] / t.v[0]) * 10) / 10;
    };
    return Object.assign(
      {
        start: start(d, function (t) {
          return t.v[1] / t.v[0];
        }),
        draw: function (ui, s) {
          var t = d[s.at];
          var k = s.v[s.at];
          var ok = function (i) {
            return s.v[i] === right(d[i]);
          };
          head(ui, s, d, ok, 'Picture');
          ui.scene(
            152,
            icons({ names: t.names, v: t.v, wide: [1, k] }),
            'Two squares, the second one is ' + k + ' times as wide',
          );
          ui.metrics([
            ['The number', num(t.v[1] / t.v[0]) + ' times', t.v[1] + ' ÷ ' + t.v[0], 'blue'],
            [
              'The picture',
              num(Math.round(k * k * 100) / 100) + ' times',
              k + ' × ' + k + ', its area',
              ok(s.at) ? 'ok' : 'gold',
            ],
          ]);
          if (ok(s.at)) return Lab.finish(ui, s, d.length, ok, t.ok, 'picture');
          ui.mover(
            [
              [
                '−',
                'Narrower',
                function () {
                  s.v[s.at] = f1(k - t.by);
                },
                k <= 1,
              ],
              [
                '+',
                'Wider',
                function () {
                  s.v[s.at] = f1(k + t.by);
                },
                k >= t.v[1] / t.v[0],
              ],
            ],
            k + ' times as wide',
          );
          return undefined;
        },
      },
      base,
    );
  }
  var pictures = Object.assign({}, Charts.pictures, {
    run: function (ui, a) {
      ui.scene(176, run(a[0], 0), a[0].title);
    },
    icons: function (ui, a) {
      ui.scene(152, icons(a[0]), 'Two squares for ' + a[0].names.join(' and '));
    },
  });
  return {
    pictures: pictures,
    gatherStep: gatherStep,
    crowdStep: crowdStep,
    quotaStep: quotaStep,
    mendStep: mendStep,
    windowStep: windowStep,
    iconStep: iconStep,
  };
})();
