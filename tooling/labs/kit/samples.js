/* The samples part of the plain lab kit (docs/adr/0156): plan which data to collect, look between two values, make
   tallies, draw numbers by chance, take every kth name, compare samples. Written on top of the charts part. Marker
   "lab-kit: with charts samples". */
var Samples = (function () {
  'use strict';
  var C = Lab.C;
  var word = Lab.word;
  var num = Lab.num;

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

  /**
   * Which data answer the questions? tasks [{ q, asks: [[question, [places of the data it needs]]], data: [[name, the
   * reason when no question needs it]], ok }].
   */
  function planStep(base, d) {
    var full = function (t, have) {
      return t.asks.every(function (a) {
        return a[1].every(function (i) {
          return have.indexOf(i) >= 0;
        });
      });
    };
    return Object.assign(
      {
        start: start(d, function () {
          return [];
        }),
        draw: function (ui, s) {
          var t = d[s.at];
          var have = s.v[s.at];
          var ok = function (k) {
            return full(d[k], s.v[k]);
          };
          head(ui, s, d, ok, 'Plan');
          ui.board(
            t.asks.map(function (a, i) {
              var got = a[1].filter(function (k) {
                return have.indexOf(k) >= 0;
              }).length;
              return {
                t:
                  'Question ' + (i + 1) + ': ' + a[0] + '\n' + got + ' of ' + a[1].length + ' data',
                cls: 'word' + (got === a[1].length ? ' good' : ''),
              };
            }),
            1,
          );
          if (ok(s.at)) return Lab.finish(ui, s, d.length, ok, t.ok, 'plan');
          ui.line('Tap the data that you must collect.');
          ui.board(
            t.data.map(function (x, i) {
              return {
                t: x[0],
                cls: 'word' + (have.indexOf(i) >= 0 ? ' chosen' : s.bad === i ? ' bad' : ''),
                tap: function () {
                  s.bad = null;
                  if (x[1]) s.bad = i;
                  else if (have.indexOf(i) < 0) have.push(i);
                },
              };
            }),
            2,
            'act',
          );
          if (s.bad !== null) ui.say(t.data[s.bad][1], 'bad');
          return undefined;
        },
      },
      base,
    );
  }

  /**
   * Is there a value between? tasks [{ q, line: [from, to, unit] or null for words, more: values that lie between (none
   * for a count), words: the values when there is no line, tiles, ok }].
   */
  function betweenStep(base, d) {
    return Object.assign(
      {
        start: start(d, function () {
          return { look: false, done: false };
        }),
        draw: function (ui, s) {
          var t = d[s.at];
          var v = s.v[s.at];
          var ok = function (k) {
            return s.v[k].done;
          };
          head(ui, s, d, ok, 'Kind');
          if (t.line) {
            var X = function (x) {
              return 50 + ((x - t.line[0]) / (t.line[1] - t.line[0])) * 260;
            };
            var m = '<path d="M24 60H336" stroke="' + C.ink + '" stroke-width="1.8"/>';
            var mark = function (x, big) {
              return (
                '<circle cx="' +
                f1(X(x)) +
                '" cy="60" r="' +
                (big ? 6 : 4) +
                '" fill="' +
                (big ? C.blue : C.gold) +
                '"/>' +
                word(f1(X(x)), big ? 86 : 44, num(x), big ? C.ink : C.deep, big ? 16 : 12)
              );
            };
            if (v.look)
              m += t.more
                .map(function (x) {
                  return mark(x, false);
                })
                .join('');
            m += mark(t.line[0], true) + mark(t.line[1], true);
            if (v.look && !t.more.length) m += word(180, 44, 'nothing here', C.mute, 14);
            ui.scene(
              100,
              m,
              'A number line from ' + t.line[0] + ' to ' + t.line[1] + ' ' + t.line[2],
            );
          } else
            ui.board(
              t.words.map(function (w) {
                return { t: w, cls: 'word' };
              }),
              t.words.length,
            );
          if (ok(s.at)) return Lab.finish(ui, s, d.length, ok, t.ok, 'kind');
          if (t.line && !v.look) {
            ui.line(
              'Can there be a value between ' +
                num(t.line[0]) +
                ' and ' +
                num(t.line[1]) +
                ' ' +
                t.line[2] +
                '?',
            );
            ui.act('Look between them', 'wide', function () {
              v.look = true;
            });
            return undefined;
          }
          ui.line('What kind of data is it?');
          choose(ui, s, t.tiles, 1, function () {
            v.done = true;
          });
          return undefined;
        },
      },
      base,
    );
  }

  /** Tally marks for a number, each fifth one goes across. */
  function marks(n, x, y) {
    var m = '';
    for (var i = 0; i < n; i += 1) {
      var g = Math.floor(i / 5);
      var k = i % 5;
      var left = x + g * 34;
      m +=
        k < 4
          ? '<path d="M' +
            (left + k * 6) +
            ' ' +
            (y - 9) +
            'V' +
            (y + 9) +
            '" stroke="' +
            C.ink +
            '" stroke-width="2"/>'
          : '<path d="M' +
            (left - 4) +
            ' ' +
            (y + 7) +
            'L' +
            (left + 22) +
            ' ' +
            (y - 7) +
            '" stroke="' +
            C.ink +
            '" stroke-width="2"/>';
    }
    return m;
  }
  /** A tally chart: rows of names, numbers, and the frequency when `sums` is true. */
  function chart(ui, names, counts, sums) {
    var m = '';
    names.forEach(function (n, i) {
      var y = 22 + i * 32;
      m += word(16, y + 5, n.replace(/\*/g, ''), C.ink, 14, 'start') + marks(counts[i], 142, y);
      if (sums) m += word(340, y + 5, counts[i], C.deep, 15, 'end');
      m += '<path d="M10 ' + (y + 16) + 'H350" stroke="' + C.line + '" stroke-width="1"/>';
    });
    ui.scene(names.length * 32 + 12, m, 'A tally chart with ' + names.length + ' rows');
  }
  /**
   * Results come in, one after another: tasks [{ q, rows: [names], flow: [[what comes, its row, the reason when it is put
   * elsewhere]], ok }]. A child puts every result into its row.
   */
  function tallyStep(base, d) {
    return Object.assign(
      {
        start: start(d, function () {
          return 0;
        }),
        draw: function (ui, s) {
          var t = d[s.at];
          var n = s.v[s.at];
          var ok = function (k) {
            return s.v[k] === d[k].flow.length;
          };
          head(ui, s, d, ok, 'Chart');
          var counts = t.rows.map(function (r, i) {
            return t.flow.slice(0, n).filter(function (f) {
              return f[1] === i;
            }).length;
          });
          var done = ok(s.at);
          chart(ui, t.rows, counts, done);
          if (done) return Lab.finish(ui, s, d.length, ok, t.ok, 'chart');
          ui.eq(t.flow[n][0]);
          choose(
            ui,
            s,
            t.rows.map(function (r, i) {
              return [r, i === t.flow[n][1] ? '' : t.flow[n][2]];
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

  /** Numbered people in rows: `in_` are in the sample, `now` is the one that was drawn last. */
  function crowd(all, across, in_, now) {
    var w = 320 / across;
    var m = '';
    for (var i = 1; i <= all; i += 1) {
      var x = 20 + ((i - 1) % across) * w;
      var y = 6 + Math.floor((i - 1) / across) * 27;
      var on = in_.indexOf(i) >= 0;
      m +=
        '<rect x="' +
        f1(x + 1.5) +
        '" y="' +
        y +
        '" width="' +
        f1(w - 3) +
        '" height="23" rx="5" fill="' +
        (on ? '#cfe2f3' : '#f5f7fa') +
        '" stroke="' +
        (i === now ? C.red : on ? C.blue : C.line) +
        '" stroke-width="' +
        (i === now || on ? 1.8 : 1) +
        '"/>' +
        word(f1(x + w / 2), y + 16, i, on ? C.ink : C.mute, 12);
    }
    return [Math.ceil(all / across) * 27 + 8, m];
  }
  /**
   * Numbers by chance: tasks [{ q, all, across, need, draws: [numbers as they come], ok }]. A child takes a number or
   * leaves it out: when it is not on the list, or is in the sample already.
   */
  function drawStep(base, d) {
    var kept = function (t, n) {
      var out = [];
      t.draws.slice(0, n).forEach(function (x) {
        if (x <= t.all && out.indexOf(x) < 0) out.push(x);
      });
      return out;
    };
    return Object.assign(
      {
        start: start(d, function () {
          return { n: 0, open: false };
        }),
        draw: function (ui, s) {
          var t = d[s.at];
          var v = s.v[s.at];
          var ok = function (k) {
            return kept(d[k], s.v[k].n).length === d[k].need;
          };
          head(ui, s, d, ok, 'Sample');
          var have = kept(t, v.n);
          var x = t.draws[v.n];
          var c = crowd(t.all, t.across, have, v.open ? x : 0);
          ui.scene(c[0], c[1], 'A list of ' + t.all + ' people, in the sample: ' + have.join(', '));
          if (ok(s.at)) return Lab.finish(ui, s, d.length, ok, t.ok, 'sample');
          ui.line(have.length + ' of ' + t.need + ' people');
          if (!v.open) {
            ui.act('Draw a number', 'wide', function () {
              v.open = true;
              s.bad = null;
            });
            return undefined;
          }
          ui.eq('Number ' + x);
          var out = x > t.all;
          var twice = have.indexOf(x) >= 0;
          var next = function () {
            v.n += 1;
            v.open = false;
          };
          choose(
            ui,
            s,
            [
              [
                'Take this person',
                out
                  ? 'There is no number ' + x + ' on the list.'
                  : twice
                    ? 'This person is in the sample already.'
                    : '',
              ],
              [
                'Leave it out',
                out || twice
                  ? ''
                  : 'Why? Everybody has the same chance. You must take number ' + x + '.',
              ],
            ],
            2,
            next,
          );
          return undefined;
        },
      },
      base,
    );
  }

  /** Every kth name: tasks [{ q, all, across, want: the size of the sample, from: [k, start], ok }]. */
  function jumpStep(base, d) {
    var take = function (t, v) {
      var out = [];
      for (var i = v[1]; i <= t.all; i += v[0]) out.push(i);
      return out;
    };
    return Object.assign(
      {
        start: start(d, function (t) {
          return { j: t.from.slice(), done: false };
        }),
        draw: function (ui, s) {
          var t = d[s.at];
          var v = s.v[s.at];
          var ok = function (k) {
            return s.v[k].done;
          };
          head(ui, s, d, ok, 'Sample');
          var have = take(t, v.j);
          var c = crowd(t.all, t.across, have, 0);
          ui.scene(c[0], c[1], 'A list of ' + t.all + ' names, in the sample: ' + have.join(', '));
          ui.metrics([
            [
              'In the sample',
              String(have.length),
              'you want ' + t.want,
              have.length === t.want ? 'ok' : 'gold',
            ],
            [
              'The jump',
              'every ' + v.j[0] + (v.j[0] === 2 ? 'nd' : v.j[0] === 3 ? 'rd' : 'th'),
              'from number ' + v.j[1],
              'blue',
            ],
          ]);
          if (ok(s.at)) return Lab.finish(ui, s, d.length, ok, t.ok, 'sample');
          var go = function (i, k) {
            return function () {
              v.j[i] += k;
              s.bad = null;
            };
          };
          ui.mover(
            [
              ['−', 'Shorter jump', go(0, -1), v.j[0] <= 2],
              ['+', 'Longer jump', go(0, 1), v.j[0] >= 12],
            ],
            'Jump: ' + v.j[0],
          );
          ui.mover(
            [
              ['−', 'Start earlier', go(1, -1), v.j[1] <= 1],
              ['+', 'Start later', go(1, 1), v.j[1] >= 12],
            ],
            'Start: ' + v.j[1],
          );
          ui.button('Take this sample', function () {
            var fair = t.all / t.want;
            s.bad =
              v.j[0] !== fair
                ? 'This jump gives ' +
                  have.length +
                  ' names. What is ' +
                  t.all +
                  ' ÷ ' +
                  t.want +
                  '?'
                : v.j[1] > v.j[0]
                  ? 'The start must be one of the first ' +
                    v.j[0] +
                    ' names. Names before it have no chance now.'
                  : null;
            if (s.bad === null) v.done = true;
          });
          if (s.bad !== null) ui.say(s.bad, 'bad');
          return undefined;
        },
      },
      base,
    );
  }

  /**
   * One sample after another: tasks [{ q, title, names, samples: [[numbers]], max, step, tiles, ok }]. When all samples
   * are taken, a child says what they show.
   */
  function againStep(base, d) {
    return Object.assign(
      {
        start: start(d, function () {
          return { n: 1, done: false };
        }),
        draw: function (ui, s) {
          var t = d[s.at];
          var v = s.v[s.at];
          var ok = function (k) {
            return s.v[k].done;
          };
          head(ui, s, d, ok, 'Conjecture');
          var now = t.samples[v.n - 1];
          Charts.pictures.bars(
            ui,
            [
              {
                title: 'Sample ' + v.n + ' of ' + t.samples.length,
                y: 'People',
                names: t.names,
                v: now,
                min: 0,
                max: t.max,
                step: t.step,
              },
            ],
            {},
          );
          var top = Math.max.apply(null, now);
          ui.metrics([
            ['Most people', t.names[now.indexOf(top)], top + ' in this sample', 'gold'],
            [
              'All samples so far',
              t.names
                .map(function (n, i) {
                  return t.samples.slice(0, v.n).reduce(function (a, b) {
                    return a + b[i];
                  }, 0);
                })
                .join(' · '),
              t.names.join(' · '),
              'blue',
            ],
          ]);
          if (ok(s.at)) return Lab.finish(ui, s, d.length, ok, t.ok, 'conjecture');
          if (v.n < t.samples.length)
            ui.act('Take another sample', 'wide', function () {
              v.n += 1;
            });
          else
            choose(ui, s, t.tiles, 1, function () {
              v.done = true;
            });
          return undefined;
        },
      },
      base,
    );
  }
  return {
    pictures: Object.assign({}, Charts.pictures, {
      /** A tally chart: [names, numbers]. */
      tally: function (ui, a) {
        chart(ui, a[0], a[1], false);
      },
    }),
    planStep: planStep,
    betweenStep: betweenStep,
    tallyStep: tallyStep,
    drawStep: drawStep,
    jumpStep: jumpStep,
    againStep: againStep,
  };
})();
