/* The equations part of the plain lab kit (docs/adr/0156): the letter on both sides, a letter below the line, and
   what a negative number does to an inequality. Marker "lab-kit: with equations"; with algebra or intervals before
   it their pictures can be used too. */
var Equations = (function () {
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
  /** Tiles [[words, reason]]: the right ones have the reason ''. */
  function choose(ui, s, list, cols, take) {
    ui.board(
      list.map(function (t, i) {
        return {
          t: t[0],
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
  function box(x, y, w, fill) {
    return (
      '<rect x="' +
      f1(x) +
      '" y="' +
      y +
      '" width="' +
      f1(w) +
      '" height="38" rx="4" fill="' +
      fill +
      '" stroke="' +
      C.ink +
      '" stroke-width="1.5"/>'
    );
  }
  /** One side of an equation in words: [m, b] is m x + b. */
  function side(p, x) {
    var front = p[0] ? (p[0] === 1 ? '' : p[0]) + '*' + x + '*' : '';
    if (!p[1]) return front || '0';
    return front ? front + ' + ' + num(p[1]) : num(p[1]);
  }

  /** Why a move on l = r (each side [m, b]) does not help; '' when it does. */
  function against(l, r, kind, n, x) {
    var ms = [l[0], r[0]];
    var bs = [l[1], r[1]];
    var less = Math.min(ms[0], ms[1]);
    var low = Math.min(bs[0], bs[1]);
    if (kind === 'x') {
      if (n < 0) return 'Then there is more *' + x + '* on both sides, not less.';
      if (!less) return 'Only one side has *' + x + '* now. Leave it there.';
      if (n > less) return 'One side has only ' + side([less, 0], x) + '. Take that away.';
      return n < less ? 'True, but there is still *' + x + '* on both sides.' : '';
    }
    if (kind === 'n') {
      if (n < 0) return 'Then the numbers get bigger on both sides.';
      if (!low) return 'Only one side has a number now. Leave it there.';
      if (n > low) return 'One side has only ' + num(low) + '. Take that away.';
      return n < low ? 'True, but there are still numbers on both sides.' : '';
    }
    if (less || low) return 'First get *' + x + '* on one side and the number on the other.';
    return n === Math.max(ms[0], ms[1])
      ? ''
      : 'You have ' + Math.max(ms[0], ms[1]) + ' times *' + x + '*. Divide by that.';
  }

  /**
   * Two bars of the same length with the letter in both: tasks [{ q, letter, l: [m, b], r: [m, b], ops: [[words, 'x' |
   * 'n' | 'div', how many]], ok }]. A move is made on both sides.
   */
  function scaleStep(base, d) {
    return Object.assign(
      {
        start: start(d, function (t) {
          return { l: t.l.slice(), r: t.r.slice() };
        }),
        draw: function (ui, s) {
          var t = d[s.at];
          var v = s.v[s.at];
          var ok = function (k) {
            var a = s.v[k].l;
            var b = s.v[k].r;
            return a[0] + b[0] === 1 && !(a[0] ? a[1] : b[1]);
          };
          head(ui, s, d, ok, 'Equation');
          ui.eq(side(v.l, t.letter) + ' = ' + side(v.r, t.letter));
          var x = (v.r[1] - v.l[1]) / (v.l[0] - v.r[0]);
          var u = 324 / (v.l[0] * x + v.l[1]);
          var m = '';
          [v.l, v.r].forEach(function (p, row) {
            var y = 8 + row * 50;
            for (var i = 0; i < p[0]; i += 1)
              m +=
                box(18 + i * x * u, y, x * u, '#cfe2f3') +
                word(f1(18 + (i + 0.5) * x * u), y + 25, t.letter, C.ink, 16);
            if (p[1])
              m +=
                box(18 + p[0] * x * u, y, p[1] * u, '#f0dfba') +
                word(f1(18 + (p[0] * x + p[1] / 2) * u), y + 25, num(p[1]), C.ink, 16);
          });
          ui.scene(104, m, 'Two bars of the same length: the two sides of the equation');
          if (ok(s.at)) return Lab.finish(ui, s, d.length, ok, t.ok, 'equation');
          choose(
            ui,
            s,
            t.ops.map(function (o) {
              return [o[0], against(v.l, v.r, o[1], o[2], t.letter)];
            }),
            1,
            function (i) {
              var o = t.ops[i];
              [v.l, v.r].forEach(function (p) {
                if (o[1] === 'x') p[0] -= o[2];
                else if (o[1] === 'n') p[1] -= o[2];
                else {
                  p[0] /= o[2];
                  p[1] /= o[2];
                }
              });
            },
          );
          return undefined;
        },
      },
      base,
    );
  }

  /**
   * A bar cut into equal pieces: tasks [{ q, letter, total, add: what is added to the letter, each: the piece that is
   * wanted, start, most, ok }]: change the letter until each piece is right.
   */
  function shareStep(base, d) {
    return Object.assign(
      {
        start: start(d, function (t) {
          return t.start;
        }),
        draw: function (ui, s) {
          var t = d[s.at];
          var n = s.v[s.at];
          var parts = n + (t.add || 0);
          var ok = function (k) {
            return d[k].total / (s.v[k] + (d[k].add || 0)) === d[k].each;
          };
          head(ui, s, d, ok, 'Equation');
          var each = Math.round((t.total / parts) * 100) / 100;
          var sum = t.add ? '(' + n + (t.add < 0 ? ' − ' : ' + ') + Math.abs(t.add) + ')' : n;
          ui.eq(t.total + ' ÷ ' + sum + (each * parts === t.total ? ' = ' : ' ≈ ') + num(each));
          var w = 324 / parts;
          var m = word(180, 16, 'in all ' + t.total, C.ink, 14);
          for (var i = 0; i < parts; i += 1)
            m += box(18 + i * w, 26, w, ok(s.at) ? '#c9eadd' : '#cfe2f3');
          m += word(f1(18 + w / 2), 50, num(Math.round(each * 10) / 10), C.ink, w < 34 ? 12 : 15);
          m += word(180, 84, parts + ' equal pieces', C.blue, 14);
          ui.scene(94, m, 'A bar of ' + t.total + ' in ' + parts + ' equal pieces');
          if (ok(s.at)) return Lab.finish(ui, s, d.length, ok, t.ok, 'equation');
          var go = function (k) {
            return function () {
              s.v[s.at] += k;
            };
          };
          ui.mover(
            [
              ['−', t.letter + ' 1 less', go(-1), parts <= 1],
              ['+', t.letter + ' 1 more', go(1), n >= t.most],
            ],
            '*' + t.letter + '* = ' + n,
          );
          return undefined;
        },
      },
      base,
    );
  }

  /** Do o = [words, 'add' | 'by', number] to a. */
  function after(a, o) {
    return o[1] === 'add' ? a + o[2] : a * o[2];
  }
  /** The same thing to both sides: which sign is right now? Tasks [{ q, a, b, ops: [[words, 'add' | 'by', n]], ok }]. */
  function flipStep(base, d) {
    return Object.assign(
      {
        start: start(d, function () {
          return 0;
        }),
        draw: function (ui, s) {
          var t = d[s.at];
          var n = s.v[s.at];
          var ok = function (k) {
            return s.v[k] === d[k].ops.length;
          };
          head(ui, s, d, ok, 'Pair');
          var done = ok(s.at);
          var was = [t.a, t.b];
          for (var i = 0; i < n; i += 1) was = [after(was[0], t.ops[i]), after(was[1], t.ops[i])];
          var now = done ? was : [after(was[0], t.ops[n]), after(was[1], t.ops[n])];
          var sign = function (p) {
            return p[0] < p[1] ? '<' : '>';
          };
          ui.eq(
            done
              ? num(now[0]) + ' ' + sign(now) + ' ' + num(now[1])
              : num(was[0]) +
                  ' ' +
                  sign(was) +
                  ' ' +
                  num(was[1]) +
                  '\n' +
                  num(now[0]) +
                  ' ? ' +
                  num(now[1]),
          );
          var X = function (v) {
            return f1(24 + ((v + 10) / 20) * 312);
          };
          var m = '<path d="M12 62H348" stroke="' + C.ink + '" stroke-width="1.6"/>';
          for (var v = -10; v <= 10; v += 1) {
            m += '<path d="M' + X(v) + ' 58v8" stroke="' + C.ink + '" stroke-width="1.3"/>';
            if (v % 5 === 0) m += word(X(v), 84, num(v), C.mute, 12);
          }
          now.forEach(function (v, k) {
            var color = k ? C.deep : C.blue;
            m +=
              '<circle cx="' +
              X(v) +
              '" cy="62" r="7" fill="' +
              color +
              '" stroke="#fff" stroke-width="1.6"/>' +
              word(X(v), 44, num(v), color, 16);
          });
          ui.scene(92, m, num(now[0]) + ' and ' + num(now[1]) + ' on a number line');
          if (done) return Lab.finish(ui, s, d.length, ok, t.ok, 'pair');
          ui.line('Both sides: ' + t.ops[n][0] + '. Which sign is right now?');
          choose(
            ui,
            s,
            ['<', '>'].map(function (c) {
              return [
                num(now[0]) + ' ' + c + ' ' + num(now[1]),
                c === sign(now)
                  ? ''
                  : num(Math.min(now[0], now[1])) +
                    ' stands further left, so it is the smaller number.',
              ];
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
  return {
    pictures: Object.assign(
      { table: Lab.table },
      typeof Algebra === 'undefined' ? {} : Algebra.pictures,
      typeof Intervals === 'undefined' ? {} : Intervals.pictures,
    ),
    scaleStep: scaleStep,
    shareStep: shareStep,
    flipStep: flipStep,
  };
})();
