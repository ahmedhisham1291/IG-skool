/* The part for two events of the plain lab kit (docs/adr/0156): events that overlap or not, one event when
   another has happened, a tree with probabilities, and relative frequency that settles. Marker "lab-kit: with
   chances events": the throws come from the chances part. */
var Events = (function () {
  'use strict';
  var C = Lab.C;
  var word = Lab.word;
  var num = Lab.num;
  var FILL = { blue: '#cfe2f3', gold: '#f0dfba', green: '#c9eadd', white: '#fff', off: '#f2f5f8' };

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
  function line(x, y, x2, y2, color, more) {
    return (
      '<path d="M' +
      f1(x) +
      ' ' +
      f1(y) +
      'L' +
      f1(x2) +
      ' ' +
      f1(y2) +
      '" stroke="' +
      color +
      '" stroke-width="1.8" fill="none"' +
      (more || '') +
      '/>'
    );
  }
  /** Tiles [[words, reason]]: the right one has the reason ''. */
  function choose(ui, s, list, take) {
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
      list.length,
      'act',
    );
    if (s.bad !== null) ui.say(list[s.bad][1], 'bad');
  }
  /** Balls in rows: items [{ t, fill, ring, off }]. */
  function balls(items, cols) {
    var gap = 320 / cols;
    var r = Math.min(17, gap / 2 - 3);
    var m = '';
    items.forEach(function (b, i) {
      var x = 20 + gap * ((i % cols) + 0.5);
      var y = 22 + Math.floor(i / cols) * 44;
      m +=
        '<circle cx="' +
        f1(x) +
        '" cy="' +
        y +
        '" r="' +
        r +
        '" fill="' +
        (b.off ? FILL.off : b.fill || FILL.white) +
        '" stroke="' +
        (b.off ? '#c3ccd8' : b.ring || C.ink) +
        '" stroke-width="' +
        (b.ring && !b.off ? 3 : 1.4) +
        '"/>' +
        word(x, y + 6, b.t, b.off ? '#b6c0ce' : C.ink, 15);
    });
    return { m: m, h: Math.ceil(items.length / cols) * 44 + 2 };
  }

  /** A tree of two steps with probabilities: { a: [names], b: [names], p: [first], q: [second], ask: places }. */
  function branches(t, on) {
    var m = '';
    var X = [14, 128, 246];
    var Y = [50, 146];
    var Z = [24, 72, 122, 170];
    var show = function (v, place) {
      return (t.ask || []).indexOf(place) >= 0 ? '?' : num(v);
    };
    var tag = function (x, y, v, place) {
      var ask = show(v, place) === '?';
      return word(x, y, show(v, place), ask ? C.red : C.deep, 14);
    };
    t.a.forEach(function (name, i) {
      var used = on.some(function (id) {
        return Math.floor(id / 2) === i;
      });
      m += line(X[0], 98, X[1] - 40, Y[i], used ? C.green : '#9aa7ba');
      m += tag(44, i ? 142 : 62, t.p[i], 'a' + i);
      m += word(X[1] - 34, Y[i] + 5, name, used ? C.green : C.ink, 14, 'start');
      t.b.forEach(function (other, j) {
        var id = i * 2 + j;
        var hit = on.indexOf(id) >= 0;
        m += line(X[1] + 32, Y[i], X[2] - 34, Z[id], hit ? C.green : '#9aa7ba');
        m += tag(X[1] + 54, (Y[i] + Z[id]) / 2 + (j ? 18 : -8), t.q[j], 'b' + id);
        m += word(X[2] - 28, Z[id] + 5, other, hit ? C.green : C.ink, 14, 'start');
        if (hit) m += word(350, Z[id] + 5, num(tidy(t.p[i] * t.q[j])), C.green, 15, 'end');
      });
    });
    return { m: m, h: 194 };
  }
  /** Spinners with equal sectors: lists of names. */
  function spinners(lists) {
    var m = '';
    lists.forEach(function (list, k) {
      var cx = (360 / lists.length) * (k + 0.5);
      var r = 56;
      var at = function (turn, far) {
        var a = (turn - 0.25) * 2 * Math.PI;
        return [f1(cx + far * Math.cos(a)), f1(66 + far * Math.sin(a))];
      };
      m +=
        '<circle cx="' +
        cx +
        '" cy="66" r="' +
        r +
        '" fill="' +
        FILL.blue +
        '" stroke="' +
        C.ink +
        '" stroke-width="1.6"/>';
      list.forEach(function (name, i) {
        var p = at(i / list.length, r);
        var w = at((i + 0.5) / list.length, r * 0.62);
        m += line(cx, 66, p[0], p[1], C.ink) + word(w[0], w[1] + 6, name, C.ink, 16);
      });
      m += '<circle cx="' + cx + '" cy="66" r="4" fill="' + C.ink + '"/>';
      if (lists.length > 1) m += word(cx, 142, k ? 'Second' : 'First', C.mute, 13);
    });
    return { m: m, h: lists.length > 1 ? 150 : 128 };
  }
  /** Relative frequency against the number of trials: { to, top, lines: [[name, [[n, value]]]], fair }. */
  function graph(o) {
    var X = function (n) {
      return 48 + (n / o.to) * 284;
    };
    var Y = function (v) {
      return 132 - (v / o.top) * 118;
    };
    var m = '';
    for (var i = 0; i <= 5; i += 1) {
      var v = tidy((o.top * i) / 5);
      m += line(48, Y(v), 332, Y(v), '#e3e8ef') + word(42, Y(v) + 5, num(v), C.mute, 12, 'end');
      if (i) m += word(X((o.to * i) / 5), 150, num((o.to * i) / 5), C.mute, 12);
    }
    m += line(48, 12, 48, 132, C.ink) + line(48, 132, 336, 132, C.ink);
    if (o.fair !== undefined)
      m += line(48, Y(o.fair), 332, Y(o.fair), C.red, ' stroke-dasharray="5 4"');
    o.lines.forEach(function (l, k) {
      var color = k ? C.deep : C.blue;
      l[1].forEach(function (p, i) {
        if (i) m += line(X(l[1][i - 1][0]), Y(l[1][i - 1][1]), X(p[0]), Y(p[1]), color);
        m +=
          '<circle cx="' +
          f1(X(p[0])) +
          '" cy="' +
          f1(Y(p[1])) +
          '" r="3.6" fill="' +
          color +
          '"/>';
      });
      if (o.lines.length > 1) m += word(k ? 332 : 200, 172, '● ' + l[0], color, 13, 'end');
    });
    return { m: m, h: o.lines.length > 1 ? 180 : 156 };
  }
  var pictures = {
    table: Lab.table,
    balls: function (ui, a) {
      var p = balls(
        a[0].map(function (t) {
          return { t: String(t), fill: FILL.blue };
        }),
        a[1] || 8,
      );
      ui.scene(p.h, p.m, 'Balls: ' + a[0].join(', '));
    },
    branches: function (ui, a) {
      var p = branches(a[0], []);
      ui.scene(p.h, p.m, 'A tree diagram with probabilities');
    },
    spinners: function (ui, a) {
      var p = spinners(a[0]);
      ui.scene(p.h, p.m, 'Spinners with equal parts');
    },
    graph: function (ui, a) {
      var p = graph(a[0]);
      ui.scene(p.h, p.m, 'Relative frequency after each number of trials');
    },
  };

  /**
   * Tap all numbers in A or B, then say if both can happen: tasks [{ q, upTo, a: [name, numbers], b: [name,
   * numbers], kinds: [[words, reason]], ok }].
   */
  function eitherStep(base, d) {
    var union = function (t) {
      return t.a[1].concat(
        t.b[1].filter(function (n) {
          return t.a[1].indexOf(n) < 0;
        }),
      );
    };
    return Object.assign(
      {
        start: start(d, function () {
          return { got: [], done: false };
        }),
        draw: function (ui, s) {
          var t = d[s.at];
          var v = s.v[s.at];
          var ok = function (k) {
            return s.v[k].done;
          };
          var all = v.got.length === union(t).length;
          head(ui, s, d, ok, 'Pair');
          ui.eq(
            all
              ? '[[' +
                  t.a[1].length +
                  '/' +
                  t.upTo +
                  ']] + [[' +
                  t.b[1].length +
                  '/' +
                  t.upTo +
                  ']] ' +
                  (t.a[1].length + t.b[1].length === v.got.length ? '=' : '≠') +
                  ' [[' +
                  v.got.length +
                  '/' +
                  t.upTo +
                  ']]'
              : 'P(A or B) = ? out of ' + t.upTo,
          );
          var items = [];
          for (var n = 1; n <= t.upTo; n += 1) {
            var on = v.got.indexOf(n) >= 0;
            var inA = t.a[1].indexOf(n) >= 0;
            var inB = t.b[1].indexOf(n) >= 0;
            items.push({
              t: num(n),
              fill: !on ? FILL.white : inA && inB ? FILL.green : inA ? FILL.blue : FILL.gold,
              ring: on && inA && inB ? C.red : undefined,
            });
          }
          var p = balls(items, 6);
          ui.scene(
            p.h + 22,
            p.m +
              word(20, p.h + 16, 'A: ' + t.a[0], C.blue, 14, 'start') +
              word(340, p.h + 16, 'B: ' + t.b[0], C.deep, 14, 'end'),
            v.got.length + ' numbers are in A or B',
          );
          if (ok(s.at)) return Lab.finish(ui, s, d.length, ok, t.ok, 'pair');
          if (all) {
            ui.line('Can A and B happen together?');
            choose(ui, s, t.kinds, function () {
              v.done = true;
            });
            return undefined;
          }
          var tiles = [];
          items.forEach(function (b, i) {
            tiles.push({
              t: b.t,
              on: v.got.indexOf(i + 1) >= 0,
              cls: s.bad === i ? 'bad' : '',
              tap: function () {
                if (v.got.indexOf(i + 1) >= 0) return;
                s.bad = union(t).indexOf(i + 1) < 0 ? i : null;
                if (s.bad === null) v.got.push(i + 1);
              },
            });
          });
          ui.board(tiles, 6);
          if (s.bad !== null) ui.say(num(s.bad + 1) + ' is not in A and not in B.', 'bad');
          return undefined;
        },
      },
      base,
    );
  }

  /**
   * Look at all, then only at a part: tasks [{ q, items: [[text, in the part, fits]], cols, part, event, kinds:
   * [[words, reason]], ok }].
   */
  function givenStep(base, d) {
    var count = function (list) {
      return list.filter(function (b) {
        return b[2];
      }).length;
    };
    return Object.assign(
      {
        start: start(d, function () {
          return { part: false, seen: false, done: false };
        }),
        draw: function (ui, s) {
          var t = d[s.at];
          var v = s.v[s.at];
          var ok = function (k) {
            return s.v[k].done;
          };
          head(ui, s, d, ok, 'Bag');
          var inside = t.items.filter(function (b) {
            return b[1];
          });
          var part = v.part || v.done;
          var now = part ? inside : t.items;
          ui.eq('P(' + t.event + ')\n= ' + count(now) + ' out of ' + now.length);
          var p = balls(
            t.items.map(function (b) {
              return {
                t: b[0],
                off: part && !b[1],
                fill: b[1] ? FILL.white : '#d5dbe4',
                ring: b[2] ? C.green : undefined,
              };
            }),
            t.cols,
          );
          ui.scene(p.h, p.m, now.length + ' balls, ' + count(now) + ' of them fit');
          ui.metrics([
            ['All', '[[' + count(t.items) + '/' + t.items.length + ']]', t.event, 'blue'],
            [
              'Only ' + t.part,
              v.seen ? '[[' + count(inside) + '/' + inside.length + ']]' : '?',
              t.event,
              'gold',
            ],
          ]);
          if (ok(s.at)) return Lab.finish(ui, s, d.length, ok, t.ok, 'bag');
          if (!v.seen)
            ui.board(
              [
                {
                  t: 'Now only: ' + t.part,
                  cls: 'word',
                  tap: function () {
                    v.part = true;
                    v.seen = true;
                  },
                },
              ],
              1,
              'act',
            );
          else {
            ui.line('Does it change the probability?');
            choose(ui, s, t.kinds, function () {
              v.done = true;
            });
          }
          return undefined;
        },
      },
      base,
    );
  }

  /** Tap every path that fits: tasks [{ q, a, b, p, q2, want: [places 0 to 3], no: { place: reason }, ok }]. */
  function branchStep(base, d) {
    return Object.assign(
      {
        start: start(d, function () {
          return [];
        }),
        draw: function (ui, s) {
          var t = d[s.at];
          var on = s.v[s.at];
          var ok = function (k) {
            return s.v[k].length === d[k].want.length;
          };
          head(ui, s, d, ok, 'Tree');
          var value = function (id) {
            return tidy(t.p[Math.floor(id / 2)] * t.q2[id % 2]);
          };
          var sum = tidy(
            on.reduce(function (a, id) {
              return a + value(id);
            }, 0),
          );
          var last = on[on.length - 1];
          ui.eq(
            !on.length
              ? 'Multiply along the branches'
              : on.length === 1
                ? num(t.p[Math.floor(last / 2)]) + ' × ' + num(t.q2[last % 2]) + ' = ' + num(sum)
                : on
                    .map(function (id) {
                      return num(value(id));
                    })
                    .join(' + ') +
                  ' = ' +
                  num(sum),
          );
          var p = branches({ a: t.a, b: t.b, p: t.p, q: t.q2 }, on);
          ui.scene(p.h, p.m, 'A tree diagram with ' + on.length + ' paths marked');
          if (ok(s.at)) return Lab.finish(ui, s, d.length, ok, t.ok, 'tree');
          ui.board(
            [0, 1, 2, 3].map(function (id) {
              return {
                t: t.a[Math.floor(id / 2)] + ', ' + t.b[id % 2],
                cls: 'word' + (on.indexOf(id) >= 0 ? ' good' : s.bad === id ? ' bad' : ''),
                tap: function () {
                  if (on.indexOf(id) >= 0) return;
                  s.bad = t.want.indexOf(id) < 0 ? id : null;
                  if (s.bad === null) on.push(id);
                },
              };
            }),
            2,
            'act',
          );
          if (s.bad !== null) ui.say(t.no, 'bad');
          else if (on.length) ui.say('Right. There is another path that fits.', 'good');
          return undefined;
        },
      },
      base,
    );
  }

  /**
   * Trials until the relative frequency settles, then an estimate: tasks [{ q, p, top, what, word, people:
   * [[name, seed]], ask, kinds: [[words, reason]], ok }].
   */
  function settleStep(base, d) {
    var TOP = 1000;
    var part = function (t, seed, n) {
      return tidy(Math.round((Chances.throws(seed, t.p, n) / n) * 1000) / 1000);
    };
    return Object.assign(
      {
        start: start(d, function () {
          return { runs: [], done: false };
        }),
        draw: function (ui, s) {
          var t = d[s.at];
          var v = s.v[s.at];
          var n = v.runs.length ? v.runs[v.runs.length - 1] : 0;
          var ok = function (k) {
            return s.v[k].done;
          };
          head(ui, s, d, ok, 'Experiment');
          var first = t.people[0];
          ui.eq(
            n
              ? Chances.throws(first[1], t.p, n) +
                  ' ÷ ' +
                  num(n) +
                  ' = ' +
                  num(part(t, first[1], n))
              : 'No ' + t.word + ' yet',
          );
          var g = graph({
            to: TOP,
            top: t.top,
            lines: t.people.map(function (w) {
              return [
                w[0],
                v.runs.map(function (r) {
                  return [r, Math.min(part(t, w[1], r), t.top)];
                }),
              ];
            }),
          });
          ui.scene(g.h, g.m, 'Relative frequency after ' + n + ' ' + t.word);
          ui.metrics(
            t.people.map(function (w, i) {
              return [w[0], n ? num(part(t, w[1], n)) : '?', t.what, i ? 'gold' : 'blue'];
            }),
          );
          if (ok(s.at)) return Lab.finish(ui, s, d.length, ok, t.ok, 'experiment');
          if (n === TOP) {
            ui.line(t.ask);
            choose(ui, s, t.kinds, function () {
              v.done = true;
            });
            return undefined;
          }
          var go = function (k) {
            return function () {
              v.runs.push(k);
            };
          };
          ui.mover(
            [
              ['+10', '10 ' + t.word + ' more', go(n + 10), n >= 50],
              ['+100', '100 ' + t.word + ' more', go(n - (n % 100) + 100), false],
            ],
            num(n) + ' ' + t.word,
          );
          return undefined;
        },
      },
      base,
    );
  }
  return {
    pictures: pictures,
    eitherStep: eitherStep,
    givenStep: givenStep,
    branchStep: branchStep,
    settleStep: settleStep,
  };
})();
