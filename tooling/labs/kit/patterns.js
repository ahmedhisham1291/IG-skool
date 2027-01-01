/* The patterns part of the plain lab kit (docs/adr/0156): a sequence term by term, patterns of matches and dots that
   grow, a number that may be a term, a function that fits a table. Marker "lab-kit: with algebra sequences patterns":
   the steps and pictures of those two parts stay. */
var Patterns = (function () {
  'use strict';
  var C = Lab.C;
  var word = Lab.word;
  var num = Lab.num;
  var FILL = { blue: '#cfe2f3', gold: '#f0dfba', green: '#c9eadd' };

  function f1(n) {
    return Math.round(n * 10) / 10;
  }
  function tidy(n) {
    return Math.round(n * 1e6) / 1e6;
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
          t: typeof t[0] === 'number' ? num(t[0]) : t[0],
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
  /** an + b as a child writes it: 4n + 3, n − 2, 20 − 3n, 0.5x. */
  function rule(a, b, letter) {
    var l = '*' + letter + '*';
    if (a < 0) return num(b) + ' − ' + (a === -1 ? '' : num(-a)) + l;
    return (a === 1 ? '' : num(a)) + l + (b ? (b > 0 ? ' + ' : ' − ') + num(Math.abs(b)) : '');
  }

  /**
   * The next terms one by one: tasks [{ q, list: all terms, show: how many at the start, tries: for each other term the
   * wrong tiles [[number, reason]], ok }].
   */
  function nextStep(base, d) {
    return Object.assign(
      {
        start: start(d, function (t) {
          return t.show;
        }),
        draw: function (ui, s) {
          var t = d[s.at];
          var n = s.v[s.at];
          var ok = function (k) {
            return s.v[k] === d[k].list.length;
          };
          head(ui, s, d, ok, 'Sequence');
          var w = 320 / t.list.length;
          var m = '';
          t.list.forEach(function (x, i) {
            var on = i < n;
            m +=
              '<rect x="' +
              f1(20 + i * w + 3) +
              '" y="8" width="' +
              f1(w - 6) +
              '" height="40" rx="5" fill="' +
              (on ? FILL.blue : '#fff') +
              '" stroke="' +
              (on ? C.ink : '#b6c0ce') +
              '" stroke-width="1.4"' +
              (on ? '' : ' stroke-dasharray="4 4"') +
              '/>' +
              word(f1(20 + (i + 0.5) * w), 35, on ? num(x) : '?', on ? C.ink : C.mute, 19) +
              word(f1(20 + (i + 0.5) * w), 66, 'term ' + (i + 1), C.mute, 12);
          });
          ui.scene(74, m, 'Terms: ' + t.list.slice(0, n).map(num).join(', '));
          if (ok(s.at)) return Lab.finish(ui, s, d.length, ok, t.ok, 'sequence');
          ui.line('Which number is term ' + (n + 1) + '?');
          var tiles = t.tries[n - t.show].concat([[t.list[n], '']]).sort(function (a, b) {
            return a[0] - b[0];
          });
          choose(ui, s, tiles, 3, function () {
            s.v[s.at] += 1;
          });
          return undefined;
        },
      },
      base,
    );
  }

  /* ---- Patterns that grow ---- */
  /** How many pieces pattern n has. */
  var COUNT = {
    squares: function (n) {
      return 3 * n + 1;
    },
    triangles: function (n) {
      return 2 * n + 1;
    },
    hexagons: function (n) {
      return 5 * n + 1;
    },
    stairs: function (n) {
      return (n * (n + 1)) / 2;
    },
    frames: function (n) {
      return 4 * n + 4;
    },
    block: function (n) {
      return n * n;
    },
    corner: function (n) {
      return 2 * n + 1;
    },
  };
  var PIECE = {
    squares: 'matches',
    triangles: 'matches',
    hexagons: 'matches',
    stairs: 'dots',
    frames: 'tiles',
    block: 'dots',
    corner: 'dots',
  };
  function match(a, b) {
    var dx = (b[0] - a[0]) * 0.08;
    var dy = (b[1] - a[1]) * 0.08;
    return (
      '<path d="M' +
      f1(a[0] + dx) +
      ' ' +
      f1(a[1] + dy) +
      'L' +
      f1(b[0] - dx) +
      ' ' +
      f1(b[1] - dy) +
      '" stroke="' +
      C.deep +
      '" stroke-width="3" stroke-linecap="round"/><circle cx="' +
      f1(b[0] - dx) +
      '" cy="' +
      f1(b[1] - dy) +
      '" r="2.6" fill="' +
      C.red +
      '"/>'
    );
  }
  /** One pattern with its left lower corner at (x, y), pieces of size u: [markup, width, height]. */
  function one(kind, n, x, y, u) {
    var m = '';
    var i;
    var j;
    if (kind === 'squares') {
      for (i = 0; i < n; i += 1) {
        m +=
          match([x + i * u, y], [x + (i + 1) * u, y]) +
          match([x + i * u, y - u], [x + (i + 1) * u, y - u]) +
          match([x + (i + 1) * u, y], [x + (i + 1) * u, y - u]);
      }
      return [m + match([x, y], [x, y - u]), n * u, u];
    }
    if (kind === 'triangles') {
      var h = u * 0.866;
      var p = function (k) {
        return [x + (k * u) / 2, k % 2 ? y - h : y];
      };
      for (i = 0; i < n; i += 1) m += match(p(i), p(i + 2)) + match(p(i + 1), p(i + 2));
      return [m + match(p(0), p(1)), ((n + 1) * u) / 2, h];
    }
    if (kind === 'hexagons') {
      var w = u * 1.732;
      for (i = 0; i < n; i += 1) {
        var a = x + i * w;
        m +=
          match([a, y - u * 0.5], [a + w / 2, y]) +
          match([a + w / 2, y], [a + w, y - u * 0.5]) +
          match([a + w, y - u * 0.5], [a + w, y - u * 1.5]) +
          match([a + w, y - u * 1.5], [a + w / 2, y - u * 2]) +
          match([a + w / 2, y - u * 2], [a, y - u * 1.5]);
      }
      return [m + match([x, y - u * 1.5], [x, y - u * 0.5]), n * w, 2 * u];
    }
    if (kind === 'frames') {
      for (i = 0; i < n + 2; i += 1)
        for (j = 0; j < n + 2; j += 1)
          if (i === 0 || j === 0 || i === n + 1 || j === n + 1)
            m +=
              '<rect x="' +
              f1(x + i * u) +
              '" y="' +
              f1(y - (j + 1) * u) +
              '" width="' +
              f1(u) +
              '" height="' +
              f1(u) +
              '" fill="' +
              FILL.blue +
              '" stroke="' +
              C.ink +
              '" stroke-width="1.2"/>';
      return [m, (n + 2) * u, (n + 2) * u];
    }
    var side = kind === 'corner' ? n + 1 : n;
    for (i = 0; i < side; i += 1)
      for (j = 0; j < side; j += 1)
        if (
          kind === 'block' ||
          (kind === 'stairs' && j <= side - 1 - i) ||
          (kind === 'corner' && (i === 0 || j === 0))
        )
          m +=
            '<circle cx="' +
            f1(x + (i + 0.5) * u) +
            '" cy="' +
            f1(y - (j + 0.5) * u) +
            '" r="' +
            f1(u * 0.34) +
            '" fill="' +
            C.blue +
            '"/>';
    return [m, side * u, side * u];
  }
  /** Patterns 1 to `upTo` side by side, or only number `only`. */
  function row(o) {
    var list = [];
    for (var n = o.only || 1; n <= (o.only || o.upTo); n += 1) list.push(n);
    var size = list.map(function (k) {
      return one(o.kind, k, 0, 0, 1);
    });
    var wide = size.reduce(function (t, p) {
      return t + Math.max(p[1], 0);
    }, 0);
    var tall = Math.max.apply(
      null,
      size.map(function (p) {
        return p[2];
      }),
    );
    var u = Math.min((320 - (list.length - 1) * 34) / wide, 78 / tall, 30);
    var x = 180 - (wide * u + (list.length - 1) * 34) / 2;
    var y = 12 + tall * u;
    var m = '';
    list.forEach(function (k, i) {
      var p = one(o.kind, k, x, y, u);
      m += p[0] + word(f1(x + p[1] / 2), f1(y + 22), 'Pattern ' + k, C.mute, 12);
      x += p[1] + 34;
      return i;
    });
    return [f1(y + 32), m];
  }
  /**
   * A pattern that grows: tasks [{ q, kind, upTo: the last pattern a child builds, say: the question at the end, tiles,
   * ok }].
   */
  function buildStep(base, d) {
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
          head(ui, s, d, ok, 'Pattern');
          var p = row({ kind: t.kind, only: v.n });
          ui.scene(
            p[0],
            p[1],
            'Pattern ' + v.n + ' with ' + COUNT[t.kind](v.n) + ' ' + PIECE[t.kind],
          );
          var list = [];
          for (var n = 1; n <= v.n; n += 1) list.push(COUNT[t.kind](n));
          ui.eq(list.join(', '));
          if (v.done) return Lab.finish(ui, s, d.length, ok, t.ok, 'pattern');
          if (v.n < t.upTo) {
            ui.line('These are the numbers of ' + PIECE[t.kind] + '.');
            ui.act('Next pattern', 'wide', function () {
              v.n += 1;
            });
            return undefined;
          }
          ui.line(t.say);
          choose(ui, s, t.tiles, 2, function () {
            v.done = true;
          });
          return undefined;
        },
      },
      base,
    );
  }

  /**
   * Is it a term? tasks [{ q, a, b, want: the number, from, yes: the answer, ok }]. A child changes n until the terms on
   * both sides of the number are found, or the number itself.
   */
  function seekStep(base, d) {
    return Object.assign(
      {
        start: start(d, function (t) {
          return { n: t.from, done: false };
        }),
        draw: function (ui, s) {
          var t = d[s.at];
          var v = s.v[s.at];
          var ok = function (k) {
            return s.v[k].done;
          };
          head(ui, s, d, ok, 'Number');
          var f = function (n) {
            return tidy(t.a * n + t.b);
          };
          var X = function (x) {
            return 180 + ((x - t.want) / Math.abs(t.a)) * 74;
          };
          var m = '<path d="M14 52H346" stroke="' + C.ink + '" stroke-width="1.6"/>';
          for (var k = v.n - 3; k <= v.n + 3; k += 1)
            if (k > 0 && Math.abs(X(f(k)) - 180) < 160)
              m +=
                '<circle cx="' +
                f1(X(f(k))) +
                '" cy="52" r="' +
                (k === v.n ? 6.5 : 4) +
                '" fill="' +
                (k === v.n ? C.blue : '#8d9bb0') +
                '"/>' +
                word(f1(X(f(k))), 76, num(f(k)), k === v.n ? C.ink : C.mute, k === v.n ? 16 : 13);
          m +=
            '<path d="M180 30V46" stroke="' +
            C.red +
            '" stroke-width="2.4"/>' +
            word(180, 24, num(t.want), C.red, 16);
          var far = X(f(v.n)) - 180;
          if (Math.abs(far) >= 160)
            m += word(
              far < 0 ? 20 : 340,
              76,
              far < 0 ? '← ' + num(f(v.n)) : num(f(v.n)) + ' →',
              C.blue,
              16,
              far < 0 ? 'start' : 'end',
            );
          ui.scene(86, m, 'A line with the terms near ' + t.want);
          ui.eq(rule(t.a, t.b, 'n') + ': term ' + v.n + ' = ' + num(f(v.n)));
          if (v.done) return Lab.finish(ui, s, d.length, ok, t.ok, 'number');
          var gap = f(v.n) - t.want;
          ui.mover(
            [
              [
                '−10',
                'Ten terms back',
                function () {
                  v.n -= 10;
                  s.bad = null;
                },
                v.n <= 10,
              ],
              [
                '−1',
                'One term back',
                function () {
                  v.n -= 1;
                  s.bad = null;
                },
                v.n <= 1,
              ],
              [
                '+1',
                'One term on',
                function () {
                  v.n += 1;
                  s.bad = null;
                },
              ],
              [
                '+10',
                'Ten terms on',
                function () {
                  v.n += 10;
                  s.bad = null;
                },
              ],
            ],
            '',
          );
          var near = Math.abs(gap) < Math.abs(t.a);
          choose(
            ui,
            s,
            [
              [
                'It is term ' + v.n,
                gap === 0
                  ? ''
                  : 'Term ' + v.n + ' is ' + num(f(v.n)) + ', not ' + num(t.want) + '.',
              ],
              [
                'It is not a term',
                t.yes
                  ? 'Look further: it is there.'
                  : near
                    ? ''
                    : 'Come closer first: find the terms next to ' + num(t.want) + '.',
              ],
            ],
            2,
            function () {
              v.done = true;
            },
          );
          return undefined;
        },
      },
      base,
    );
  }

  /**
   * Fit a function to a table: tasks [{ q, pairs: [[x, y]], a: { from, to, by, start }, b: the same, ok }]. All outputs
   * must be right.
   */
  function matchStep(base, d) {
    var hits = function (t, v, p) {
      return tidy(v.a * p[0] + v.b) === p[1];
    };
    return Object.assign(
      {
        start: start(d, function (t) {
          return { a: t.a.start, b: t.b.start };
        }),
        draw: function (ui, s) {
          var t = d[s.at];
          var v = s.v[s.at];
          var ok = function (k) {
            return d[k].pairs.every(function (p) {
              return hits(d[k], s.v[k], p);
            });
          };
          head(ui, s, d, ok, 'Table');
          ui.eq('*y* = ' + rule(v.a, v.b, 'x'));
          var m =
            word(56, 18, 'Input', C.mute, 13) +
            word(176, 18, 'Your output', C.mute, 13) +
            word(300, 18, 'You want', C.mute, 13);
          t.pairs.forEach(function (p, i) {
            var y = 46 + i * 30;
            var good = hits(t, v, p);
            m +=
              '<rect x="120" y="' +
              (y - 20) +
              '" width="112" height="27" rx="6" fill="' +
              (good ? FILL.green : FILL.gold) +
              '"/>' +
              word(56, y, num(p[0]), C.ink, 18) +
              word(176, y, num(tidy(v.a * p[0] + v.b)), C.ink, 18) +
              word(300, y, num(p[1]), C.ink, 18);
          });
          ui.scene(36 + t.pairs.length * 30, m, 'A table of inputs and outputs');
          if (ok(s.at)) return Lab.finish(ui, s, d.length, ok, t.ok, 'table');
          ['a', 'b'].forEach(function (k) {
            var name = k === 'a' ? 'Multiply by ' : v.b < 0 ? 'Subtract ' : 'Add ';
            var go = function (x) {
              return function () {
                v[k] = tidy(v[k] + x);
              };
            };
            ui.mover(
              [
                [
                  '−',
                  k === 'a' ? 'Multiplier smaller' : 'Number to add smaller',
                  go(-t[k].by),
                  v[k] <= t[k].from,
                ],
                [
                  '+',
                  k === 'a' ? 'Multiplier greater' : 'Number to add greater',
                  go(t[k].by),
                  v[k] >= t[k].to,
                ],
              ],
              name + num(k === 'b' ? Math.abs(v.b) : v.a),
            );
          });
          return undefined;
        },
      },
      base,
    );
  }
  return {
    pictures: Object.assign(
      {},
      typeof Sequences === 'undefined' ? { table: Lab.table } : Sequences.pictures,
      {
        /** Patterns side by side: { kind, upTo }. */
        grow: function (ui, a) {
          var p = row(a[0]);
          ui.scene(p[0], p[1], 'Patterns 1 to ' + a[0].upTo);
        },
      },
    ),
    nextStep: nextStep,
    buildStep: buildStep,
    seekStep: seekStep,
    matchStep: matchStep,
  };
})();
