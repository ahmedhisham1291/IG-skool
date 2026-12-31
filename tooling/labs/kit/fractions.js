/* The fractions part of the plain lab kit (docs/adr/0156): the primes of a denominator, a division digit by digit,
   a known block that grows, a sum worked out in order, fractions that cancel, a decimal as a part of a bar.
   Marker "lab-kit: with fractions". */
var Fractions = (function () {
  'use strict';
  var C = Lab.C;
  var word = Lab.word;
  var num = Lab.num;
  var FILL = { blue: '#cfe2f3', gold: '#f0dfba', green: '#c9eadd', off: '#f1f3f6' };
  var DOT = '\u0307';

  function f1(n) {
    return Math.round(n * 10) / 10;
  }
  function hcf(a, b) {
    return b ? hcf(b, a % b) : a;
  }
  function frac(n, d) {
    return d === 1 ? num(n) : '[[' + num(n) + '/' + num(d) + ']]';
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
  /** Tiles [[words, reason, fn]]: the right one has the reason ''. */
  function choose(ui, s, list, cols, take) {
    ui.board(
      list.map(function (t, i) {
        return {
          t: t[0],
          cls: 'word' + (s.bad && s.bad[0] === i ? ' bad' : ''),
          tap: function () {
            s.bad = t[1] ? [i, t[1]] : null;
            if (!t[1]) (t[2] || take)();
          },
        };
      }),
      cols,
      'act',
    );
    if (s.bad) ui.say(s.bad[1], 'bad');
  }
  function box(x, y, w, h, fill, words, off) {
    return (
      '<rect x="' +
      f1(x) +
      '" y="' +
      y +
      '" width="' +
      f1(w) +
      '" height="' +
      h +
      '" rx="4" fill="' +
      (off ? FILL.off : fill) +
      '" stroke="' +
      (off ? '#b6c0ce' : C.ink) +
      '" stroke-width="1.3"/>' +
      (words === '' ? '' : word(f1(x + w / 2), y + h / 2 + 6, words, off ? '#8492a6' : C.ink, 16))
    );
  }

  /**
   * Does a fraction end? tasks [{ q, n, d, ok }]. A child cancels first, takes prime factors out of the denominator, and
   * says if the decimal terminates.
   */
  function primeStep(base, d) {
    var PRIMES = [2, 3, 5, 7, 11, 13];
    return Object.assign(
      {
        start: start(d, function (t) {
          return { n: t.n, d: t.d, simple: false, left: 0, out: [], done: false };
        }),
        draw: function (ui, s) {
          var t = d[s.at];
          var v = s.v[s.at];
          var ok = function (k) {
            return s.v[k].done;
          };
          head(ui, s, d, ok, 'Fraction');
          var first = v.n !== t.n ? frac(t.n, t.d) + ' = ' : '';
          ui.eq(first + frac(v.n, v.d));
          if (!v.simple) {
            var common = hcf(v.n, v.d);
            ui.line('First: can you cancel?');
            var list = [2, 3, 5, 7].map(function (p) {
              return [
                'Divide both by ' + p,
                common % p
                  ? 'You cannot divide both ' + v.n + ' and ' + v.d + ' by ' + p + '.'
                  : '',
                function () {
                  v.n /= p;
                  v.d /= p;
                },
              ];
            });
            list.push([
              'It is in its simplest form',
              common > 1 ? v.n + ' and ' + v.d + ' have a common factor.' : '',
              function () {
                v.simple = true;
                v.left = v.d;
              },
            ]);
            choose(ui, s, list, 1);
            return undefined;
          }
          var all = v.left > 1 ? v.out.concat(v.left) : v.out;
          var w = Math.min(52, 330 / all.length);
          var x = 180 - (all.length * w) / 2;
          ui.scene(
            64,
            word(180, 14, 'The denominator ' + v.d, C.mute, 13) +
              all
                .map(function (p, i) {
                  var open = v.left > 1 && i === all.length - 1;
                  return box(
                    x + i * w + 2,
                    22,
                    w - 4,
                    36,
                    open ? '#fff' : p === 2 || p === 5 ? FILL.green : '#f3cccc',
                    p,
                  );
                })
                .join(''),
            v.d + ' as a product: ' + all.join(' times '),
          );
          if (ok(s.at)) return Lab.finish(ui, s, d.length, ok, t.ok, 'fraction');
          if (v.left > 1) {
            ui.line('Take the prime factors out of ' + v.left + '.');
            choose(
              ui,
              s,
              PRIMES.map(function (p) {
                return [
                  String(p),
                  v.left % p ? v.left + ' is not in the ' + p + ' times table.' : '',
                  function () {
                    v.out.push(p);
                    v.left /= p;
                  },
                ];
              }),
              3,
            );
            return undefined;
          }
          var ends = v.out.every(function (p) {
            return p === 2 || p === 5;
          });
          ui.line('What does the decimal do?');
          var fin = function () {
            v.done = true;
          };
          choose(
            ui,
            s,
            [
              ['It terminates', ends ? '' : 'There is a factor that is not 2 or 5.', fin],
              ['It recurs', ends ? 'There are only 2s and 5s, so it ends.' : '', fin],
            ],
            2,
          );
          return undefined;
        },
      },
      base,
    );
  }

  /**
   * A division digit by digit: tasks [{ q, n, d, ok }], n < d. A child takes the next digit until the remainder is 0 or
   * comes back, and says which.
   */
  function divideStep(base, d) {
    var rests = function (t, k) {
      var r = [t.n];
      var out = [];
      for (var i = 0; i < k; i += 1) {
        out.push(Math.floor((r[i] * 10) / t.d));
        r.push((r[i] * 10) % t.d);
      }
      return { r: r, out: out };
    };
    return Object.assign(
      {
        start: start(d, function () {
          return { k: 0, done: false };
        }),
        draw: function (ui, s) {
          var t = d[s.at];
          var v = s.v[s.at];
          var ok = function (k) {
            return s.v[k].done;
          };
          head(ui, s, d, ok, 'Division');
          var now = rests(t, v.k);
          var last = now.r[v.k];
          var first = now.r.indexOf(last);
          var back = first < v.k;
          var digits = now.out.map(function (n, i) {
            return n + (v.done && last && (i === first || i === v.k - 1) ? DOT : '');
          });
          ui.eq(
            t.n + ' ÷ ' + t.d + ' = ' + (v.k ? '0.' + digits.join('') + (v.done ? '' : ' …') : '?'),
          );
          var w = Math.min(46, 326 / now.r.length);
          ui.scene(
            62,
            word(20, 14, 'Remainders', C.mute, 13, 'start') +
              now.r
                .map(function (r, i) {
                  return box(
                    18 + i * w,
                    22,
                    w - 4,
                    34,
                    back && r === last ? FILL.gold : r ? FILL.blue : FILL.green,
                    r,
                  );
                })
                .join(''),
            'Remainders: ' + now.r.join(', '),
          );
          if (ok(s.at)) return Lab.finish(ui, s, d.length, ok, t.ok, 'division');
          ui.line('Remainder ' + last + ': ' + last * 10 + ' ÷ ' + t.d + ' gives the next digit.');
          choose(
            ui,
            s,
            [
              [
                'Next digit',
                last === 0
                  ? 'The remainder is 0: nothing is left to divide.'
                  : back
                    ? 'Look: you had the remainder ' + last + ' before.'
                    : '',
                function () {
                  v.k += 1;
                },
              ],
              [
                'It ends here',
                last === 0 ? '' : 'The remainder is ' + last + ', not 0.',
                function () {
                  v.done = true;
                },
              ],
              [
                'It repeats from here',
                last && back
                  ? ''
                  : last
                    ? 'No remainder came twice yet.'
                    : 'The remainder is 0, so it ends.',
                function () {
                  v.done = true;
                },
              ],
            ],
            1,
          );
          return undefined;
        },
      },
      base,
    );
  }

  /** The digits of a block with its dots: (45, 2) is 0.45 with a dot over the 4 and the 5. */
  function block(n, size) {
    var t = String(n);
    while (t.length < size) t = '0' + t;
    return (
      '0.' + (size === 1 ? t + DOT : t.charAt(0) + DOT + t.slice(1, -1) + t.charAt(size - 1) + DOT)
    );
  }
  /**
   * A known block that grows: tasks [{ q, unit: [1 over what, its digits, how many], want: digits, ok }]. A child takes
   * the unit fraction until the block fits.
   */
  function blockStep(base, d) {
    return Object.assign(
      {
        start: start(d, function () {
          return 1;
        }),
        draw: function (ui, s) {
          var t = d[s.at];
          var k = s.v[s.at];
          var ok = function (i) {
            return s.v[i] * d[i].unit[1] === d[i].want;
          };
          head(ui, s, d, ok, 'Decimal');
          var u = t.unit;
          ui.line('You know: ' + frac(1, u[0]) + ' = ' + block(u[1], u[2]));
          ui.eq(k + ' × ' + frac(1, u[0]) + ' = ' + block(k * u[1], u[2]));
          ui.metrics([
            [
              'Your decimal',
              block(k * u[1], u[2]),
              k + ' × ' + block(u[1], u[2]),
              ok(s.at) ? 'ok' : 'blue',
            ],
            ['You want', block(t.want, u[2]), 'as a fraction', 'gold'],
          ]);
          if (ok(s.at)) {
            var h = hcf(k, u[0]);
            ui.eq(
              block(t.want, u[2]) +
                ' = ' +
                frac(k, u[0]) +
                (h > 1 ? ' = ' + frac(k / h, u[0] / h) : ''),
            );
            return Lab.finish(ui, s, d.length, ok, t.ok, 'decimal');
          }
          ui.mover(
            [
              [
                '−',
                'One less',
                function () {
                  s.v[s.at] -= 1;
                },
                k <= 1,
              ],
              [
                '+',
                'One more',
                function () {
                  s.v[s.at] += 1;
                },
                k >= u[0],
              ],
            ],
            k + ' times',
          );
          return undefined;
        },
      },
      base,
    );
  }

  /**
   * A sum worked out in the right order: tasks [{ q, lines: [{ eq, tiles: [[words, reason]] }], end, ok }]. The right
   * tile of a line has the reason ''; it leads to the next line.
   */
  function orderStep(base, d) {
    return Object.assign(
      {
        start: start(d, function () {
          return 0;
        }),
        draw: function (ui, s) {
          var t = d[s.at];
          var k = s.v[s.at];
          var ok = function (i) {
            return s.v[i] === d[i].lines.length;
          };
          head(ui, s, d, ok, 'Sum');
          var done = ok(s.at);
          var lines = t.lines.slice(0, k + 1).map(function (l) {
            return l.eq;
          });
          if (done) lines.push(t.end);
          ui.eq(
            lines
              .map(function (l, i) {
                return (i ? '= ' : '') + l;
              })
              .join('\n'),
          );
          if (done) return Lab.finish(ui, s, d.length, ok, t.ok, 'sum');
          ui.line(k ? 'And now?' : 'What do you do first?');
          choose(ui, s, t.lines[k].tiles, 1, function () {
            s.v[s.at] += 1;
          });
          return undefined;
        },
      },
      base,
    );
  }

  /**
   * Two fractions that cancel: tasks [{ q, a: [top, below], b: [top, below], turn: true for a division, ok }]. A child
   * turns the second fraction over when it is a division, then taps one number on top and one below.
   */
  function crossStep(base, d) {
    var free = function (v) {
      return [0, 1].every(function (i) {
        return [2, 3].every(function (k) {
          return hcf(v.n[i], v.n[k]) === 1;
        });
      });
    };
    return Object.assign(
      {
        start: start(d, function (t) {
          return { n: [t.a[0], t.b[0], t.a[1], t.b[1]], turned: !t.turn, sel: null };
        }),
        draw: function (ui, s) {
          var t = d[s.at];
          var v = s.v[s.at];
          var ok = function (k) {
            return s.v[k].turned && free(s.v[k]);
          };
          head(ui, s, d, ok, 'Sum');
          var n = v.n;
          var sum = function (m, turned) {
            return (
              '[[' +
              m[0] +
              '/' +
              m[2] +
              ']] ' +
              (turned ? '×' : '÷') +
              ' [[' +
              m[1] +
              '/' +
              m[3] +
              ']]'
            );
          };
          var done = ok(s.at);
          var top = n[0] * n[1];
          var low = n[2] * n[3];
          if (done) {
            var whole = Math.floor(top / low);
            ui.eq(
              sum(n, true) +
                ' = ' +
                frac(top, low) +
                (low > 1 && whole ? ' = ' + whole + '[[' + (top % low) + '/' + low + ']]' : ''),
            );
            return Lab.finish(ui, s, d.length, ok, t.ok, 'sum');
          }
          ui.eq(sum(n, v.turned));
          ui.line(
            v.turned
              ? 'Tap a number on top and one below that you can divide by the same number.'
              : 'It is a division. What comes first?',
          );
          var tap = function (i) {
            return function () {
              if (!v.turned) {
                s.bad = [i, 'First make it a multiplication: turn the second fraction over.'];
                return;
              }
              s.bad = null;
              if (v.sel === null || v.sel === i) {
                v.sel = v.sel === i ? null : i;
                return;
              }
              var h = hcf(n[i], n[v.sel]);
              if (i < 2 === v.sel < 2) s.bad = [i, 'Take one number on top and one below.'];
              else if (h === 1) s.bad = [i, n[v.sel] + ' and ' + n[i] + ' have no common factor.'];
              else {
                n[i] /= h;
                n[v.sel] /= h;
              }
              v.sel = null;
            };
          };
          ui.board(
            n.map(function (m, i) {
              return {
                t: String(m),
                label:
                  m +
                  (i < 2 ? ' on top' : ' below') +
                  (i % 2 ? ', second fraction' : ', first fraction'),
                on: v.sel === i,
                cls: v.sel === i ? 'chosen' : s.bad && s.bad[0] === i ? 'bad' : '',
                tap: tap(i),
              };
            }),
            2,
          );
          if (!v.turned)
            ui.act('Turn the second fraction over', 'wide', function () {
              v.n = [n[0], n[3], n[2], n[1]];
              v.turned = true;
              s.bad = null;
            });
          if (s.bad) ui.say(s.bad[1], 'bad');
          return undefined;
        },
      },
      base,
    );
  }

  /** A bar of `of` cut into d parts, n of them filled. */
  function bar(of, n, d) {
    var w = 316 / d;
    var m = word(180, 14, 'The whole bar is ' + num(of), C.mute, 13);
    for (var i = 0; i < d; i += 1)
      m += box(
        22 + i * w,
        22,
        w,
        36,
        i < n ? FILL.blue : '#fff',
        w > 26 ? num(Math.round((of / d) * 100) / 100) : '',
      );
    return m;
  }
  /**
   * A decimal as a part of a bar: tasks [{ q, of, dec, ok }]. A child cuts the bar and fills parts until the share is the
   * decimal, and reads the answer.
   */
  function partStep(base, d) {
    return Object.assign(
      {
        start: start(d, function () {
          return { n: 1, d: 2 };
        }),
        draw: function (ui, s) {
          var t = d[s.at];
          var v = s.v[s.at];
          var ok = function (k) {
            var p = s.v[k];
            return Math.abs(p.n / p.d - d[k].dec) < 1e-9 && hcf(p.n, p.d) === 1;
          };
          head(ui, s, d, ok, 'Sum');
          ui.scene(66, bar(t.of, v.n, v.d), v.n + ' of ' + v.d + ' parts are filled');
          var dec = v.n / v.d;
          var round = Math.abs(dec * 1000 - Math.round(dec * 1000)) < 1e-9;
          ui.metrics([
            [
              'Your fraction',
              frac(v.n, v.d),
              round ? '= ' + num(dec) : '= ' + num(Math.floor(dec * 1000) / 1000) + ' …',
              ok(s.at) ? 'ok' : 'blue',
            ],
            ['You want', num(t.dec), 'of ' + num(t.of), 'gold'],
          ]);
          if (ok(s.at)) {
            ui.eq(
              num(t.dec) +
                ' × ' +
                num(t.of) +
                ' = ' +
                frac(v.n, v.d) +
                ' × ' +
                num(t.of) +
                ' = ' +
                num(Math.round(t.dec * t.of * 1000) / 1000),
            );
            return Lab.finish(ui, s, d.length, ok, t.ok, 'sum');
          }
          ui.mover(
            [
              [
                '−',
                'One part fewer',
                function () {
                  v.d -= 1;
                  v.n = Math.min(v.n, v.d);
                },
                v.d <= 2,
              ],
              [
                '+',
                'One part more',
                function () {
                  v.d += 1;
                },
                v.d >= 10,
              ],
            ],
            'Cut into ' + v.d,
          );
          ui.mover(
            [
              [
                '−',
                'Fill one less',
                function () {
                  v.n -= 1;
                },
                v.n <= 1,
              ],
              [
                '+',
                'Fill one more',
                function () {
                  v.n += 1;
                },
                v.n >= v.d,
              ],
            ],
            'Filled ' + v.n,
          );
          return undefined;
        },
      },
      base,
    );
  }

  /**
   * One sum, two ways: tasks [{ q, ways: [[name, [lines]]], best: which way, no: why not the other one, ok }]. A child
   * walks both ways line by line, then says which one is easier.
   */
  function wayStep(base, d) {
    return Object.assign(
      {
        start: start(d, function () {
          return { n: [0, 0], done: false };
        }),
        draw: function (ui, s) {
          var t = d[s.at];
          var v = s.v[s.at];
          var ok = function (k) {
            return s.v[k].done;
          };
          head(ui, s, d, ok, 'Sum');
          ui.board(
            t.ways.map(function (w, i) {
              return {
                t: w[0] + (v.n[i] ? '\n' + w[1].slice(0, v.n[i]).join('\n') : ''),
                cls: 'word',
              };
            }),
            2,
          );
          if (ok(s.at)) return Lab.finish(ui, s, d.length, ok, t.ok, 'sum');
          var open = false;
          t.ways.forEach(function (w, i) {
            if (v.n[i] >= w[1].length) return;
            open = true;
            ui.act('Next line: ' + w[0], 'wide', function () {
              v.n[i] += 1;
            });
          });
          if (open) return undefined;
          ui.line('Which way is easier?');
          choose(
            ui,
            s,
            t.ways.map(function (w, i) {
              return ['Easier: ' + w[0], i === t.best ? '' : t.no];
            }),
            1,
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
  return {
    pictures: {
      table: Lab.table,
      bar: function (ui, a) {
        ui.scene(
          66,
          bar(a[0], a[1], a[2]),
          'A bar of ' + a[0] + ', ' + a[1] + ' of ' + a[2] + ' parts filled',
        );
      },
    },
    primeStep: primeStep,
    divideStep: divideStep,
    blockStep: blockStep,
    orderStep: orderStep,
    crossStep: crossStep,
    partStep: partStep,
    wayStep: wayStep,
  };
})();
