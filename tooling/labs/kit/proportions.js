/* The proportions part of the plain lab kit (docs/adr/0156): what the known amount of a ratio belongs to, two amounts
   that grow together, two amounts whose product stays. Marker "lab-kit: with proportions". */
var Proportions = (function () {
  'use strict';
  var C = Lab.C;
  var word = Lab.word;
  var num = Lab.num;
  var FILL = ['#7fb0dc', '#e3bc6e', '#8fcfb8'];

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

  /**
   * A ratio and one amount: tasks [{ q, r, names, unit, value: the amount, count: how many parts it is, by, tiles:
   * [[words, reason]], ok }]. A child says which parts the amount is, then fills the blocks until it fits.
   */
  function blockStep(base, d) {
    return Object.assign(
      {
        start: start(d, function () {
          return { told: false, n: 0 };
        }),
        draw: function (ui, s) {
          var t = d[s.at];
          var v = s.v[s.at];
          var ok = function (k) {
            return s.v[k].told && s.v[k].n * d[k].count === d[k].value;
          };
          head(ui, s, d, ok, 'Ratio');
          var most = Math.max.apply(null, t.r);
          var w = Math.min(38, 230 / most);
          var m = '';
          t.r.forEach(function (n, i) {
            var y = 8 + i * 42;
            m += word(20, y + 21, t.names[i], C.ink, 14, 'start');
            for (var k = 0; k < n; k += 1)
              m +=
                '<rect x="' +
                f1(110 + k * w) +
                '" y="' +
                y +
                '" width="' +
                f1(w - 3) +
                '" height="32" rx="4" fill="' +
                FILL[i] +
                '" stroke="' +
                C.ink +
                '" stroke-width="1.3"/>' +
                (v.n
                  ? word(f1(110 + k * w + (w - 3) / 2), y + 21, num(v.n), C.ink, w > 30 ? 14 : 12)
                  : '');
          });
          ui.scene(12 + t.r.length * 42, m, 'Blocks in the ratio ' + t.r.join(' to '));
          if (v.told)
            ui.metrics(
              t.r.map(function (n, i) {
                return [
                  t.names[i],
                  num(tidy(n * v.n)) + ' ' + t.unit,
                  n + ' × ' + num(v.n),
                  ok(s.at) ? 'ok' : 'blue',
                ];
              }),
            );
          if (ok(s.at)) return Lab.finish(ui, s, d.length, ok, t.ok, 'ratio');
          if (!v.told) {
            ui.line('What are the ' + num(t.value) + ' ' + t.unit + '?');
            ui.board(
              t.tiles.map(function (x, i) {
                return {
                  t: x[0],
                  cls: 'word' + (s.bad === i ? ' bad' : ''),
                  tap: function () {
                    s.bad = x[1] ? i : null;
                    if (!x[1]) v.told = true;
                  },
                };
              }),
              1,
              'act',
            );
            if (s.bad !== null) ui.say(t.tiles[s.bad][1], 'bad');
            return undefined;
          }
          ui.line(
            t.count +
              (t.count === 1 ? ' part' : ' parts') +
              ' must be ' +
              num(t.value) +
              ' ' +
              t.unit +
              '. Now it is ' +
              t.count +
              ' × ' +
              num(v.n) +
              ' = ' +
              num(tidy(t.count * v.n)) +
              '.',
          );
          ui.mover(
            [
              [
                '−',
                'Less in each block',
                function () {
                  v.n = tidy(v.n - t.by);
                },
                v.n <= 0,
              ],
              [
                '+',
                'More in each block',
                function () {
                  v.n = tidy(v.n + t.by);
                },
                (v.n + t.by) * t.count > t.value + 1e-9,
              ],
            ],
            'In each block: ' + num(v.n),
          );
          return undefined;
        },
      },
      base,
    );
  }

  /**
   * Both amounts times or divided by the same number: tasks [{ q, names, units, from: [a, b], want: a, ops: [numbers],
   * swap: true when the second amount is wanted, ok }].
   */
  function sameStep(base, d) {
    return Object.assign(
      {
        start: start(d, function (t) {
          return [t.from.concat('')];
        }),
        draw: function (ui, s) {
          var t = d[s.at];
          var rows = s.v[s.at];
          var i = t.swap ? 1 : 0;
          var ok = function (k) {
            var last = s.v[k][s.v[k].length - 1];
            return last[d[k].swap ? 1 : 0] === d[k].want;
          };
          head(ui, s, d, ok, 'Pair');
          var last = rows[rows.length - 1];
          Lab.table(
            ui,
            [
              [['', t.names[0], t.names[1]]].concat(
                rows.map(function (r) {
                  return [r[2], num(r[0]) + ' ' + t.units[0], num(r[1]) + ' ' + t.units[1]];
                }),
              ),
            ],
            { done: false },
          );
          if (ok(s.at)) return Lab.finish(ui, s, d.length, ok, t.ok, 'pair');
          ui.line(
            'You want ' +
              (num(t.want) + ' ' + t.units[i]).trim() +
              '. Do the same with both amounts.',
          );
          var go = function (sign, n) {
            return function () {
              var f = sign === '×' ? n : 1 / n;
              rows.push([tidy(last[0] * f), tidy(last[1] * f), sign + ' ' + n]);
              s.bad = null;
            };
          };
          var list = [];
          ['÷', '×'].forEach(function (sign) {
            t.ops.forEach(function (n) {
              var next = tidy(sign === '×' ? last[i] * n : last[i] / n);
              list.push({
                t: sign + ' ' + n,
                off: next % 1 !== 0 || next > t.want * 6 || rows.length > 4,
                tap: go(sign, n),
              });
            });
          });
          ui.board(list, t.ops.length, 'act');
          if (rows.length > 1)
            ui.act('One step back', 'wide', function () {
              rows.pop();
            });
          return undefined;
        },
      },
      base,
    );
  }

  /**
   * Two amounts whose product stays: tasks [{ q, names, units, from: [a, b], by, want: a, whole: name of the product, ok }].
   * The rectangle keeps its area.
   */
  function areaStep(base, d) {
    return Object.assign(
      {
        start: start(d, function (t) {
          return t.from[0];
        }),
        draw: function (ui, s) {
          var t = d[s.at];
          var a = s.v[s.at];
          var ok = function (k) {
            return s.v[k] === d[k].want;
          };
          head(ui, s, d, ok, 'Rectangle');
          var all = t.from[0] * t.from[1];
          var b = all / a;
          var most = [Math.max(t.from[0], t.want) * 1.3, Math.max(t.from[1], all / t.want) * 1.3];
          var w = Math.min(250, (a / most[0]) * 250);
          var h = Math.min(130, (b / most[1]) * 130);
          var m =
            '<path d="M56 6V146H346" fill="none" stroke="' +
            C.mute +
            '" stroke-width="1.2"/>' +
            '<rect x="56" y="' +
            f1(146 - h) +
            '" width="' +
            f1(w) +
            '" height="' +
            f1(h) +
            '" fill="#cfe2f3" stroke="' +
            C.ink +
            '" stroke-width="1.6"/>' +
            word(f1(56 + w / 2), 164, num(a) + ' ' + t.units[0], C.ink, 14) +
            word(50, f1(146 - h / 2 + 5), num(Math.round(b * 100) / 100), C.ink, 14, 'end') +
            (w > 60 && h > 24
              ? word(f1(56 + w / 2), f1(146 - h / 2 + 5), num(all), C.deep, 16)
              : '');
          ui.scene(
            172,
            m,
            'A rectangle, ' +
              a +
              ' wide and ' +
              Math.round(b * 100) / 100 +
              ' high, always with the area ' +
              all,
          );
          ui.metrics([
            [t.names[0], num(a), t.units[0], 'blue'],
            [
              t.names[1],
              (Math.abs(b * 100 - Math.round(b * 100)) > 1e-9 ? '≈ ' : '') +
                num(Math.round(b * 100) / 100),
              num(all) + ' ÷ ' + num(a) + ' ' + t.units[1],
              ok(s.at) ? 'ok' : 'gold',
            ],
          ]);
          ui.line(
            t.whole +
              ': ' +
              num(t.from[0]) +
              ' × ' +
              num(t.from[1]) +
              ' = ' +
              num(all) +
              ', always the same.',
          );
          if (ok(s.at)) return Lab.finish(ui, s, d.length, ok, t.ok, 'rectangle');
          ui.mover(
            [
              [
                '−',
                'Less',
                function () {
                  s.v[s.at] -= t.by;
                },
                a - t.by <= 0 || a <= Math.min(t.from[0], t.want) - 2 * t.by,
              ],
              [
                '+',
                'More',
                function () {
                  s.v[s.at] += t.by;
                },
                a >= Math.max(t.from[0], t.want) + 2 * t.by,
              ],
            ],
            t.names[0] + ': ' + num(a),
          );
          return undefined;
        },
      },
      base,
    );
  }
  return {
    pictures: { table: Lab.table },
    blockStep: blockStep,
    sameStep: sameStep,
    areaStep: areaStep,
  };
})();
