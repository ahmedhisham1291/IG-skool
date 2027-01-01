/* The place-value part of the plain lab kit (docs/adr/0156): digits that move in a place table, and rounding to
   significant figures digit by digit. Marker "lab-kit: with places"; with decimals before it their pictures can be
   used too. Numbers are written as text ('0.80'), because their zeros matter. */
var Places = (function () {
  'use strict';
  var C = Lab.C;
  var word = Lab.word;
  var num = Lab.num;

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
  /** The number after its digits moved k places to the left. */
  function moved(n, k) {
    return Number((Number(n) * Math.pow(10, k)).toPrecision(12));
  }
  /** How many places to the left t's digits have to go: × 0.01 is -2, ÷ 0.01 is 2. */
  function goal(t) {
    var k = Math.round(Math.log(t.by) / Math.LN10);
    return t.op === '×' ? k : -k;
  }

  /** The place table from 10^hi down to 10^lo, the digits of n moved k places to the left. */
  function table(n, k, hi, lo) {
    var w = 336 / (hi - lo + 1);
    var parts = n.split('.');
    var all = parts[0] + (parts[1] || '');
    var first = all.search(/[1-9]/);
    // digits[p] is the digit that stands for 10^p now.
    var digits = {};
    for (var i = first; i < all.length; i += 1) digits[parts[0].length - 1 - i + k] = all[i];
    var top = parts[0].length - 1 - first + k;
    var end = parts[0].length - all.length + k;
    var m = '';
    for (var p = hi; p >= lo; p -= 1) {
      var x = 12 + (hi - p) * w;
      var fill = digits[p] === undefined ? '#fff' : '#cfe2f3';
      m +=
        '<rect x="' +
        x.toFixed(1) +
        '" y="26" width="' +
        w.toFixed(1) +
        '" height="52" fill="' +
        fill +
        '" stroke="' +
        C.ink +
        '" stroke-width="1.3"/>';
      m += word((x + w / 2).toFixed(1), 18, String(moved('1', p)), C.mute, 12);
      // A place between the digits and the point is held by a grey 0.
      var zero = (p <= 0 && p > top) || (p >= 0 && p < end);
      if (digits[p] !== undefined) m += word((x + w / 2).toFixed(1), 60, digits[p], C.ink, 22);
      else if (zero) m += word((x + w / 2).toFixed(1), 60, '0', '#8492a6', 22);
    }
    var dot = (12 + (hi + 1) * w).toFixed(1);
    return m + '<circle cx="' + dot + '" cy="72" r="4.5" fill="' + C.deep + '"/>';
  }

  /**
   * First what is it the same as, then move the digits: tasks [{ q, n: '4.2', op: '×' | '÷', by: 0.1 | 0.01, hi, lo:
   * the powers of 10 of the first and last column, ok }].
   */
  function moveStep(base, d) {
    return Object.assign(
      {
        start: start(d, function () {
          return { same: false, k: 0 };
        }),
        draw: function (ui, s) {
          var t = d[s.at];
          var v = s.v[s.at];
          var ok = function (i) {
            return s.v[i].same && s.v[i].k === goal(d[i]);
          };
          head(ui, s, d, ok, 'Number');
          var to = goal(t);
          var easy = (to < 0 ? '÷ ' : '× ') + Math.pow(10, Math.abs(to));
          ui.eq(
            num(Number(t.n)) +
              ' ' +
              t.op +
              ' ' +
              t.by +
              (v.same ? ' = ' + num(Number(t.n)) + ' ' + easy : '') +
              (ok(s.at) ? '\n= ' + num(moved(t.n, to)) : ''),
          );
          ui.scene(86, table(t.n, v.k, t.hi, t.lo), 'Place table with ' + moved(t.n, v.k));
          if (ok(s.at)) return Lab.finish(ui, s, d.length, ok, t.ok, 'number');
          if (!v.same) {
            ui.line(t.op + ' ' + t.by + ' is the same as …');
            var way =
              t.op === '×'
                ? 'You take only a part of the number, so it gets smaller.'
                : 'Many pieces of ' + t.by + ' fit into 1, so the number gets bigger.';
            var size =
              t.by === 0.1
                ? '0.1 is a tenth, not a hundredth.'
                : '0.01 is a hundredth, not a tenth.';
            choose(
              ui,
              s,
              ['÷ 10', '× 10', '÷ 100', '× 100'].map(function (o) {
                if (o === easy) return [o, ''];
                return [o, o[0] === easy[0] ? size : way];
              }),
              2,
              function () {
                v.same = true;
              },
            );
            return undefined;
          }
          var go = function (k) {
            return function () {
              v.k += k;
            };
          };
          ui.mover(
            [
              ['←', 'Digits to the left', go(1), v.k >= Math.max(to, 0)],
              ['→', 'Digits to the right', go(-1), v.k <= Math.min(to, 0)],
            ],
            'Move the digits',
          );
          return undefined;
        },
      },
      base,
    );
  }

  /**
   * The same with any power of 10: tasks [{ q, n: '3.2', op: '×' | '÷', k: the index, hi, lo, ok }]. First what is the
   * power the same as, then move the digits.
   */
  function powerStep(base, d) {
    function way(t) {
      return t.op === '×' ? t.k : -t.k;
    }
    return Object.assign(
      {
        start: start(d, function () {
          return { same: false, k: 0 };
        }),
        draw: function (ui, s) {
          var t = d[s.at];
          var v = s.v[s.at];
          var ok = function (i) {
            return s.v[i].same && s.v[i].k === way(d[i]);
          };
          head(ui, s, d, ok, 'Number');
          var to = way(t);
          var many = num(Math.pow(10, Math.abs(to)));
          var easy = (to < 0 ? '÷ ' : '× ') + many;
          var power = '10^{' + num(t.k) + '}';
          ui.eq(
            num(Number(t.n)) +
              ' ' +
              t.op +
              ' ' +
              power +
              (v.same ? '\n= ' + num(Number(t.n)) + ' ' + easy : '') +
              (ok(s.at) ? ' = ' + num(moved(t.n, to)) : ''),
          );
          ui.scene(86, table(t.n, v.k, t.hi, t.lo), 'Place table with ' + moved(t.n, v.k));
          if (ok(s.at)) return Lab.finish(ui, s, d.length, ok, t.ok, 'number');
          if (!v.same) {
            ui.line(t.op + ' ' + power + ' is the same as …');
            var less = num(Math.pow(10, Math.abs(to) - 1));
            var other = to < 0 ? '× ' : '÷ ';
            var turned =
              t.k < 0
                ? power +
                  ' is 1 over ' +
                  many +
                  '. ' +
                  (t.op === '×' ? 'That makes it smaller.' : 'Many of them fit into 1.')
                : power + ' is ' + many + ', and the sign here is ' + t.op + '.';
            choose(
              ui,
              s,
              [
                [other + many, turned],
                [easy, ''],
                [(to < 0 ? '÷ ' : '× ') + less, 'Count the zeros: the index is ' + num(t.k) + '.'],
              ],
              3,
              function () {
                v.same = true;
              },
            );
            return undefined;
          }
          var go = function (k) {
            return function () {
              v.k += k;
            };
          };
          ui.mover(
            [
              ['←', 'Digits to the left', go(1), v.k >= Math.max(to, 0)],
              ['→', 'Digits to the right', go(-1), v.k <= Math.min(to, 0)],
            ],
            'Move the digits',
          );
          return undefined;
        },
      },
      base,
    );
  }

  /**
   * Round to s significant figures: tap the first one, then the digit that decides, then the result. Tasks [{ q, n:
   * '0.05072', s, opts: [[number, reason]], ok }]. With d instead of s it rounds to d decimal places: tap the last
   * digit to keep first.
   */
  function roundStep(base, d) {
    var NTH = ['', '1st', '2nd', '3rd', '4th', '5th'];
    var find = function (t) {
      var point = t.n.indexOf('.');
      if (t.d) return [point + t.d, point + t.d + 1];
      var a = t.n.search(/[1-9]/);
      var list = [];
      for (var i = a; i < t.n.length; i += 1) if (t.n[i] !== '.') list.push(i);
      return list;
    };
    return Object.assign(
      {
        start: start(d, function () {
          return 0;
        }),
        draw: function (ui, s) {
          var t = d[s.at];
          var k = s.v[s.at];
          var ok = function (i) {
            return s.v[i] === 3;
          };
          head(ui, s, d, ok, 'Number');
          var figures = find(t);
          var key = figures[t.d ? 1 : t.s];
          var said = '';
          ui.board(
            t.n.split('').map(function (c, i) {
              if (c === '.') return { t: '.', cls: 'bare' };
              var kept = t.d
                ? k && i <= figures[0]
                : k && figures.indexOf(i) >= 0 && i < (k > 1 ? key : figures[0] + 1);
              return {
                t: c,
                label: 'Digit ' + (t.n.slice(0, i).replace('.', '').length + 1) + ': ' + c,
                cls:
                  (kept ? 'good' : '') +
                  (k > 1 && i === key ? ' on' : '') +
                  (s.bad === 'd' + i ? ' bad' : ''),
                tap:
                  k > 1
                    ? undefined
                    : function () {
                        if (i === (k ? key : figures[0])) {
                          s.v[s.at] += 1;
                          s.bad = null;
                        } else s.bad = 'd' + i;
                      },
              };
            }),
            t.n.length,
          );
          if (ok(s.at)) return Lab.finish(ui, s, d.length, ok, t.ok, 'number');
          var some = t.s === 1 ? 'the first figure' : 'the first ' + t.s + ' figures';
          if (k < 2 && t.d) {
            ui.line(
              k
                ? 'You keep the green digits. Tap the digit that decides.'
                : 'Tap the digit in the ' + NTH[t.d] + ' decimal place.',
            );
            if (s.bad !== null) {
              var tapped = Number(String(s.bad).slice(1));
              if (!k)
                said =
                  tapped < t.n.indexOf('.')
                    ? 'That digit is in front of the decimal point.'
                    : 'Count from the decimal point to the right: 1st, 2nd, 3rd.';
              else
                said =
                  tapped < key
                    ? 'You keep that one. Look at the next digit.'
                    : 'Only the next digit decides.';
              ui.say(said, 'bad');
            }
            return undefined;
          }
          if (k < 2) {
            ui.line(
              k
                ? 'You keep ' + some + '. Tap the digit that decides.'
                : 'Tap the first significant figure.',
            );
            if (s.bad !== null) {
              var at = Number(String(s.bad).slice(1));
              if (!k)
                said =
                  at < figures[0]
                    ? 'A 0 in front does not count. Which is the first digit that is not 0?'
                    : 'There is one further to the left.';
              else
                said =
                  at < key
                    ? 'You keep that one, or it is in front. Look at the next digit after ' +
                      some +
                      '.'
                    : 'Only the next digit after ' + some + ' decides.';
              ui.say(said, 'bad');
            }
            return undefined;
          }
          ui.line(
            t.n[key] +
              (t.n[key] < '5' ? ' is less than 5' : ' is 5 or more') +
              '. What do you get?',
          );
          choose(ui, s, t.opts, t.opts.length > 3 ? 2 : t.opts.length, function () {
            s.v[s.at] = 3;
          });
          return undefined;
        },
      },
      base,
    );
  }
  return {
    pictures: Object.assign(
      { table: Lab.table },
      typeof Decimals === 'undefined' ? {} : Decimals.pictures,
    ),
    moveStep: moveStep,
    powerStep: powerStep,
    roundStep: roundStep,
  };
})();
