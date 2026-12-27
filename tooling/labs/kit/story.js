/* The story part of the lab kit (docs/adr/0133): the kids of the lesson's video in the speech
   bubble, the reward arc, a number pad, a short tween and a Reset that asks once. Added after
   kit.js for a lab with a story marker; LabCast holds the portraits. */
var Story = (function () {
  'use strict';

  /** One line from a kid of the video. mood: calm, happy, think or wow. */
  function say(who, mood, text) {
    var kid = LabCast[who];
    var box = Kit.$('say');
    var bubble = Kit.make('p', { cls: 'bubble' }, [Kit.make('b', {}, [kid.name + ':']), ' ']);
    var words = Kit.make('span');
    Kit.show(words, text);
    bubble.appendChild(words);
    box.textContent = '';
    // The portrait is a constant drawing chosen by two fixed keys; nothing else goes into markup.
    box.insertAdjacentHTML(
      'afterbegin',
      '<svg viewBox="' +
        kid.box +
        '" aria-hidden="true">' +
        kid.start +
        kid.moods[mood] +
        kid.end +
        '</svg>',
    );
    box.appendChild(bubble);
  }

  /** The reward: a thin brass arc from 12 o'clock with a dot at its end, round the lab's picture. */
  function reward(svg, picture) {
    var R = 46;
    var round = 2 * Math.PI * R;
    svg.setAttribute('viewBox', '0 0 100 100');
    svg.appendChild(
      Kit.el('circle', { cx: 50, cy: 50, r: R, fill: 'none', stroke: '#dce2ea' }, ''),
    );
    var arc = Kit.el('circle', {
      class: 'arc',
      cx: 50,
      cy: 50,
      r: R,
      fill: 'none',
      stroke: '#c9a35b',
      'stroke-width': 4,
      'stroke-dasharray': round,
      transform: 'rotate(-90 50 50)',
    });
    var dot = Kit.el('circle', { class: 'dot', cx: 50, cy: 4, r: 4, fill: '#c9a35b' });
    dot.style.transformOrigin = '50px 50px';
    var art = Kit.el('g', {});
    [art, arc, dot].forEach(function (e) {
      svg.appendChild(e);
    });
    return function (done, total) {
      arc.style.strokeDashoffset = round * (1 - done / total);
      dot.style.transform = 'rotate(' + (360 * done) / total + 'deg)';
      dot.style.display = done ? '' : 'none';
      art.innerHTML = picture(done, total);
      svg.setAttribute('aria-label', done + ' of ' + total + ' done');
    };
  }

  /**
   * A number pad inside the page, so the phone's keyboard never covers the picture. o.before and
   * o.after are the words round the number, o.go the button, o.label what the number is, o.enter(n)
   * gets it. With o.units (a list) the kid also chooses the unit, and o.enter(n, unit) gets both. The
   * next digit after an answer starts a new number.
   */
  function pad(o) {
    var text = '';
    var fresh = false;
    var out = Kit.make('output', { 'aria-label': o.label, 'aria-live': 'polite' }, ['?']);
    var go = Kit.button(o.go, 'primary wide', function () {
      fresh = true;
      o.enter(Number(text), unit);
    });
    var unit = null;
    function ready() {
      go.disabled = !/\d/.test(text) || !!(o.units && !unit);
    }
    function put(value) {
      text = value;
      out.textContent = text || '?';
      ready();
    }
    var units = (o.units || []).map(function (u) {
      var b = Kit.button(u, 'unit', function () {
        unit = u;
        units.forEach(function (other) {
          other.classList.toggle('chosen', other === b);
          other.setAttribute('aria-pressed', String(other === b));
        });
        ready();
      });
      b.setAttribute('aria-pressed', 'false');
      return b;
    });
    function key(k) {
      if (k === 'del') return put(fresh ? '' : text.slice(0, -1));
      var base = fresh ? '' : text;
      fresh = false;
      if (k === '.' && base.indexOf('.') >= 0) return undefined;
      if (base.replace('.', '').length >= 4) return undefined;
      return put((base === '0' && k !== '.' ? '' : base) + (k === '.' && !base ? '0.' : k));
    }
    var keys = Kit.make('div', { cls: 'keys', role: 'group', 'aria-label': 'Number pad' });
    '1234567890'.split('').forEach(function (d) {
      keys.appendChild(Kit.button(d, '', key.bind(null, d)));
    });
    keys.appendChild(Kit.button('.', '', key.bind(null, '.'), 'Decimal point'));
    keys.appendChild(Kit.button('⌫', '', key.bind(null, 'del'), 'Delete the last digit'));
    var box = Kit.make('div', { cls: 'pad' }, [
      Kit.make('div', { cls: 'screen' }, [o.before + ' ', out, ' ' + o.after].concat(units)),
      keys,
      go,
    ]);
    box.addEventListener('keydown', function (e) {
      if (/^[0-9.]$/.test(e.key)) key(e.key);
      else if (e.key === 'Backspace') key('del');
    });
    put('');
    return box;
  }

  var running = 0;
  /** Moves a number from one value to another in ms and draws each step; a new tween ends the old. */
  function tween(from, to, ms, draw, done) {
    running += 1;
    var me = running;
    if (Kit.reduced || from === to) {
      draw(to);
      if (done) done();
      return;
    }
    var t0 = null;
    requestAnimationFrame(function step(now) {
      if (me !== running) return;
      if (t0 === null) t0 = now;
      var k = Math.min(1, (now - t0) / ms);
      draw(k === 1 ? to : from + (to - from) * (1 - Math.pow(1 - k, 3)));
      if (k < 1) requestAnimationFrame(step);
      else if (done) done();
    });
  }
  function stop() {
    running += 1;
  }

  /** Reset clears the whole lab, so it asks once; any other tap takes the question back. */
  function askReset(button, clear) {
    var asked = false;
    function set(on) {
      asked = on;
      button.textContent = on ? 'Clear all?' : 'Reset';
      button.setAttribute(
        'aria-label',
        on ? 'Clear the whole lab? Tap again to clear it' : 'Reset the lab',
      );
    }
    document.addEventListener('click', function (e) {
      if (e.target !== button) set(false);
      else if (asked) {
        set(false);
        clear();
      } else set(true);
    });
    set(false);
  }

  /** A whole number from lo to hi, both included. */
  function between(lo, hi) {
    return lo + Math.floor(Math.random() * (hi - lo + 1));
  }

  return {
    say: say,
    reward: reward,
    pad: pad,
    tween: tween,
    stop: stop,
    askReset: askReset,
    between: between,
  };
})();
