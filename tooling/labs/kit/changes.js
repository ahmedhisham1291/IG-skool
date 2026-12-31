/* The changes part of the plain lab kit (docs/adr/0156): one percentage change after the other, the same change every
   year, and the bounds of a rounded number. Marker "lab-kit: with changes". */
var Changes = (function () {
  'use strict';
  var C = Lab.C;
  var word = Lab.word;
  var num = Lab.num;
  var FILL = { blue: '#cfe2f3', gold: '#f0dfba', green: '#cfe8d8' };

  function f1(n) {
    return Math.round(n * 10) / 10;
  }
  function tidy(n) {
    return Number(n.toPrecision(12));
  }
  function money(n) {
    return num(Math.round(n * 100) / 100);
  }
  function rect(x, y, w, h, fill) {
    return (
      '<rect x="' +
      f1(x) +
      '" y="' +
      f1(y) +
      '" width="' +
      f1(w) +
      '" height="' +
      f1(h) +
      '" rx="3" fill="' +
      fill +
      '" stroke="' +
      C.ink +
      '" stroke-width="1.3"/>'
    );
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
  function times(by) {
    return tidy(1 + by / 100);
  }

  /** Changes one after the other: tasks [{ q, from, by: [20, -15], unit, ok }]; a child taps the multiplier of each. */
  function changeStep(base, d) {
    return Object.assign(
      {
        start: start(d, function () {
          return 0;
        }),
        draw: function (ui, s) {
          var t = d[s.at];
          var n = s.v[s.at];
          var ok = function (k) {
            return s.v[k] === d[k].by.length;
          };
          head(ui, s, d, ok, 'Change');
          var list = [t.from];
          t.by.forEach(function (b) {
            list.push(tidy(list[list.length - 1] * times(b)));
          });
          var line = num(t.from);
          for (var i = 0; i < n; i += 1) line += ' × ' + times(t.by[i]);
          ui.eq(line + (n ? ' = ' + money(list[n]) : ''));
          var u = 200 / Math.max.apply(null, list);
          var m = '';
          list.forEach(function (v, k) {
            var y = 6 + k * 38;
            var known = k <= n;
            m += word(
              62,
              y + 20,
              k ? (t.by[k - 1] > 0 ? '+' : '−') + Math.abs(t.by[k - 1]) + '%' : 'start',
              C.mute,
              14,
              'end',
            );
            if (known)
              m +=
                rect(74, y, v * u, 28, k ? (t.by[k - 1] > 0 ? FILL.green : FILL.gold) : FILL.blue) +
                word(82 + v * u, y + 20, money(v), C.ink, 15, 'start');
            else m += word(82, y + 20, '?', C.blue, 16, 'start');
          });
          m +=
            '<path d="M' +
            f1(74 + t.from * u) +
            ' 2V' +
            list.length * 38 +
            '" stroke="' +
            C.deep +
            '" stroke-width="1.4" stroke-dasharray="4 4"/>';
          ui.scene(
            list.length * 38 + 4,
            m,
            'Bars: ' +
              list
                .slice(0, n + 1)
                .map(money)
                .join(', then '),
          );
          if (ok(s.at)) return Lab.finish(ui, s, d.length, ok, t.ok, 'change');
          var by = t.by[n];
          var up = by > 0;
          var p = Math.abs(by);
          ui.line((up ? 'Up' : 'Down') + ' by ' + p + '%. Multiply by …');
          var tiles = [
            [
              tidy(p / 100),
              up
                ? 'That is only the ' + p + '%. You keep the 100% too.'
                : 'That is what is taken away. What is left?',
            ],
            [times(by), ''],
            [times(-by), up ? 'Then it goes down.' : 'Then it goes up.'],
          ].sort(function (a, b) {
            return a[0] - b[0];
          });
          ui.board(
            tiles.map(function (x, k) {
              return {
                t: String(x[0]),
                cls: 'word' + (s.bad === k ? ' bad' : ''),
                tap: function () {
                  s.bad = x[1] ? k : null;
                  if (!x[1]) s.v[s.at] += 1;
                },
              };
            }),
            3,
            'act',
          );
          if (s.bad !== null) ui.say(tiles[s.bad][1], 'bad');
          return undefined;
        },
      },
      base,
    );
  }

  /** The same change every year: tasks [{ q, from, by, goal, max, ok }]: how many years until it passes the goal? */
  function yearStep(base, d) {
    function worth(t, n) {
      return t.from * Math.pow(times(t.by), n);
    }
    function past(t, n) {
      return t.by > 0 ? worth(t, n) > t.goal : worth(t, n) < t.goal;
    }
    return Object.assign(
      {
        start: start(d, function () {
          return 0;
        }),
        draw: function (ui, s) {
          var t = d[s.at];
          var n = s.v[s.at];
          var ok = function (k) {
            return past(d[k], s.v[k]);
          };
          head(ui, s, d, ok, 'Value');
          ui.eq(num(t.from) + ' × ' + times(t.by) + '^{' + n + '} = ' + money(worth(t, n)));
          var top = Math.max(worth(t, 0), worth(t, t.max), t.goal);
          var w = 320 / (t.max + 1);
          var Y = function (v) {
            return 122 - (v / top) * 100;
          };
          var m = '';
          for (var i = 0; i <= t.max; i += 1) {
            if (i <= n)
              m += rect(
                20 + i * w + 4,
                Y(worth(t, i)),
                w - 8,
                122 - Y(worth(t, i)),
                past(t, i) ? FILL.green : FILL.blue,
              );
            m += word(20 + (i + 0.5) * w, 138, i, i <= n ? C.ink : '#8492a6', 13);
          }
          m +=
            '<path d="M14 122H346" stroke="' +
            C.ink +
            '" stroke-width="1.5"/><path d="M14 ' +
            f1(Y(t.goal)) +
            'H346" stroke="' +
            C.red +
            '" stroke-width="1.5" stroke-dasharray="5 4"/>';
          m += word(346, f1(Y(t.goal)) - 6, num(t.goal), C.red, 13, 'end');
          ui.scene(144, m, 'Bars of year 0 to year ' + n + ' and a line at ' + num(t.goal));
          if (ok(s.at)) return Lab.finish(ui, s, d.length, ok, t.ok, 'value');
          ui.act('One year more', 'wide', function () {
            s.v[s.at] += 1;
          });
          return undefined;
        },
      },
      base,
    );
  }

  /**
   * The bounds of a rounded number: tasks [{ q, n, to: 10, by: size of a move, whole, letter, ok }]. First the lower
   * bound, then the upper one: the last whole number when `whole`, or the first number that rounds up.
   */
  function boundStep(base, d) {
    function low(t) {
      return tidy(t.n - t.to / 2);
    }
    function high(t) {
      return t.whole ? tidy(t.n + t.to / 2 - 1) : tidy(t.n + t.to / 2);
    }
    return Object.assign(
      {
        start: start(d, function (t) {
          return { done: 0, x: t.n };
        }),
        draw: function (ui, s) {
          var t = d[s.at];
          var v = s.v[s.at];
          var ok = function (k) {
            return s.v[k].done === 2;
          };
          head(ui, s, d, ok, 'Number');
          var near = tidy(Math.floor(tidy(v.x / t.to + 0.5)) * t.to);
          var name = '*' + t.letter + '*';
          ui.eq(
            ok(s.at)
              ? num(low(t)) + ' ≤ ' + name + (t.whole ? ' ≤ ' : ' < ') + num(high(t))
              : num(v.x) + ' → ' + num(near),
          );
          var X = function (x) {
            return f1(180 + ((x - t.n) / t.to) * 140);
          };
          var m = '<path d="M14 58H346" stroke="' + C.ink + '" stroke-width="1.5"/>';
          [-1, -0.5, 0, 0.5, 1].forEach(function (k) {
            var x = tidy(t.n + k * t.to);
            var big = k !== -0.5 && k !== 0.5;
            m +=
              '<path d="M' +
              X(x) +
              ' ' +
              (big ? 48 : 53) +
              'v' +
              (big ? 20 : 10) +
              '" stroke="' +
              C.ink +
              '" stroke-width="1.4"/>' +
              word(X(x), 86, num(x), big ? C.ink : C.mute, big ? 15 : 13);
          });
          var ring = function (x, y, full) {
            return (
              '<circle cx="' +
              X(x) +
              '" cy="' +
              y +
              '" r="6.5" fill="' +
              (full ? C.blue : '#fff') +
              '" stroke="' +
              C.blue +
              '" stroke-width="2.4"/>'
            );
          };
          if (v.done) {
            var to = v.done === 2 ? high(t) : v.x;
            m +=
              '<path d="M' +
              X(low(t)) +
              ' 30H' +
              X(to) +
              '" stroke="' +
              C.blue +
              '" stroke-width="3"/>' +
              ring(low(t), 30, true);
            if (v.done === 2) m += ring(to, 30, t.whole);
          }
          if (v.done < 2)
            m +=
              '<path d="M' +
              X(v.x) +
              ' 44l-7 -11h14z" fill="' +
              (near === t.n ? C.green : C.red) +
              '"/>';
          ui.scene(94, m, 'Number line with ' + num(v.x) + ' marked');
          if (ok(s.at)) return Lab.finish(ui, s, d.length, ok, t.ok, 'number');
          var go = function (k) {
            return function () {
              v.x = tidy(v.x + k * t.by);
              s.bad = null;
            };
          };
          ui.mover(
            [
              ['←', 'Smaller', go(-1), v.x <= tidy(t.n - t.to)],
              ['→', 'Greater', go(1), v.x >= tidy(t.n + t.to)],
            ],
            num(v.x),
          );
          var want = v.done ? high(t) : low(t);
          ui.act(
            v.done ? 'This is the upper bound' : 'This is the lower bound',
            'wide',
            function () {
              if (v.x === want) {
                v.done += 1;
                v.x = t.n;
                s.bad = null;
              } else s.bad = v.x;
            },
          );
          if (s.bad === null)
            ui.say(
              v.done
                ? t.whole
                  ? 'Now go up to the last whole number that rounds to ' + num(t.n) + '.'
                  : 'Now go up to the first number that does not round to ' + num(t.n) + '.'
                : 'Go down to the smallest number that rounds to ' + num(t.n) + '.',
              '',
            );
          else if (near !== t.n && !(v.done && v.x < t.n))
            ui.say('Too far: ' + num(v.x) + ' rounds to ' + num(near) + '.', 'bad');
          else
            ui.say(
              num(v.x) +
                ' rounds to ' +
                num(near) +
                '. ' +
                (v.done && !t.whole
                  ? 'Numbers a little greater do too. Go on.'
                  : 'Go on: the next one does too.'),
              'bad',
            );
          return undefined;
        },
      },
      base,
    );
  }
  return {
    pictures: { table: Lab.table },
    changeStep: changeStep,
    yearStep: yearStep,
    boundStep: boundStep,
  };
})();
