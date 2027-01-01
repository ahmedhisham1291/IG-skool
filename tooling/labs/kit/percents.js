/* The percents part of the plain lab kit (docs/adr/0156): a percentage made of easy pieces, an amount that goes up or
   down, a change that is compared with the start. Marker "lab-kit: with percents". */
var Percents = (function () {
  'use strict';
  var C = Lab.C;
  var word = Lab.word;
  var num = Lab.num;
  var FILL = { blue: '#cfe2f3', gold: '#f0dfba', green: '#c9eadd', red: '#f3cccc' };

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
  function rect(x, y, w, h, fill, line) {
    return (
      '<rect x="' +
      f1(x) +
      '" y="' +
      y +
      '" width="' +
      f1(w) +
      '" height="' +
      h +
      '" fill="' +
      fill +
      '" stroke="' +
      (line || C.ink) +
      '" stroke-width="1.3"/>'
    );
  }

  /** A percentage from easy pieces: tasks [{ q, of, want: percent, unit, ok }]. */
  function pieceStep(base, d) {
    var total = function (list) {
      return list.reduce(function (a, b) {
        return a + b;
      }, 0);
    };
    return Object.assign(
      {
        start: start(d, function () {
          return [];
        }),
        draw: function (ui, s) {
          var t = d[s.at];
          var v = s.v[s.at];
          var ok = function (k) {
            return total(s.v[k]) === d[k].want;
          };
          head(ui, s, d, ok, 'Percentage');
          var part = function (p) {
            return num(tidy((t.of * p) / 100));
          };
          var m = rect(20, 24, 320, 34, '#fff');
          var x = 20;
          v.forEach(function (p, i) {
            m +=
              rect(x, 24, p * 3.2, 34, i % 2 ? FILL.gold : FILL.blue) +
              (p >= 10 ? word(f1(x + p * 1.6), 46, p + '%', C.ink, 14) : '');
            x += p * 3.2;
          });
          m +=
            '<path d="M' +
            f1(20 + t.want * 3.2) +
            ' 16V66" stroke="' +
            C.red +
            '" stroke-width="2.4"/>' +
            word(f1(20 + t.want * 3.2), 12, t.want + '%', C.red, 14) +
            word(340, 76, '100% = ' + num(t.of) + ' ' + t.unit, C.mute, 13, 'end');
          ui.scene(82, m, 'A bar of ' + t.of + ' with ' + total(v) + ' percent filled');
          ui.eq(
            v.length
              ? (v.length > 1 ? v.map(part).join(' + ') + ' = ' : '') +
                  part(total(v)) +
                  ' ' +
                  t.unit
              : '0% so far',
          );
          if (ok(s.at)) return Lab.finish(ui, s, d.length, ok, t.ok, 'percentage');
          choose(
            ui,
            s,
            [50, 25, 10, 5, 1].map(function (p) {
              return [
                '+ ' + p + '%: ' + part(p),
                total(v) + p > t.want
                  ? 'That is too much: you have ' + total(v) + '% already.'
                  : '',
              ];
            }),
            2,
            function (i) {
              v.push([50, 25, 10, 5, 1][i]);
            },
          );
          if (v.length)
            ui.act('Take the last piece back', 'wide', function () {
              v.pop();
              s.bad = null;
            });
          return undefined;
        },
      },
      base,
    );
  }

  /**
   * First the part, then the new amount: tasks [{ q, from, by: 15 or −20, unit, part: wrong tiles, end: wrong tiles, ok }].
   */
  function riseStep(base, d) {
    return Object.assign(
      {
        start: start(d, function () {
          return 0;
        }),
        draw: function (ui, s) {
          var t = d[s.at];
          var n = s.v[s.at];
          var ok = function (k) {
            return s.v[k] === 2;
          };
          head(ui, s, d, ok, 'Change');
          var part = tidy((t.from * Math.abs(t.by)) / 100);
          var end = tidy(t.from + (t.by > 0 ? part : -part));
          var u = 300 / Math.max(t.from, end);
          var w = part * u;
          var m =
            rect(20, 22, t.from * u, 34, FILL.blue) +
            word(
              f1(20 + ((t.by < 0 ? t.from - part : t.from) * u) / 2),
              45,
              num(t.from) + ' ' + t.unit,
              C.ink,
              15,
            );
          if (t.by > 0)
            m += rect(20 + t.from * u, 22, w, 34, n ? FILL.green : '#fff', n ? C.ink : '#8d9bb0');
          else m += rect(20 + (t.from - part) * u, 22, w, 34, n ? FILL.red : '#fff', C.ink);
          var mid = t.by > 0 ? 20 + t.from * u + w / 2 : 20 + (t.from - part / 2) * u;
          m += word(
            f1(Math.min(mid, 322)),
            14,
            (t.by > 0 ? '+' : '−') + Math.abs(t.by) + '%',
            C.deep,
            14,
          );
          if (n) m += word(f1(Math.min(mid, 322)), 74, num(part), C.deep, 15);
          ui.scene(82, m, 'A bar of ' + t.from + ' that changes by ' + t.by + ' percent');
          ui.eq(
            num(t.from) +
              (n
                ? (t.by > 0 ? ' + ' : ' − ') +
                  num(part) +
                  (n > 1 ? ' = ' + num(end) + ' ' + t.unit : ' = ?')
                : ', ' + (t.by > 0 ? 'up by ' : 'down by ') + Math.abs(t.by) + '%'),
          );
          if (ok(s.at)) return Lab.finish(ui, s, d.length, ok, t.ok, 'change');
          ui.line(
            n
              ? 'What is the new amount?'
              : 'How much is ' + Math.abs(t.by) + '% of ' + num(t.from) + '?',
          );
          var tiles = (n ? t.end : t.part).concat([[n ? end : part, '']]).sort(function (a, b) {
            return a[0] - b[0];
          });
          choose(ui, s, tiles, tiles.length > 3 ? 2 : 3, function () {
            s.v[s.at] += 1;
          });
          return undefined;
        },
      },
      base,
    );
  }

  /** Move the new amount until the change is right: tasks [{ q, old, by, want: percent, max, unit, ok }]. */
  function shiftStep(base, d) {
    return Object.assign(
      {
        start: start(d, function (t) {
          return t.old;
        }),
        draw: function (ui, s) {
          var t = d[s.at];
          var v = s.v[s.at];
          var rate = function (k) {
            return tidy(((s.v[k] - d[k].old) / d[k].old) * 100);
          };
          var ok = function (k) {
            return rate(k) === d[k].want;
          };
          head(ui, s, d, ok, 'Change');
          var u = 270 / t.max;
          var gap = tidy(v - t.old);
          var m =
            word(52, 28, 'before', C.mute, 13, 'end') +
            rect(60, 8, t.old * u, 30, FILL.blue) +
            word(f1(68 + t.old * u), 29, num(t.old), C.ink, 15, 'start');
          m +=
            word(52, 70, 'after', C.mute, 13, 'end') +
            rect(60, 50, Math.min(v, t.old) * u, 30, FILL.blue);
          if (gap)
            m += rect(
              60 + Math.min(v, t.old) * u,
              50,
              Math.abs(gap) * u,
              30,
              gap > 0 ? FILL.green : FILL.red,
            );
          m += word(f1(68 + Math.max(v, t.old) * u), 71, num(v), C.ink, 15, 'start');
          ui.scene(88, m, 'Before ' + t.old + ', after ' + v + ' ' + t.unit);
          ui.metrics([
            [
              'The change',
              (gap > 0 ? '+' : gap < 0 ? '−' : '') + num(Math.abs(gap)) + ' ' + t.unit,
              num(v) + ' − ' + num(t.old),
              'blue',
            ],
            [
              'Change ÷ before',
              (gap > 0 ? '+' : gap < 0 ? '−' : '') +
                num(Math.round(Math.abs(rate(s.at)) * 10) / 10) +
                '%',
              num(Math.abs(gap)) + ' ÷ ' + num(t.old),
              ok(s.at) ? 'ok' : 'gold',
            ],
          ]);
          if (ok(s.at)) return Lab.finish(ui, s, d.length, ok, t.ok, 'change');
          var go = function (k) {
            return function () {
              s.v[s.at] = tidy(v + k);
            };
          };
          ui.mover(
            [
              ['−', 'New amount smaller', go(-t.by), v - t.by < 0],
              ['+', 'New amount greater', go(t.by), v + t.by > t.max],
            ],
            'After: ' + num(v) + ' ' + t.unit,
          );
          return undefined;
        },
      },
      base,
    );
  }
  return {
    pictures: { table: Lab.table },
    pieceStep: pieceStep,
    riseStep: riseStep,
    shiftStep: shiftStep,
  };
})();
