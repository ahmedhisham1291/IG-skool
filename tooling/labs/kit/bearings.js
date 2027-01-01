/* The map part of the plain lab kit (docs/adr/0156): north arrows, bearings and lines drawn to scale. All
   places are in centimetres of the drawing, x to the east and y to the north. Marker "lab-kit: with bearings". */
var Bearings = (function () {
  'use strict';
  var C = Lab.C;
  var word = Lab.word;
  var num = Lab.num;
  var PALE = '#9aa7ba';

  function f1(n) {
    return Math.round(n * 10) / 10;
  }
  function tidy(n) {
    return Number(n.toPrecision(10));
  }
  /** Three figures: 70 is 070°. */
  function three(b) {
    return String(b).padStart(3, '0') + '°';
  }
  function go(p, bearing, cm) {
    var a = (bearing * Math.PI) / 180;
    return [p[0] + Math.sin(a) * cm, p[1] + Math.cos(a) * cm];
  }
  function turn(b) {
    return (b + 360) % 360;
  }
  function start(d, value) {
    return function () {
      return { at: 0, v: d.map(value) };
    };
  }
  function head(ui, s, d, ok, name) {
    ui.pick(d.length, s.at, ok, name, function (k) {
      s.at = k;
    });
    ui.task('Your task', d[s.at].q);
  }
  /** A paper with a scale: places in cm to places on the screen. */
  function paper(box, high) {
    var u = Math.min(300 / (box[2] - box[0]), (high || 210) / (box[3] - box[1]));
    var left = (360 - u * (box[2] - box[0])) / 2;
    var p = {
      u: u,
      h: f1(u * (box[3] - box[1]) + 28),
      at: function (q) {
        return [f1(left + (q[0] - box[0]) * u), f1(14 + (box[3] - q[1]) * u)];
      },
    };
    p.line = function (a, b, color, more) {
      var A = p.at(a);
      var B = p.at(b);
      return (
        '<path d="M' +
        A.join(' ') +
        'L' +
        B.join(' ') +
        '" stroke="' +
        color +
        '" stroke-width="2" fill="none"' +
        (more || '') +
        '/>'
      );
    };
    p.dot = function (a, color) {
      var A = p.at(a);
      return (
        '<circle cx="' + A[0] + '" cy="' + A[1] + '" r="4.5" fill="' + (color || C.ink) + '"/>'
      );
    };
    p.north = function (a, left) {
      var A = p.at(a);
      return (
        '<path d="M' +
        A.join(' ') +
        'v-46m-5 8l5 -8l5 8" stroke="' +
        PALE +
        '" stroke-width="1.6" fill="none"/>' +
        word(A[0] + (left ? -11 : 11), A[1] - 38, 'N', C.mute, 12)
      );
    };
    // The turn from one bearing clockwise to another, with its words outside.
    p.arc = function (a, from, to, words, color, r) {
      var A = p.at(a);
      var R = r || 24;
      var on = function (b, far) {
        var t = (b * Math.PI) / 180;
        return [f1(A[0] + Math.sin(t) * far), f1(A[1] - Math.cos(t) * far)];
      };
      if (to === from) return '';
      var mid = on((from + to) / 2, R + 17);
      return (
        '<path d="M' +
        on(from, R).join(' ') +
        'A' +
        R +
        ' ' +
        R +
        ' 0 ' +
        (to - from > 180 ? 1 : 0) +
        ' 1 ' +
        on(to, R).join(' ') +
        '" stroke="' +
        (color || C.gold) +
        '" stroke-width="2.4" fill="none"/>' +
        word(mid[0], mid[1] + 5, words, C.deep, 14)
      );
    };
    p.name = function (a, words, side) {
      var A = p.at(a);
      var D = {
        left: [-10, 6, 'end'],
        right: [10, 6, 'start'],
        below: [0, 20, 'middle'],
        above: [0, -10, 'middle'],
        // Outside of the arc of a turn.
        far: [32, -14, 'start'],
      }[side || 'below'];
      return word(A[0] + D[0], A[1] + D[1], words, C.ink, 15, D[2]);
    };
    return p;
  }
  /**
   * A map: { box: [west, south, east, north], places: { A: [x, y, side of the name] }, north: [names], lines:
   * [[from, to, words, 'dash']], rays: [[from, bearing, cm]], arcs: [[place, from, to, words, radius]] }.
   */
  function map(o) {
    var p = paper(o.box, o.high);
    var m = '';
    (o.north || []).forEach(function (n) {
      var turns = (o.arcs || []).some(function (a) {
        return a[0] === n && a[1] === 0;
      });
      m += p.north(o.places[n], turns);
    });
    (o.lines || []).forEach(function (l) {
      var a = o.places[l[0]];
      var b = o.places[l[1]];
      m += p.line(a, b, C.blue, l[3] ? ' stroke-dasharray="6 5"' : '');
      if (l[2]) {
        var A = p.at(a);
        var B = p.at(b);
        var far = Math.hypot(B[0] - A[0], B[1] - A[1]);
        m += word(
          f1((A[0] + B[0]) / 2 + ((B[1] - A[1]) / far) * 18),
          f1((A[1] + B[1]) / 2 - ((B[0] - A[0]) / far) * 18 + 5),
          l[2],
          C.blue,
          14,
        );
      }
    });
    (o.rays || []).forEach(function (r) {
      m += p.line(o.places[r[0]], go(o.places[r[0]], r[1], r[2]), C.blue);
    });
    (o.arcs || []).forEach(function (a) {
      m += p.arc(o.places[a[0]], a[1], a[2], a[3], C.gold, a[4]);
    });
    Object.keys(o.places).forEach(function (n) {
      m += p.dot(o.places[n]) + p.name(o.places[n], n, o.places[n][2]);
    });
    return { m: m, h: p.h };
  }

  /**
   * Turn and draw: tasks [{ q, box, from: [x, y], name, scale: how much 1 cm is, unit, bearing, cm, ok }]. The line
   * starts at north with 1 cm.
   */
  function drawStep(base, d) {
    return Object.assign(
      {
        start: start(d, function () {
          return { b: 0, cm: 1 };
        }),
        draw: function (ui, s) {
          var t = d[s.at];
          var v = s.v[s.at];
          var ok = function (k) {
            return s.v[k].b === d[k].bearing && s.v[k].cm === d[k].cm;
          };
          head(ui, s, d, ok, 'Journey');
          ui.eq(
            num(v.cm) + ' cm = ' + num(tidy(v.cm * t.scale)) + ' ' + t.unit + '\non ' + three(v.b),
          );
          var p = paper(t.box, 180);
          var end = go(t.from, v.b, v.cm);
          var m =
            p.north(t.from, true) +
            p.arc(t.from, 0, v.b, three(v.b)) +
            p.line(t.from, end, ok(s.at) ? C.green : C.blue);
          for (var i = 1; i <= v.cm; i += 1)
            m += p.dot(go(t.from, v.b, i), i === v.cm ? C.blue : PALE);
          m += p.dot(t.from) + p.name(t.from, t.name, v.b > 180 ? 'far' : 'left');
          ui.scene(
            p.h,
            m,
            'A line of ' + v.cm + ' centimetres on a bearing of ' + v.b + ' degrees',
          );
          if (ok(s.at)) return Lab.finish(ui, s, d.length, ok, t.ok, 'journey');
          turner(ui, v, 'b', 'Turn');
          ui.mover(
            [
              ['−1', '1 cm shorter', more(v, -1), v.cm <= 1],
              ['+1', '1 cm longer', more(v, 1), v.cm >= t.most],
            ],
            num(v.cm) + ' cm',
          );
          return undefined;
        },
      },
      base,
    );
  }
  function more(v, n) {
    return function () {
      v.cm += n;
    };
  }
  /** Buttons that turn a line: 30 and 5 or 10 degrees each way. */
  function turner(ui, v, key, words, small) {
    var by = function (n) {
      return function () {
        v[key] = turn(v[key] + n);
      };
    };
    var k = small || 5;
    ui.mover(
      [
        ['−30', words + ' back 30 degrees', by(-30)],
        ['−' + k, words + ' back ' + k + ' degrees', by(-k)],
        ['+' + k, words + ' ' + k + ' degrees more', by(k)],
        ['+30', words + ' 30 degrees more', by(30)],
      ],
      words,
    );
  }

  /**
   * Turn a line until it points to the other place: tasks [{ q, box, from: [x, y], names: [first, second], bearing,
   * cm, back: true for the way back, ok }]. The second place lies on the bearing from the first. With back, the
   * child stands at the second place and the bearing from the first one is shown.
   */
  function aimStep(base, d) {
    var want = function (t) {
      return t.back ? turn(t.bearing - 180) : t.bearing;
    };
    return Object.assign(
      {
        start: start(d, function () {
          return { b: 0 };
        }),
        draw: function (ui, s) {
          var t = d[s.at];
          var v = s.v[s.at];
          var ok = function (k) {
            return s.v[k].b === want(d[k]);
          };
          head(ui, s, d, ok, 'Line');
          var far = go(t.from, t.bearing, t.cm);
          var here = t.back ? far : t.from;
          var names = t.back ? [t.names[1], t.names[0]] : t.names;
          ui.eq('Bearing of ' + names[1] + ' from ' + names[0] + ': ' + three(v.b));
          var p = paper(t.box, 200);
          var side = t.bearing > 180 ? ['right', 'left'] : ['left', 'right'];
          var m = p.north(here, want(t) <= 180);
          if (t.back)
            m +=
              p.north(t.from, t.bearing <= 180) +
              p.line(t.from, far, PALE) +
              p.arc(t.from, 0, t.bearing, three(t.bearing), PALE);
          m +=
            p.line(here, go(here, v.b, t.cm), ok(s.at) ? C.green : C.blue) +
            p.arc(here, 0, v.b, '', C.gold, 30) +
            p.dot(t.from) +
            p.dot(far) +
            p.name(t.from, t.names[0], t.sides ? t.sides[0] : side[0]) +
            p.name(far, t.names[1], t.sides ? t.sides[1] : side[1]);
          ui.scene(
            p.h,
            m,
            'A line from ' + names[0] + ', turned ' + v.b + ' degrees clockwise from north',
          );
          if (ok(s.at)) return Lab.finish(ui, s, d.length, ok, t.ok, 'line');
          turner(ui, v, 'b', 'Turn');
          return undefined;
        },
      },
      base,
    );
  }

  /** Two places that see one ship: tasks [{ q, box, a: [x, y, side], b, names, want: [bearing, bearing], ok }]. */
  function crossStep(base, d) {
    return Object.assign(
      {
        start: start(d, function () {
          return { a: 0, b: 0 };
        }),
        draw: function (ui, s) {
          var t = d[s.at];
          var v = s.v[s.at];
          var ok = function (k) {
            return s.v[k].a === d[k].want[0] && s.v[k].b === d[k].want[1];
          };
          head(ui, s, d, ok, 'Ship');
          ui.eq(t.names[0] + ': ' + three(v.a) + ' and ' + t.names[1] + ': ' + three(v.b));
          var p = paper(t.box);
          var m =
            '<clipPath id="map"><rect x="0" y="0" width="360" height="' +
            p.h +
            '"/></clipPath><g clip-path="url(#map)">';
          [
            [t.a, v.a, t.want[0]],
            [t.b, v.b, t.want[1]],
          ].forEach(function (x) {
            m +=
              p.north(x[0], true) +
              p.line(x[0], go(x[0], x[1], 30), x[1] === x[2] ? C.green : C.blue) +
              p.arc(x[0], 0, x[1], '');
          });
          m +=
            '</g>' +
            p.dot(t.a) +
            p.dot(t.b) +
            p.name(t.a, t.names[0], t.a[2]) +
            p.name(t.b, t.names[1], t.b[2]);
          if (ok(s.at)) m += p.dot(t.ship, C.red) + p.name(t.ship, 'Ship', t.ship[2] || 'above');
          ui.scene(p.h, m, 'Two places and the lines on which each one sees the ship');
          if (ok(s.at)) return Lab.finish(ui, s, d.length, ok, t.ok, 'ship');
          turner(ui, v, 'a', t.names[0], 10);
          turner(ui, v, 'b', t.names[1], 10);
          return undefined;
        },
      },
      base,
    );
  }

  /** The straight way back: tasks [{ q, box, from, legs: [[bearing, cm]], home: [bearing, cm], scale, unit, ok }]. */
  function homeStep(base, d) {
    return Object.assign(
      {
        start: start(d, function () {
          return { b: 0, cm: 3 };
        }),
        draw: function (ui, s) {
          var t = d[s.at];
          var v = s.v[s.at];
          var ok = function (k) {
            return s.v[k].b === d[k].home[0] && s.v[k].cm === d[k].home[1];
          };
          head(ui, s, d, ok, 'Journey');
          ui.eq(
            three(v.b) + ', ' + num(v.cm) + ' cm = ' + num(tidy(v.cm * t.scale)) + ' ' + t.unit,
          );
          var p = paper(t.box);
          var here = t.from;
          var m = '';
          t.legs.forEach(function (l) {
            var next = go(here, l[0], l[1]);
            m += p.line(here, next, C.ink);
            if (here !== t.from) m += p.dot(here);
            here = next;
          });
          m +=
            p.north(here, true) +
            p.arc(here, 0, v.b, three(v.b)) +
            p.line(here, go(here, v.b, v.cm), ok(s.at) ? C.green : C.blue);
          m +=
            p.dot(t.from) +
            p.dot(here, C.blue) +
            p.name(t.from, 'Start', t.sides[0]) +
            p.name(here, 'End', t.sides[1]);
          ui.scene(p.h, m, 'A journey and a line from its end');
          if (ok(s.at)) return Lab.finish(ui, s, d.length, ok, t.ok, 'journey');
          turner(ui, v, 'b', 'Turn', 10);
          ui.mover(
            [
              ['−1', '1 cm shorter', more(v, -1), v.cm <= 1],
              ['+1', '1 cm longer', more(v, 1), v.cm >= 10],
            ],
            num(v.cm) + ' cm',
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
      map: function (ui, a) {
        var p = map(a[0]);
        ui.scene(p.h, p.m, 'A map with places and bearings');
      },
    },
    go: go,
    drawStep: drawStep,
    aimStep: aimStep,
    crossStep: crossStep,
    homeStep: homeStep,
  };
})();
