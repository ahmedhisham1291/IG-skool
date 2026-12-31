/* The algebra part of the plain lab kit (docs/adr/0156): number machines, bars for an equation, boxes
   for a bracket, terms to collect. Marker "lab-kit: with algebra". */
var Algebra = (function () {
  'use strict';
  var C = Lab.C;
  var num = Lab.num;
  var FILL = { blue: '#cfe2f3', gold: '#f0dfba', green: '#c9eadd', white: '#ffffff' };

  /** The words of a drawing: there the stars of an italic letter are left out. */
  function word(x, y, t, colour, size, anchor) {
    return Lab.word(x, y, String(t).replace(/\*/g, ''), colour, size, anchor);
  }
  function f1(n) {
    return Math.round(n * 10) / 10;
  }
  function box(x, y, w, h, fill, line, dash) {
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
      fill +
      '" stroke="' +
      (line || C.ink) +
      '" stroke-width="1.5"' +
      (dash ? ' stroke-dasharray="5 4"' : '') +
      '/>'
    );
  }
  function arrow(x1, x2, y, colour) {
    var k = x2 >= x1 ? -1 : 1;
    return (
      '<path d="M' +
      f1(x1) +
      ' ' +
      y +
      'H' +
      f1(x2) +
      'M' +
      f1(x2 + k * 7) +
      ' ' +
      (y - 5) +
      'L' +
      f1(x2) +
      ' ' +
      y +
      'L' +
      f1(x2 + k * 7) +
      ' ' +
      (y + 5) +
      '" fill="none" stroke="' +
      colour +
      '" stroke-width="2.4" stroke-linecap="round"/>'
    );
  }
  /** 3x + 4 from its numbers; `d` divides the letter: x over 2. */
  function linear(m, b, letter, d) {
    var x = (Math.abs(m) === 1 ? '' : num(Math.abs(m))) + '*' + letter + '*';
    if (d && d !== 1) x = '[[' + x + '/' + d + ']]';
    if (m === 0) return num(b);
    return (m < 0 ? '−' : '') + x + (b ? (b < 0 ? ' − ' : ' + ') + num(Math.abs(b)) : '');
  }
  function start(d, value) {
    return function () {
      return { at: 0, v: d.map(value), bad: null };
    };
  }
  function head(ui, s, d, ok, name, small) {
    ui.pick(d.length, s.at, ok, name, function (k) {
      s.at = k;
      s.bad = null;
    });
    ui.task(small || 'Your task', d[s.at].q);
  }
  /** Tiles where one is right: tiles [[words, reason]], the right one has the reason ''. */
  function choose(ui, s, tiles, right, wide) {
    ui.board(
      tiles.map(function (t, i) {
        return {
          t: t[0],
          cls: 'word' + (s.bad === i ? ' bad' : ''),
          tap: function () {
            if (t[1]) s.bad = i;
            else {
              s.bad = null;
              right(i);
            }
          },
        };
      }),
      wide || tiles.length,
      'act',
    );
    if (s.bad !== null) ui.say(tiles[s.bad][1], 'bad');
  }

  /* ---- Drawings ---- */
  /** A flat shape with words: { pts, text, cuts: dashed lines, high }: real lengths, y up. */
  function figure(o) {
    var xs = o.pts.map(function (p) {
      return p[0];
    });
    var ys = o.pts.map(function (p) {
      return p[1];
    });
    var w = Math.max.apply(null, xs);
    var h = Math.max.apply(null, ys);
    var u = Math.min(190 / w, (o.high || 110) / h);
    var X = function (x) {
      return f1(180 - (w * u) / 2 + x * u);
    };
    var Y = function (y) {
      return f1(26 + (h - y) * u);
    };
    var m =
      '<polygon points="' +
      o.pts
        .map(function (p) {
          return X(p[0]) + ',' + Y(p[1]);
        })
        .join(' ') +
      '" fill="' +
      FILL.blue +
      '" stroke="' +
      C.ink +
      '" stroke-width="1.8" stroke-linejoin="round"/>';
    (o.cuts || []).forEach(function (c) {
      m +=
        '<path d="M' +
        X(c[0]) +
        ' ' +
        Y(c[1]) +
        'L' +
        X(c[2]) +
        ' ' +
        Y(c[3]) +
        '" stroke="' +
        C.ink +
        '" stroke-width="1.4" stroke-dasharray="5 4"/>';
    });
    (o.text || []).forEach(function (t) {
      var p = o.pts.length;
      // [side, words]: written outside the middle of that side; [x, y, words] anywhere.
      if (typeof t[1] === 'string') {
        var a = o.pts[t[0]];
        var b = o.pts[(t[0] + 1) % p];
        var dx = b[0] - a[0];
        var dy = b[1] - a[1];
        var l = Math.sqrt(dx * dx + dy * dy);
        var flat = Math.abs(dx) > Math.abs(dy) * 2;
        m += word(
          f1(X((a[0] + b[0]) / 2) + (flat ? 0 : (dy / l) * 10)),
          f1(Y((a[1] + b[1]) / 2) + (flat ? (dx > 0 ? 20 : -9) : (dx / l) * 10 + 5)),
          t[1],
          t[2] ? C[t[2]] : C.blue,
          15,
          flat ? 'middle' : dy > 0 ? 'start' : 'end',
        );
      } else m += word(X(t[0]), Y(t[1]) + 5, t[2], t[3] ? C[t[3]] : C.deep, 15);
    });
    return { m: m, h: Math.round(54 + h * u) };
  }
  /** A bracket in boxes: { side, top: [], in: [] }; a missing word is shown as "?". */
  function boxes(o, ask) {
    var n = o.top.length;
    var w = n > 2 ? 84 : 110;
    var x0 = 180 - (w * n) / 2 + 26;
    var m = '';
    var put = function (x, y, t, colour, name) {
      if (name === ask) m += box(x - 30, y - 24, 60, 34, '#fff', C.blue, true);
      m += word(
        x,
        y,
        t === null ? (name === ask ? '?' : '') : t,
        name === ask ? C.blue : colour,
        20,
      );
    };
    o.top.forEach(function (t, i) {
      m += box(x0 + i * w, 44, w, 66, i % 2 ? FILL.gold : FILL.blue);
    });
    o.top.forEach(function (t, i) {
      put(x0 + i * w + w / 2, 30, t, C.ink, 'top' + i);
      put(x0 + i * w + w / 2, 84, o.in[i], C.ink, 'in' + i);
    });
    put(x0 - 38, 84, o.side, C.ink, 'side');
    return { m: m, h: 118 };
  }
  var pictures = {
    table: Lab.table,
    figure: function (ui, a) {
      var c = figure(a[0]);
      ui.scene(c.h, c.m, 'Shape with its lengths');
    },
    boxes: function (ui, a) {
      var c = boxes(a[0], null);
      ui.scene(c.h, c.m, 'A bracket in boxes');
    },
  };

  /* ---- Steps ---- */
  /**
   * Words into a machine: tasks [{ q, letter, ops: [words], way: [the right ones in order], see: [the
   * expression after each], no: { op: reason }, ok }].
   */
  function chainStep(base, d) {
    return Object.assign(
      {
        start: start(d, function () {
          return 0;
        }),
        draw: function (ui, s) {
          var t = d[s.at];
          var n = s.v[s.at];
          var ok = function (k) {
            return s.v[k] === d[k].way.length;
          };
          head(
            ui,
            s,
            d,
            ok,
            'Sentence',
            t.way.length > 1 ? 'Tap the steps in their order' : 'Tap the right step',
          );
          ui.eq(n ? t.see[n - 1] : '*' + t.letter + '*');
          var many = t.way.length;
          var wide = many > 2 ? 52 : 70;
          var step = 292 / (many + 0.5);
          var m = word(26, 44, t.letter, C.ink, 20);
          t.way.forEach(function (o, i) {
            var x = 44 + i * step;
            var on = i < n;
            m += arrow(x, x + step - wide - 8, 38, on ? C.ink : '#b6c0ce');
            m += box(
              x + step - 74,
              18,
              70,
              40,
              on ? FILL.gold : '#fff',
              on ? C.ink : '#9aa7ba',
              !on,
            );
            m += word(x + step - 4 - wide / 2, 44, on ? t.ops[o] : '?', on ? C.ink : C.mute, 18);
          });
          m += arrow(44 + many * step, 344, 38, ok(s.at) ? C.ink : '#b6c0ce');
          ui.scene(70, m, 'Machine with ' + n + ' of ' + many + ' steps');
          if (ok(s.at)) return Lab.finish(ui, s, d.length, ok, t.ok, 'sentence');
          choose(
            ui,
            s,
            t.ops.map(function (o, i) {
              return [
                o,
                i === t.way[n]
                  ? ''
                  : t.way.indexOf(i) >= 0
                    ? t.way.indexOf(i) < n
                      ? o + ' is done already.'
                      : 'That comes later. Read again: what happens first?'
                    : t.no[o],
              ];
            }),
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

  /** Change the letter: tasks [{ q, letter, a, p, b, from, to, start, want, neg, ok }]: value a × x^p + b. */
  function valueStep(base, d) {
    return Object.assign(
      {
        start: start(d, function (t) {
          return t.start;
        }),
        draw: function (ui, s) {
          var t = d[s.at];
          var x = s.v[s.at];
          var first = function (k, v) {
            return d[k].a * Math.pow(v, d[k].p || 1);
          };
          var ok = function (k) {
            return first(k, s.v[k]) + d[k].b === d[k].want && (!d[k].neg || s.v[k] < 0);
          };
          head(ui, s, d, ok, 'Expression');
          var p = first(s.at, x);
          var all = p + t.b;
          var tail = (t.b < 0 ? ' − ' : ' + ') + num(Math.abs(t.b));
          var by = (x < 0 ? '(' + num(x) + ')' : num(x)) + (t.p === 2 ? '²' : '');
          ui.eq((t.a === 1 ? '' : num(t.a) + ' × ') + by + tail + ' = ' + num(all));
          var X = function (v) {
            return 24 + ((v - t.from) / (t.to - t.from)) * 312;
          };
          var m = '<path d="M16 92H344" stroke="' + C.ink + '" stroke-width="1.6"/>';
          for (var v = t.from; v <= t.to; v += t.by || 1)
            m +=
              '<path d="M' +
              f1(X(v)) +
              ' 88v8" stroke="' +
              C.ink +
              '" stroke-width="1.4"/>' +
              word(f1(X(v)), 114, num(v), C.mute, 12);
          if (p) m += arrow(X(0), X(p), 70, C.blue);
          m += arrow(X(p), X(all), 42, C.deep);
          m += word(f1((X(0) + X(p)) / 2), 62, p ? num(p) : '', C.blue, 14);
          m += word(f1((X(p) + X(all)) / 2), 33, tail.replace(/ /g, ''), C.deep, 14);
          m += '<circle cx="' + f1(X(all)) + '" cy="92" r="5" fill="' + C.green + '"/>';
          ui.scene(122, m, 'Number line from 0 to ' + num(p) + ' and on to ' + num(all));
          if (ok(s.at)) return Lab.finish(ui, s, d.length, ok, t.ok, 'expression');
          var go = function (k) {
            return function () {
              s.v[s.at] += k;
            };
          };
          var lo = first(s.at, x - 1) + t.b;
          var hi = first(s.at, x + 1) + t.b;
          var out = function (n, q) {
            return n < t.from || n > t.to || q < t.from || q > t.to;
          };
          ui.mover(
            [
              ['−', t.letter + ' 1 less', go(-1), out(lo, lo - t.b)],
              ['+', t.letter + ' 1 more', go(1), out(hi, hi - t.b)],
            ],
            '*' + t.letter + '* = ' + num(x),
          );
          return undefined;
        },
      },
      base,
    );
  }

  /** A fixed part and a part for each: tasks [{ q, fix, per, each, start, want, letter, unit, max, ok }]. */
  function billStep(base, d) {
    return Object.assign(
      {
        start: start(d, function (t) {
          return t.start;
        }),
        draw: function (ui, s) {
          var t = d[s.at];
          var n = s.v[s.at];
          var ok = function (k) {
            return s.v[k] === d[k].want;
          };
          head(ui, s, d, ok, 'Bill');
          var all = t.fix + n * t.per;
          ui.eq(num(n) + ' × ' + t.per + ' + ' + t.fix + ' = ' + num(all) + ' ' + t.unit);
          var u = 330 / (t.fix + t.max * t.per);
          var m =
            box(15, 22, t.fix * u, 40, FILL.gold) +
            word(15 + (t.fix * u) / 2, 48, t.fix, C.ink, 15);
          for (var i = 0; i < n; i += 1)
            m +=
              box(15 + (t.fix + i * t.per) * u, 22, t.per * u, 40, FILL.blue) +
              word(15 + (t.fix + (i + 0.5) * t.per) * u, 48, t.per, C.ink, 15);
          m += word(15, 14, 'always', C.deep, 13, 'start');
          if (n)
            m += word(15 + (t.fix + (n * t.per) / 2) * u, 78, 'for each ' + t.each, C.blue, 13);
          ui.scene(84, m, 'A bar: ' + t.fix + ' and ' + n + ' times ' + t.per);
          if (ok(s.at)) return Lab.finish(ui, s, d.length, ok, t.ok, 'bill');
          var go = function (k) {
            return function () {
              s.v[s.at] += k;
            };
          };
          ui.mover(
            [
              ['−', '1 ' + t.each + ' less', go(-1), n === 0],
              ['+', '1 ' + t.each + ' more', go(1), n === t.max],
            ],
            '*' + t.letter + '* = ' + n,
          );
          return undefined;
        },
      },
      base,
    );
  }

  /** Choose each next move: tasks [{ q, lines: [...], moves: [[[words, reason]]] one list for each line, ok }]. */
  function moveStep(base, d) {
    return Object.assign(
      {
        start: start(d, function () {
          return 0;
        }),
        draw: function (ui, s) {
          var t = d[s.at];
          var n = s.v[s.at];
          var ok = function (k) {
            return s.v[k] === d[k].moves.length;
          };
          head(ui, s, d, ok, 'Task');
          ui.eq(t.lines.slice(0, n + 1).join('\n'));
          if (ok(s.at)) return Lab.finish(ui, s, d.length, ok, t.ok, 'task');
          choose(ui, s, t.moves[n], function () {
            s.v[s.at] += 1;
          });
          return undefined;
        },
      },
      base,
    );
  }

  /**
   * Fill the boxes of a bracket: tasks [{ q, eq: [before, after], side, top, in, asks: [[place, tiles]], ok }];
   * place: side, top0, in0 ...; tiles as in `choose`.
   */
  function boxStep(base, d) {
    return Object.assign(
      {
        start: start(d, function () {
          return 0;
        }),
        draw: function (ui, s) {
          var t = d[s.at];
          var n = s.v[s.at];
          var ok = function (k) {
            return s.v[k] === d[k].asks.length;
          };
          head(ui, s, d, ok, 'Bracket');
          ui.eq(t.eq[ok(s.at) ? 1 : 0]);
          var o = { side: t.side, top: t.top.slice(), in: t.in.slice() };
          t.asks.slice(n).forEach(function (a) {
            if (a[0] === 'side') o.side = null;
            else o[a[0].slice(0, -1)][Number(a[0].slice(-1))] = null;
          });
          var c = boxes(o, ok(s.at) ? null : t.asks[n][0]);
          ui.scene(c.h, c.m, 'A bracket in boxes, ' + (t.asks.length - n) + ' boxes to fill');
          if (ok(s.at)) return Lab.finish(ui, s, d.length, ok, t.ok, 'bracket');
          choose(ui, s, t.asks[n][1], function () {
            s.v[s.at] += 1;
          });
          return undefined;
        },
      },
      base,
    );
  }

  /** Put like terms together: tasks [{ q, terms: [[kind, number]], ok }]; kind is '' for a plain number. */
  function collectStep(base, d) {
    function term(t, first) {
      var a = Math.abs(t[1]);
      var x = t[0] ? (a === 1 ? '' : num(a)) + t[0] : num(a);
      return (t[1] < 0 ? (first ? '−' : '− ') : first ? '' : '+ ') + x;
    }
    return Object.assign(
      {
        start: function () {
          return {
            at: 0,
            v: d.map(function (t) {
              return t.terms.map(function (x) {
                return x.slice();
              });
            }),
            on: null,
            bad: null,
          };
        },
        draw: function (ui, s) {
          var t = d[s.at];
          var list = s.v[s.at];
          var ok = function (k) {
            var kinds = s.v[k].map(function (x) {
              return x[0];
            });
            return kinds.every(function (x, i) {
              return kinds.indexOf(x) === i;
            });
          };
          ui.pick(d.length, s.at, ok, 'Sum', function (k) {
            s.at = k;
            s.on = null;
            s.bad = null;
          });
          ui.task('Your task', t.q);
          ui.eq(
            list
              .map(function (x, i) {
                return term(x, i === 0);
              })
              .join(' '),
          );
          if (ok(s.at)) return Lab.finish(ui, s, d.length, ok, t.ok, 'sum');
          ui.board(
            list.map(function (x, i) {
              return {
                t: term(x, i === 0),
                label:
                  'Term ' +
                  term(x, i === 0)
                    .replace(/\*/g, '')
                    .replace(/\^\{(\d+)\}/g, ' to the power $1'),
                on: s.on === i,
                cls: s.bad === i ? 'bad' : '',
                tap: function () {
                  s.bad = null;
                  if (s.on === null) s.on = i;
                  else if (s.on === i) s.on = null;
                  else if (list[s.on][0] !== x[0]) {
                    s.bad = i;
                  } else {
                    var a = Math.min(s.on, i);
                    var b = Math.max(s.on, i);
                    list[a][1] += list[b][1];
                    list.splice(b, 1);
                    s.on = null;
                  }
                },
              };
            }),
            2,
          );
          if (s.bad !== null) {
            ui.say(
              term(list[s.on], true) +
                ' and ' +
                term(list[s.bad], true) +
                ' are not alike. They stay apart.',
              'bad',
            );
            s.on = null;
            s.bad = null;
          } else ui.say(s.on === null ? 'Tap a term.' : 'Now tap a term of the same kind.', '');
          return undefined;
        },
      },
      base,
    );
  }

  /** Two bars of the same length: tasks [{ q, letter, m, d, b, r, ops: [[words, kind, number]], ok }]: m x over d, + b = r. */
  function balanceStep(base, d) {
    return Object.assign(
      {
        start: start(d, function (t) {
          return { m: t.m, d: t.d || 1, b: t.b, r: t.r };
        }),
        draw: function (ui, s) {
          var t = d[s.at];
          var e = s.v[s.at];
          var ok = function (k) {
            return s.v[k].m === 1 && s.v[k].d === 1 && s.v[k].b === 0;
          };
          head(ui, s, d, ok, 'Equation');
          ui.eq(linear(e.m, e.b, t.letter, e.d) + ' = ' + num(e.r));
          var x = ((e.r - e.b) * e.d) / e.m;
          var one = x / e.d;
          var long = Math.max(e.r, e.r - e.b);
          var u = 320 / long;
          var m = '';
          for (var i = 0; i < e.m; i += 1)
            m +=
              box(20 + i * one * u, 12, one * u, 40, FILL.blue) +
              word(
                20 + (i + 0.5) * one * u,
                38,
                t.letter + (e.d > 1 ? ' ÷ ' + e.d : ''),
                C.ink,
                17,
              );
          if (e.b > 0)
            m +=
              box(20 + e.m * one * u, 12, e.b * u, 40, FILL.gold) +
              word(20 + (e.m * one + e.b / 2) * u, 38, e.b, C.ink, 17);
          if (e.b < 0)
            m +=
              box(20 + e.r * u, 60, -e.b * u, 40, '#fff', C.red, true) +
              word(20 + (e.r - e.b / 2) * u, 86, '−' + -e.b, C.red, 15);
          m +=
            box(20, 60, e.r * u, 40, FILL.green) +
            word(20 + (e.r * u) / 2, 86, num(e.r), C.ink, 17);
          ui.scene(110, m, 'Two bars that show the equation');
          if (ok(s.at)) return Lab.finish(ui, s, d.length, ok, t.ok, 'equation');
          choose(
            ui,
            s,
            t.ops.map(function (o) {
              var why = '';
              if (o[1] === 'add') {
                if (!e.b) why = 'There is no number to add or take away on this side any more.';
                else if (e.b + o[2] !== 0)
                  why =
                    'Then you have ' +
                    linear(e.m, e.b + o[2], t.letter, e.d) +
                    ' = ' +
                    num(e.r + o[2]) +
                    '. True, but *' +
                    t.letter +
                    '* is not alone.';
              } else if (e.b) why = 'The ' + num(Math.abs(e.b)) + ' came last, so undo it first.';
              else if ((o[1] === 'div' ? e.m : e.d) !== o[2])
                why =
                  e.d > 1
                    ? '*' + t.letter + '* was divided. What undoes that?'
                    : linear(e.m, 0, t.letter) +
                      ' means ' +
                      e.m +
                      ' × *' +
                      t.letter +
                      '*. What undoes that?';
              return [o[0], why, o];
            }),
            function (i) {
              var o = t.ops[i];
              if (o[1] === 'add') {
                e.b += o[2];
                e.r += o[2];
              } else if (o[1] === 'div') {
                e.m = 1;
                e.r /= o[2];
              } else {
                e.d = 1;
                e.r *= o[2];
              }
            },
          );
          return undefined;
        },
      },
      base,
    );
  }

  /** Go round a shape: tasks [{ q, pts, sides: [[words, m, b]], letter, then: words, ok }]: tap every side. */
  function roundStep(base, d) {
    return Object.assign(
      {
        start: start(d, function () {
          return [];
        }),
        draw: function (ui, s) {
          var t = d[s.at];
          var on = s.v[s.at];
          var ok = function (k) {
            return s.v[k].length === d[k].sides.length;
          };
          head(ui, s, d, ok, 'Shape');
          var m = 0;
          var b = 0;
          on.forEach(function (i) {
            m += t.sides[i][1];
            b += t.sides[i][2];
          });
          ui.eq(
            on.length ? (ok(s.at) ? t.then : 'So far: ' + linear(m, b, t.letter)) : 'So far: 0',
          );
          var c = figure({
            pts: t.pts,
            text: t.sides.map(function (x, i) {
              return [i, x[0], on.indexOf(i) >= 0 ? 'green' : 'blue'];
            }),
          });
          ui.scene(c.h, c.m, 'Shape, ' + on.length + ' of ' + t.sides.length + ' sides added');
          if (ok(s.at)) return Lab.finish(ui, s, d.length, ok, t.ok, 'shape');
          ui.board(
            t.sides.map(function (x, i) {
              return {
                t: ['Bottom', 'Right', 'Top', 'Left'][t.sides.length === 3 && i === 2 ? 3 : i],
                label: 'Add side ' + (i + 1),
                on: on.indexOf(i) >= 0,
                cls: 'word',
                tap: function () {
                  if (on.indexOf(i) < 0) on.push(i);
                },
              };
            }),
            t.sides.length,
            'act',
          );
          return undefined;
        },
      },
      base,
    );
  }
  return {
    pictures: pictures,
    chainStep: chainStep,
    valueStep: valueStep,
    billStep: billStep,
    moveStep: moveStep,
    boxStep: boxStep,
    collectStep: collectStep,
    balanceStep: balanceStep,
    roundStep: roundStep,
  };
})();
