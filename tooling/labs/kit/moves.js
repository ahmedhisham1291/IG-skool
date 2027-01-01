/* Points that the child moves on the grid of the plain lab kit (docs/adr/0156): the image of a shape corner by
   corner, and the middle of a line. Needs the plane part. Marker "lab-kit: with plane moves". */
var Moves = (function () {
  'use strict';
  var C = Lab.C;
  var num = Lab.num;

  function tidy(n) {
    return Number(n.toPrecision(10));
  }
  function same(a, b) {
    return a[0] === b[0] && a[1] === b[1];
  }
  function head(ui, s, d, ok, name) {
    ui.pick(d.length, s.at, ok, name, function (k) {
      s.at = k;
      s.bad = '';
    });
    ui.task('Your task', d[s.at].q);
  }
  /** A way on the grid in words: 3 right, 2 up. */
  function way(a, b) {
    var x = tidy(b[0] - a[0]);
    var y = tidy(b[1] - a[1]);
    return (
      [
        x ? num(Math.abs(x)) + (x > 0 ? ' right' : ' left') : '',
        y ? num(Math.abs(y)) + (y > 0 ? ' up' : ' down') : '',
      ]
        .filter(Boolean)
        .join(', ') || 'no steps'
    );
  }
  /** Four buttons that move the point p inside the box. */
  function arrows(ui, s, p, box, by) {
    var go = function (k, n) {
      return function () {
        p[k] = tidy(p[k] + n);
        s.bad = '';
      };
    };
    ui.mover(
      [
        ['←', 'Left', go(0, -by), p[0] <= box[0]],
        ['→', 'Right', go(0, by), p[0] >= box[2]],
        ['↑', 'Up', go(1, by), p[1] >= box[3]],
        ['↓', 'Down', go(1, -by), p[1] <= box[1]],
      ],
      '',
    );
  }

  /** Why the place q is not the image of the corner p. */
  function reason(t, p, q) {
    var is = function (o) {
      return same(Plane.apply(o, [p])[0], q);
    };
    if (same(p, q)) return 'The point is still at the corner. Move it.';
    if (t[0] === 'move') {
      if (is(['move', t[2], t[1]]))
        return 'The top number is for across, the bottom number for up.';
      if (is(['move', -t[1], t[2]]) || is(['move', t[1], -t[2]]) || is(['move', -t[1], -t[2]]))
        return 'Look at the signs: − means left or down.';
      return 'Count the steps again from the red corner.';
    }
    if (t[0] === 'flip' && t[1] === 'd') {
      if (is(['flip', 'd', -t[2]])) return 'That is the image in the other diagonal line.';
      if (is(['flip', 'x', 0]) || is(['flip', 'y', 0]))
        return 'That is the image in an axis. Here the mirror line is diagonal.';
      return 'Go straight across the red line, and as far again on the other side.';
    }
    if (t[0] === 'flip') {
      var k = t[1] === 'x' ? 1 : 0;
      if (p[k] !== q[k])
        return t[1] === 'x'
          ? 'Go straight across to the red line, not up or down.'
          : 'Go straight up or down to the red line, not across.';
      return 'Count the steps to the red line. Then the same number on the other side.';
    }
    if (t[0] === 'turn') {
      if (is(['turn', 360 - t[1], t[2], t[3]])) return 'That is the other direction.';
      if (t[1] !== 180 && is(['turn', 180, t[2], t[3]])) return 'That is a half turn: too far.';
      if (t[1] === 180 && (is(['turn', 90, t[2], t[3]]) || is(['turn', 270, t[2], t[3]])))
        return 'That is only a quarter turn.';
      return 'Turn the red line about the centre. It keeps its length.';
    }
    if (same([p[0] * t[1], p[1] * t[1]], q))
      return 'That multiplies the coordinates. Count from the centre.';
    if (is(['grow', t[1] + 1, t[2], t[3]]))
      return 'Begin to count at the centre, not at the corner.';
    return 'Multiply both steps from the centre by ' + t[1] + '.';
  }

  /**
   * The image corner by corner: tasks [{ q, box, pts, t: a transformation of the plane part, ask: the numbers of the
   * corners that the child places (all when left out), ok }]. The child moves a point and puts it down.
   */
  function putStep(base, d) {
    var ask = function (t) {
      return (
        t.ask ||
        t.pts.map(function (p, i) {
          return i;
        })
      );
    };
    return Object.assign(
      {
        start: function () {
          return {
            at: 0,
            bad: '',
            v: d.map(function (t) {
              return { n: 0, p: t.pts[ask(t)[0]].slice() };
            }),
          };
        },
        draw: function (ui, s) {
          var t = d[s.at];
          var v = s.v[s.at];
          var list = ask(t);
          var ok = function (k) {
            return s.v[k].n === ask(d[k]).length;
          };
          head(ui, s, d, ok, 'Shape');
          var done = ok(s.at);
          var image = Plane.apply(t.t, t.pts);
          var g = Plane.grid(t.box);
          var m = g.m;
          if (t.t[0] === 'flip') m += g.mirror(t.t[1], t.t[2]);
          if (done) m += g.shape(image, 'ok', '');
          m += g.shape(t.pts, 'a', '');
          list.slice(0, v.n).forEach(function (i) {
            m += g.dot(image[i], '', C.green);
          });
          var c = [t.t[2], t.t[3]];
          var far = t.t[0] === 'turn' || t.t[0] === 'grow';
          if (!done) {
            var from = t.pts[list[v.n]];
            if (far) m += g.line(c, from, C.red) + g.line(c, v.p, C.blue, true);
            m += g.dot(from, '', C.red);
            // At the start the point lies on the red corner: only the corner is drawn.
            if (!same(from, v.p)) m += g.dot(v.p, '', C.blue);
            ui.eq(Plane.pair(from) + ' → ' + Plane.pair(v.p));
          } else ui.eq('Object and image');
          if (far) m += g.cross(c);
          ui.scene(g.h, m, 'A shape on a grid and the point that you move');
          if (done) return Lab.finish(ui, s, d.length, ok, t.ok, 'shape');
          if (far) ui.line('Centre to the red corner: ' + way(c, t.pts[list[v.n]]));
          else ui.line('Where does the red corner go?');
          arrows(ui, s, v.p, t.box, 1);
          ui.act('Put it here', 'wide', function () {
            var p = t.pts[list[v.n]];
            if (!same(v.p, image[list[v.n]])) {
              s.bad = reason(t.t, p, v.p);
              return;
            }
            s.bad = '';
            v.n += 1;
            if (v.n < list.length) v.p = t.pts[list[v.n]].slice();
          });
          if (s.bad) ui.say(s.bad, 'bad');
          return undefined;
        },
      },
      base,
    );
  }

  /**
   * The middle of a line: tasks [{ q, box, a, b: the other end, or m: the middle when the other end is asked, names:
   * [first end, other end], from: where the moving point starts, by: its steps, ok }].
   */
  function halfStep(base, d) {
    return Object.assign(
      {
        start: function () {
          return {
            at: 0,
            bad: '',
            v: d.map(function (t) {
              return t.from.slice();
            }),
          };
        },
        draw: function (ui, s) {
          var t = d[s.at];
          var parts = function (k) {
            var x = d[k];
            return x.m ? [x.a, x.m, s.v[k]] : [x.a, s.v[k], x.b];
          };
          var ok = function (k) {
            var w = parts(k);
            return (
              tidy(w[0][0] + w[2][0]) === 2 * w[1][0] && tidy(w[0][1] + w[2][1]) === 2 * w[1][1]
            );
          };
          head(ui, s, d, ok, 'Line');
          var w = parts(s.at);
          var end = ok(s.at);
          ui.eq((t.m ? t.names[1] : 'M') + ' = ' + Plane.pair(s.v[s.at]));
          var g = Plane.grid(t.box);
          var m = g.m;
          if (end || !t.m) m += g.line(w[0], w[2], '#9aa7ba');
          else m += g.line(w[0], w[1], '#9aa7ba');
          [0, 1].forEach(function (i) {
            var knee = [w[i + 1][0], w[i][1]];
            m +=
              g.line(w[i], knee, i ? C.blue : C.deep) + g.line(knee, w[i + 1], i ? C.blue : C.deep);
          });
          var left = w[0][0] <= w[2][0];
          m +=
            g.dot(w[0], t.names[0], C.ink, left ? 'left' : 'right') +
            g.dot(w[2], t.names[1], t.m ? C.red : C.ink, left ? 'right' : 'left') +
            g.dot(w[1], 'M', t.m ? C.ink : C.red, 'above');
          ui.scene(g.h, m, 'A line, its ends and the point M');
          ui.metrics([
            [t.names[0] + ' to M', way(w[0], w[1]), '', 'gold'],
            ['M to ' + t.names[1], way(w[1], w[2]), '', end ? 'ok' : 'blue'],
          ]);
          if (end) return Lab.finish(ui, s, d.length, ok, t.ok, 'line');
          arrows(ui, s, s.v[s.at], t.box, t.by || 1);
          return undefined;
        },
      },
      base,
    );
  }
  return { pictures: Plane.pictures, reason: reason, putStep: putStep, halfStep: halfStep };
})();
