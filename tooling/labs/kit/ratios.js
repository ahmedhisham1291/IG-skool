/* The ratio part of the plain lab kit (docs/adr/0156): bars of equal blocks, and the steps that
   simplify, share, group and compare them. Added to a lab with "lab-kit: with ratios". */
var Ratios = (function () {
  'use strict';
  var C = Lab.C;
  var word = Lab.word;
  var num = Lab.num;
  var COLOURS = ['#7fb0dc', '#e3bc6e', '#8fcbab', '#d9a3a3'];

  function sum(list) {
    return list.reduce(function (a, b) {
      return a + b;
    }, 0);
  }
  /** Away with the last digits a computer adds: 0.1 + 0.2 is 0.3. */
  function tidy(v) {
    return Math.round(v * 1e6) / 1e6;
  }
  function say(list) {
    return list.map(num).join(' : ');
  }
  function rect(x, y, w, h, fill) {
    return (
      '<rect x="' +
      tidy(x) +
      '" y="' +
      y +
      '" width="' +
      tidy(w) +
      '" height="' +
      h +
      '" fill="' +
      fill +
      '" stroke="' +
      C.ink +
      '" stroke-width="1.2"/>'
    );
  }
  /** One bar: `width` points long, in `count` equal blocks (one block when they would be too thin). */
  function bar(x, y, width, count, fill) {
    var n = Number.isInteger(count) && count > 0 && width / count >= 5 ? count : 1;
    var m = '';
    for (var i = 0; i < n; i += 1) m += rect(x + (i * width) / n, y, width / n, 28, fill);
    return m;
  }
  /** Rows of blocks with a name: [[name, blocks]], every block of the same size. */
  function rows(list) {
    var most = Math.max.apply(
      null,
      list.map(function (r) {
        return r[1];
      }),
    );
    var u = Math.min(250 / most, 34);
    var m = '';
    list.forEach(function (r, i) {
      var y = 8 + i * 38;
      m +=
        word(88, y + 19, r[0], C.ink, 14, 'end') +
        bar(98, y, r[1] * u, r[1], COLOURS[i % COLOURS.length]);
    });
    return { m: m, h: 8 + list.length * 38 };
  }
  function step(d, name, more) {
    return function (ui, s, ok) {
      ui.pick(d.length, s.at, ok, name, function (k) {
        s.at = k;
      });
      ui.task('Your task', more || d[s.at].q);
    };
  }
  function every(d, make) {
    return d.map(make);
  }

  /** Simplify: tasks [{ q, r, ops: [2, 5], ten, end, ok }]; ten: the button × 10 is there. */
  function simplifyStep(base, d) {
    var head = step(d, 'Ratio');
    return Object.assign(
      {
        start: function () {
          return {
            at: 0,
            way: every(d, function (t) {
              return [t.r];
            }),
            no: '',
          };
        },
        draw: function (ui, s) {
          var t = d[s.at];
          var way = s.way[s.at];
          var now = way[way.length - 1];
          var ok = function (k) {
            var w = s.way[k];
            return say(w[w.length - 1]) === say(d[k].end);
          };
          var whole = now.every(Number.isInteger);
          head(ui, s, ok);
          ui.eq(way.map(say).slice(-2).join('\n= '));
          var most = Math.max.apply(null, t.r);
          var m = '';
          t.r.forEach(function (v, i) {
            m +=
              word(40, 27 + i * 38, num(now[i]), C.ink, 16, 'end') +
              bar(50, 8 + i * 38, Math.max((v / most) * 290, 4), now[i], COLOURS[i]);
          });
          ui.scene(8 + t.r.length * 38, m, 'Bars of ' + say(now) + ' blocks');
          ui.line(
            whole
              ? 'The bars keep their length. Only the blocks change.'
              : 'Decimals first: make them whole.',
          );
          if (ok(s.at)) return Lab.finish(ui, s, d.length, ok, t.ok, 'ratio');
          var go = function (next, no) {
            return function () {
              s.no = no || '';
              if (!no) way.push(next.map(tidy));
            };
          };
          var tiles = t.ops.map(function (k) {
            var bad = now.filter(function (v) {
              return !Number.isInteger(tidy(v / k));
            })[0];
            return {
              t: '÷ ' + k,
              label: 'Divide by ' + k,
              tap: go(
                now.map(function (v) {
                  return v / k;
                }),
                !whole
                  ? 'First make every number whole: × 10.'
                  : bad === undefined
                    ? ''
                    : num(bad) + ' ÷ ' + k + ' is not a whole number. Try another one.',
              ),
            };
          });
          if (t.ten)
            tiles.unshift({
              t: '× 10',
              label: 'Multiply by 10',
              tap: go(
                now.map(function (v) {
                  return v * 10;
                }),
                whole ? 'All the numbers are whole already. Now divide.' : '',
              ),
            });
          ui.board(tiles, tiles.length, 'act');
          if (s.no) ui.say(s.no, 'bad');
          s.no = '';
          return undefined;
        },
      },
      base,
    );
  }

  /** The same unit: tasks [{ q, given: [text], units: [[unit, values, words]], best, ok }]. */
  function unitStep(base, d) {
    var head = step(d, 'Pair');
    return Object.assign(
      {
        start: function () {
          return {
            at: 0,
            see: every(d, function () {
              return -1;
            }),
          };
        },
        draw: function (ui, s) {
          var t = d[s.at];
          var see = s.see[s.at];
          var ok = function (k) {
            return s.see[k] === d[k].best;
          };
          head(ui, s, ok);
          ui.eq(t.given.join(' : '));
          Lab.sheet(
            ui,
            [
              ['Given'].concat(t.given),
              ['Written as'].concat(
                see < 0
                  ? t.given.map(function () {
                      return '?';
                    })
                  : t.units[see][1].map(function (v) {
                      return num(v) + ' ' + t.units[see][0];
                    }),
              ),
            ],
            '',
          );
          ui.board(
            t.units.map(function (u, i) {
              return {
                t: 'All in ' + u[0],
                cls: 'word' + (see === i ? (ok(s.at) ? ' good' : ' bad') : ''),
                tap: function () {
                  s.see[s.at] = i;
                },
              };
            }),
            t.units.length,
            'act',
          );
          if (ok(s.at)) return Lab.finish(ui, s, d.length, ok, t.ok, 'pair');
          if (see >= 0) ui.say(t.units[see][2], 'bad');
          return undefined;
        },
      },
      base,
    );
  }

  /** Deal an amount out in rounds: tasks [{ q, r, names, total, unit, many, ok }]. */
  function dealStep(base, d) {
    var head = step(d, 'Share');
    return Object.assign(
      {
        start: function () {
          return {
            at: 0,
            n: every(d, function () {
              return 0;
            }),
          };
        },
        draw: function (ui, s) {
          var t = d[s.at];
          var parts = sum(t.r);
          var n = s.n[s.at];
          var left = t.total - n * parts;
          var ok = function (k) {
            return s.n[k] * sum(d[k].r) === d[k].total;
          };
          var u = t.unit || '';
          head(ui, s, ok);
          ui.eq(t.r.join(' + ') + ' = ' + parts + ' parts');
          var pic = rows(
            t.r.map(function (v, i) {
              return [t.names[i], v];
            }),
          );
          ui.scene(pic.h, pic.m, 'The ratio in blocks');
          ui.line(n ? 'Every block now holds ' + n + u + '.' : 'One round puts 1 in every block.');
          var go = function (k) {
            return function () {
              s.n[s.at] += k;
            };
          };
          var many = t.many || 1;
          var moves = [['+1', 'One round more', go(1), left < parts]];
          if (many > 1)
            moves.push(['+' + many, many + ' rounds more', go(many), left < many * parts]);
          else moves.push(['↺', 'Start again', go(-n), n === 0]);
          ui.mover(moves, n === 1 ? '1 round' : n + ' rounds');
          ui.metrics(
            t.r
              .map(function (v, i) {
                return [t.names[i], num(v * n) + u, v + ' × ' + n, ['blue', 'gold', ''][i] || ''];
              })
              .concat([['Left', num(left) + u, 'of ' + num(t.total), left ? '' : 'ok']]),
          );
          if (ok(s.at)) return Lab.finish(ui, s, d.length, ok, t.ok, 'share');
          return undefined;
        },
      },
      base,
    );
  }

  /** Equal shares or the ratio of what each one gave: tasks [{ q, names, gave, unit, get, ok }]. */
  function fairStep(base, d) {
    var head = step(d, 'Share');
    return Object.assign(
      {
        start: function () {
          return {
            at: 0,
            see: every(d, function () {
              return '';
            }),
          };
        },
        draw: function (ui, s) {
          var t = d[s.at];
          var way = s.see[s.at];
          var ok = function (k) {
            return s.see[k] === 'ratio';
          };
          var gets = t.gave.map(function (g) {
            return way === 'ratio' ? (t.get * g) / sum(t.gave) : t.get / t.gave.length;
          });
          head(ui, s, ok);
          ui.eq(way ? say(gets.map(Math.round)) : num(t.get) + ' dollars to share');
          Lab.sheet(
            ui,
            [['', t.head, 'Gets', 'For 1 ' + t.unit]].concat(
              t.names.map(function (n, i) {
                return [
                  n,
                  t.gave[i],
                  way ? '$' + num(tidy(gets[i])) : '?',
                  way ? '$' + (gets[i] / t.gave[i]).toFixed(2) : '?',
                ];
              }),
            ),
            '',
          );
          ui.board(
            [
              ['equal', 'Equal shares'],
              ['ratio', 'Ratio ' + say(t.gave)],
            ].map(function (w) {
              return {
                t: w[1],
                cls: 'word' + (way === w[0] ? (ok(s.at) ? ' good' : ' bad') : ''),
                tap: function () {
                  s.see[s.at] = w[0];
                },
              };
            }),
            2,
            'act',
          );
          if (ok(s.at)) return Lab.finish(ui, s, d.length, ok, t.ok, 'share');
          if (way)
            ui.say(
              'Look at the last column: for the same ' + t.unit + ' they get different money.',
              'bad',
            );
          return undefined;
        },
      },
      base,
    );
  }

  /** Groups of a ratio: tasks [{ q, r, names, want: total, ok }]. */
  function groupStep(base, d) {
    var head = step(d, 'Bag');
    return Object.assign(
      {
        start: function () {
          return {
            at: 0,
            n: every(d, function () {
              return 1;
            }),
          };
        },
        draw: function (ui, s) {
          var t = d[s.at];
          var n = s.n[s.at];
          var parts = sum(t.r);
          var ok = function (k) {
            return s.n[k] * sum(d[k].r) === d[k].want;
          };
          head(ui, s, ok);
          ui.eq(t.r.join(' + ') + ' = ' + parts + ' in a group');
          var m = '';
          for (var g = 0; g < n; g += 1)
            for (var i = 0; i < parts; i += 1)
              m +=
                '<circle cx="' +
                (180 + (i - (parts - 1) / 2) * 30) +
                '" cy="' +
                (18 + g * 28) +
                '" r="11" fill="' +
                COLOURS[i < t.r[0] ? 0 : 1] +
                '" stroke="' +
                C.ink +
                '"/>';
          ui.scene(8 + n * 28, m, n + ' groups of counters');
          var go = function (k) {
            return function () {
              s.n[s.at] += k;
            };
          };
          ui.mover(
            [
              ['−', 'One group less', go(-1), n === 1],
              ['+', 'One group more', go(1), n === 6],
            ],
            n === 1 ? '1 group' : n + ' groups',
          );
          ui.metrics([
            [t.names[0], String(t.r[0] * n), '[[' + t.r[0] + '/' + parts + ']] of all', 'blue'],
            [t.names[1], String(t.r[1] * n), '[[' + t.r[1] + '/' + parts + ']] of all', 'gold'],
            ['Together', String(parts * n), n + ' × ' + parts, ok(s.at) ? 'ok' : ''],
          ]);
          if (ok(s.at)) return Lab.finish(ui, s, d.length, ok, t.ok, 'bag');
          return undefined;
        },
      },
      base,
    );
  }

  /** Two mixes made equally big: tasks [{ q, a, b, names: [mix A, mix B], ok }]; the first number is coloured. */
  function mixStep(base, d) {
    var head = step(d, 'Pair');
    var TOP = 48;
    return Object.assign(
      {
        start: function () {
          return {
            at: 0,
            n: every(d, function () {
              return [1, 1];
            }),
          };
        },
        draw: function (ui, s) {
          var t = d[s.at];
          var n = s.n[s.at];
          var size = function (k, i) {
            return sum(d[k][i ? 'b' : 'a']) * s.n[k][i];
          };
          var ok = function (k) {
            return size(k, 0) === size(k, 1);
          };
          head(ui, s, ok);
          ui.eq(say(t.a) + '  and  ' + say(t.b));
          var u = 300 / Math.max(size(s.at, 0), size(s.at, 1));
          var m = '';
          [t.a, t.b].forEach(function (r, i) {
            var y = 24 + i * 62;
            m +=
              word(30, y - 7, t.names[i] + ': ' + size(s.at, i) + ' parts', C.ink, 14, 'start') +
              bar(30, y, r[0] * n[i] * u, r[0] * n[i], COLOURS[0]) +
              bar(30 + r[0] * n[i] * u, y, r[1] * n[i] * u, r[1] * n[i], '#fff');
          });
          ui.scene(118, m, 'Two bars of coloured and white blocks');
          var go = function (i, k) {
            return function () {
              n[i] += k;
            };
          };
          [t.a, t.b].forEach(function (r, i) {
            ui.mover(
              [
                ['−', t.names[i] + ': one time less', go(i, -1), n[i] === 1],
                ['+', t.names[i] + ': one time more', go(i, 1), (n[i] + 1) * sum(r) > TOP],
              ],
              t.names[i] + ' × ' + n[i],
            );
          });
          ui.metrics(
            [t.a, t.b].map(function (r, i) {
              return [
                t.names[i],
                '[[' + r[0] * n[i] + '/' + size(s.at, i) + ']]',
                'is coloured',
                i ? 'gold' : 'blue',
              ];
            }),
          );
          if (ok(s.at)) return Lab.finish(ui, s, d.length, ok, t.ok, 'pair');
          return undefined;
        },
      },
      base,
    );
  }
  return {
    pictures: {
      table: Lab.table,
      rows: function (ui, a) {
        var p = rows(a[0]);
        ui.scene(p.h, p.m, 'A ratio in blocks');
      },
    },
    simplifyStep: simplifyStep,
    unitStep: unitStep,
    dealStep: dealStep,
    fairStep: fairStep,
    groupStep: groupStep,
    mixStep: mixStep,
  };
})();
