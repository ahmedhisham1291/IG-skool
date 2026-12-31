/* The chance part of the plain lab kit (docs/adr/0156): an event and its opposite on one bar, a grid
   and a tree of outcomes, and trials that settle. Marker "lab-kit: with chances". */
var Chances = (function () {
  'use strict';
  var C = Lab.C;
  var word = Lab.word;
  var num = Lab.num;

  function tidy(v) {
    return Math.round(v * 1e6) / 1e6;
  }
  function line(x, y, x2, y2, colour) {
    return (
      '<path d="M' +
      x +
      ' ' +
      y +
      'L' +
      x2 +
      ' ' +
      y2 +
      '" stroke="' +
      colour +
      '" stroke-width="1.8" fill="none"/>'
    );
  }
  function head(ui, s, d, ok, name) {
    ui.pick(d.length, s.at, ok, name, function (k) {
      s.at = k;
    });
    ui.task('Your task', d[s.at].q);
  }

  /** An event and "not" on one bar: tasks [{ q, cells, want, as: 'dec' | 'pct' | 'frac', name, ok }]. */
  function barStep(base, d) {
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
            return s.n[k] === d[k].want;
          };
          var show = function (k) {
            if (t.as === 'frac') return '[[' + k + '/' + t.cells + ']]';
            return t.as === 'pct' ? num((k * 100) / t.cells) + '%' : num(tidy(k / t.cells));
          };
          head(ui, s, d, ok, 'Event');
          ui.eq(show(n) + ' + ' + show(t.cells - n) + ' = ' + (t.as === 'pct' ? '100%' : '1'));
          var w = 320 / t.cells;
          var m = '';
          for (var i = 0; i < t.cells; i += 1)
            m +=
              '<rect x="' +
              tidy(20 + i * w) +
              '" y="26" width="' +
              tidy(w) +
              '" height="40" fill="' +
              (i < n ? '#7fb0dc' : '#f0dfba') +
              '" stroke="' +
              C.ink +
              '"/>';
          m +=
            word(20, 18, t.name, C.blue, 14, 'start') +
            word(340, 18, 'not ' + t.name, C.deep, 14, 'end');
          ui.scene(76, m, 'A bar for ' + t.name + ' and not ' + t.name);
          ui.line('One of the two must happen, so together they fill the bar.');
          var go = function (k) {
            return function () {
              s.n[s.at] += k;
            };
          };
          ui.mover(
            [
              ['−', 'Less', go(-1), n === 0],
              ['+', 'More', go(1), n === t.cells],
            ],
            'P(' + t.name + ')',
          );
          ui.metrics([
            ['P(' + t.name + ')', show(n), 'it happens', 'blue'],
            ['P(not ' + t.name + ')', show(t.cells - n), 'it does not', ok(s.at) ? 'ok' : 'gold'],
          ]);
          if (ok(s.at)) return Lab.finish(ui, s, d.length, ok, t.ok, 'event');
          return undefined;
        },
      },
      base,
    );
  }

  /** Tap every outcome that fits. all: how many there are; hit: the ones that fit, by name. */
  function tapper(d, name, draw) {
    return {
      start: function () {
        return {
          at: 0,
          got: d.map(function () {
            return [];
          }),
          no: false,
        };
      },
      draw: function (ui, s) {
        var t = d[s.at];
        var got = s.got[s.at];
        var ok = function (k) {
          return s.got[k].length === d[k].hit.length;
        };
        head(ui, s, d, ok, name);
        ui.eq(got.length + ' of ' + t.all + ' outcomes');
        draw(ui, t, got, function (id) {
          return function () {
            s.no = t.hit.indexOf(id) < 0;
            if (!s.no && got.indexOf(id) < 0) got.push(id);
          };
        });
        var no = s.no;
        s.no = false;
        if (ok(s.at)) return Lab.finish(ui, s, d.length, ok, t.ok, 'task');
        if (no) ui.say(t.no, 'bad');
        return undefined;
      },
    };
  }
  /** A grid of outcomes: tasks [{ q, side, top, cells, all, hit: ['row.column'], no, ok }]. */
  function gridStep(base, d) {
    return Object.assign(
      tapper(d, 'Grid', function (ui, t, got, tap) {
        var tiles = [{ t: '', cls: 'bare' }].concat(
          t.top.map(function (x) {
            return { t: String(x), cls: 'bare' };
          }),
        );
        t.side.forEach(function (y, r) {
          tiles.push({ t: String(y), cls: 'bare' });
          t.cells[r].forEach(function (v, c) {
            var id = r + '.' + c;
            tiles.push({
              t: String(v),
              cls: got.indexOf(id) >= 0 ? 'good' : '',
              label: y + ' and ' + t.top[c] + ': ' + v,
              tap: tap(id),
            });
          });
        });
        ui.board(tiles, t.top.length + 1, 'act');
      }),
      base,
    );
  }

  /** Every path of a tree: levels [['H','T'], ...]; once: a card is not used twice. */
  function paths(levels, once) {
    return levels.reduce(
      function (list, level) {
        var next = [];
        list.forEach(function (p) {
          level.forEach(function (x) {
            if (!once || p.indexOf(x) < 0) next.push(p.concat([x]));
          });
        });
        return next;
      },
      [[]],
    );
  }
  function tree(levels, once, on) {
    var all = paths(levels, once);
    var gap = all.length > 6 ? 30 : 36;
    var X = function (k) {
      return 24 + (k * 250) / levels.length;
    };
    var m = '';
    var texts = '';
    // The place of a start of a path: the middle of all the ends behind it.
    var place = function (p) {
      var ys = [];
      all.forEach(function (q, i) {
        if (q.slice(0, p.length).join() === p.join()) ys.push(18 + i * gap);
      });
      return (ys[0] + ys[ys.length - 1]) / 2;
    };
    for (var k = 1; k <= levels.length; k += 1)
      paths(levels.slice(0, k), once).forEach(function (p) {
        var used = all.some(function (q) {
          return on.indexOf(q.join('')) >= 0 && q.slice(0, p.length).join() === p.join();
        });
        var y = place(p);
        var y0 = place(p.slice(0, -1));
        m += line(X(k - 1) + (k > 1 ? 12 : 0), y0, X(k) - 12, y, used ? C.green : '#9aa7ba');
        texts += word(X(k), y + 5, p[p.length - 1], used ? C.green : C.ink, 15);
      });
    all.forEach(function (p, i) {
      var id = p.join('');
      texts += word(312, 23 + i * gap, id, on.indexOf(id) >= 0 ? C.green : C.mute, 15);
    });
    return { m: m + texts, h: all.length * gap + 6 };
  }
  /** A tree of outcomes: tasks [{ q, levels, once, all, hit: ['HT'], no, ok }]. */
  function treeStep(base, d) {
    return Object.assign(
      tapper(d, 'Tree', function (ui, t, got, tap) {
        var p = tree(t.levels, t.once, got);
        ui.scene(p.h, p.m, 'A tree diagram');
        ui.board(
          paths(t.levels, t.once).map(function (q) {
            var id = q.join('');
            return { t: id, cls: got.indexOf(id) >= 0 ? 'good' : '', tap: tap(id) };
          }),
          t.all > 6 ? 4 : t.all > 4 ? 3 : 4,
          'act',
        );
      }),
      base,
    );
  }

  /** The same throws every time, from a seed, so that what a lab says about them is true. */
  function throws(seed, p, count) {
    var x = seed;
    var hits = 0;
    for (var i = 0; i < count; i += 1) {
      x = (x * 48271) % 2147483647;
      if (x / 2147483647 < p) hits += 1;
    }
    return hits;
  }
  /** Trials that settle: tasks [{ q, seed, real, fair, name, ok }]; done at 1000. */
  function trialStep(base, d) {
    var TOP = 1000;
    return Object.assign(
      {
        start: function () {
          return {
            at: 0,
            runs: d.map(function () {
              return [];
            }),
          };
        },
        draw: function (ui, s) {
          var t = d[s.at];
          var runs = s.runs[s.at];
          var n = runs.length ? runs[runs.length - 1] : 0;
          var hits = throws(t.seed, t.real, n);
          var ok = function (k) {
            var r = s.runs[k];
            return r[r.length - 1] === TOP;
          };
          head(ui, s, d, ok, 'Trial');
          ui.eq(n ? hits + ' ÷ ' + n + ' = ' + num(tidy(hits / n)) : 'No ' + t.word + ' yet');
          var Y = function (v) {
            return tidy(130 - v * 200);
          };
          var X = function (v) {
            return tidy(44 + (v * 296) / TOP);
          };
          var m = line(44, 10, 44, 130, C.ink) + line(44, 130, 340, 130, C.ink);
          [0, 0.2, 0.4, 0.6].forEach(function (v) {
            m += word(38, Y(v) + 5, num(v), C.mute, 12, 'end');
          });
          m +=
            line(44, Y(t.fair), 340, Y(t.fair), C.red) +
            word(340, Y(t.fair) - 6, 'theoretical ' + num(t.fair), C.red, 12, 'end') +
            word(340, 148, '1000 ' + t.word, C.mute, 12, 'end');
          runs.forEach(function (r, i) {
            var v = Math.min(throws(t.seed, t.real, r) / r, 0.6);
            if (i) {
              var b = runs[i - 1];
              var u = Math.min(throws(t.seed, t.real, b) / b, 0.6);
              m += line(X(b), Y(u), X(r), Y(v), C.blue);
            }
            m += '<circle cx="' + X(r) + '" cy="' + Y(v) + '" r="4" fill="' + C.blue + '"/>';
          });
          ui.scene(154, m, 'The experimental probability after each number of throws');
          var go = function (k) {
            return function () {
              runs.push(k);
            };
          };
          ui.mover(
            [
              ['+10', '10 ' + t.word + ' more', go(n + 10), n >= 50],
              ['+100', '100 ' + t.word + ' more', go(n - (n % 100) + 100), n >= TOP],
            ],
            num(n) + ' ' + t.word,
          );
          ui.metrics([
            [t.name, String(hits), 'of ' + num(n), 'blue'],
            ['Theoretical', num(t.fair), 'from equal parts', 'gold'],
          ]);
          if (ok(s.at)) return Lab.finish(ui, s, d.length, ok, t.ok, 'trial');
          return undefined;
        },
      },
      base,
    );
  }
  return {
    pictures: {
      table: Lab.table,
      tree: function (ui, a) {
        var p = tree(a[0], a[1], []);
        ui.scene(p.h, p.m, 'A tree diagram');
      },
    },
    barStep: barStep,
    gridStep: gridStep,
    treeStep: treeStep,
    trialStep: trialStep,
    throws: throws,
  };
})();
