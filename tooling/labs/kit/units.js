/* The unit part of the plain lab kit (docs/adr/0156): a ladder of prefixes, every rung 1000 times the
   one below. Marker "lab-kit: with units". */
var Units = (function () {
  'use strict';
  var C = Lab.C;
  var word = Lab.word;
  var RUNGS = [
    ['T', 'tera', 12],
    ['G', 'giga', 9],
    ['M', 'mega', 6],
    ['k', 'kilo', 3],
    ['', '', 0],
    ['m', 'milli', -3],
    ['µ', 'micro', -6],
    ['n', 'nano', -9],
  ];
  /** A number written out, in groups of three, from whole digits and a power of ten: 36 × 10^5. */
  function long(digits, power) {
    var s = String(digits);
    if (power >= 0) s += '0'.repeat(power);
    else {
      s = s.padStart(1 - power, '0');
      s = s.slice(0, power) + '.' + s.slice(power);
      s = s.replace(/\.?0+$/, '');
    }
    var p = s.split('.');
    p[0] = p[0].replace(/\B(?=(\d{3})+(?!\d))/g, '\u2009');
    if (p[1]) p[1] = p[1].replace(/(\d{3})(?=\d)/g, '$1\u2009');
    return p.join('.');
  }
  /**
   * Go up and down the ladder: tasks [{ q, digits, power, from, want, unit, name, ok }]: the amount is
   * digits × 10^power of the unit on rung `from`; done on rung `want`. one: how the first power is said.
   */
  function ladderStep(base, d) {
    return Object.assign(
      {
        start: function () {
          return {
            at: 0,
            v: d.map(function (t) {
              return t.from;
            }),
          };
        },
        draw: function (ui, s) {
          var t = d[s.at];
          var v = s.v[s.at];
          var ok = function (k) {
            return s.v[k] === d[k].want;
          };
          var rung = RUNGS[v];
          var now = long(t.digits, t.power + RUNGS[t.from][2] - rung[2]);
          ui.pick(d.length, s.at, ok, 'Amount', function (k) {
            s.at = k;
          });
          ui.task('Your task', t.q);
          ui.eq(now + ' ' + rung[0] + t.unit);
          var m = '';
          RUNGS.forEach(function (r, i) {
            var y = 6 + i * 25;
            var here = i === v;
            m +=
              '<rect x="60" y="' +
              y +
              '" width="240" height="25" fill="' +
              (here ? '#cfe2f3' : '#fff') +
              '" stroke="' +
              (here ? C.blue : '#dce2ea') +
              '"/>' +
              word(72, y + 18, r[0] + t.unit, here ? C.blue : C.ink, 15, 'start') +
              word(
                125,
                y + 18,
                r[1] + (r[1] ? t.name : t.name),
                here ? C.blue : C.mute,
                14,
                'start',
              ) +
              word(276, y + 18, r[2] ? '10' : '1', here ? C.blue : C.mute, 14, 'end');
            if (r[2])
              m += word(
                278,
                y + 11,
                (r[2] < 0 ? '−' : '') + Math.abs(r[2]),
                here ? C.blue : C.mute,
                10,
                'start',
              );
          });
          ui.scene(212, m, 'A ladder of units');
          var go = function (k) {
            return function () {
              s.v[s.at] += k;
            };
          };
          ui.mover(
            [
              ['↑', 'Bigger unit', go(-1), v === 0],
              ['↓', 'Smaller unit', go(1), v === RUNGS.length - 1],
            ],
            '1 step = 1000',
          );
          if (ok(s.at)) return Lab.finish(ui, s, d.length, ok, t.ok, 'amount');
          return undefined;
        },
      },
      base,
    );
  }
  return { pictures: { table: Lab.table }, ladderStep: ladderStep, long: long };
})();
