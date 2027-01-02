/* The lab kit: what every lesson lab shares (the shell, the characters, dragging, the working,
   the self-check and the progress report). Inserted by tooling/labs/kit.mjs; a lab uses `Kit`. */
var Kit = (function () {
  'use strict';
  var NS = 'http://www.w3.org/2000/svg';
  var INK = ' stroke="#0f2542" stroke-width="1.5"';
  var $ = function (id) {
    return document.getElementById(id);
  };
  var reduced = !!(
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );

  /** The lab's numbers: a constant in the lab's own script, never read from the page. */
  function data(value) {
    return value;
  }
  /** Stops the lab, loudly, when a challenge's numbers do not check. */
  function check(name, results) {
    var bad = [];
    results.forEach(function (ok, i) {
      if (!ok) bad.push(i + 1);
    });
    if (bad.length) console.error(name + ': wrong numbers in challenge ' + bad.join(', '));
    return bad.length === 0;
  }
  /** tasks: which questions are finished, as '0110' (a plain lab); left out, only how many. */
  function progress(done, total, tasks) {
    if (window.ReactNativeWebView) {
      window.ReactNativeWebView.postMessage(
        JSON.stringify({ type: 'lab-progress', done: done, total: total, tasks: tasks }),
      );
    }
  }
  function button(text, cls, fn, label) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'btn ' + (cls || '');
    b.textContent = text;
    if (label) b.setAttribute('aria-label', label);
    b.addEventListener('click', fn);
    return b;
  }
  /** The feedback line: text only, rendered by show (no markup is ever parsed). */
  function feedback(text, kind) {
    var f = $('feedback');
    f.className = 'feedback' + (kind ? ' ' + kind : '');
    show(f, text || '');
  }
  /**
   * Text rendered as DOM nodes, never parsed as HTML. content is a string or a list of parts: a
   * string (where *x* is set as an italic letter, as in maths) or { t, cls } for a coloured part.
   */
  function show(target, content) {
    target.textContent = '';
    (Array.isArray(content) ? content : [content]).forEach(function (part) {
      if (part === null || part === undefined || part === '') return;
      if (typeof part === 'object') {
        var span = document.createElement('span');
        if (part.cls) span.className = part.cls;
        show(span, part.t);
        target.appendChild(span);
        return;
      }
      String(part)
        .split(/(\*[a-z]\*)/)
        .forEach(function (bit) {
          if (!bit) return;
          var m = /^\*([a-z])\*$/.exec(bit);
          if (m) {
            var it = document.createElement('i');
            it.textContent = m[1];
            target.appendChild(it);
          } else target.appendChild(document.createTextNode(bit));
        });
    });
  }
  /** An element with properties and children (strings become text). */
  function make(tag, props, children) {
    var e = document.createElement(tag);
    Object.keys(props || {}).forEach(function (k) {
      if (k === 'cls') e.className = props[k];
      else e.setAttribute(k, props[k]);
    });
    (children || []).forEach(function (c) {
      e.appendChild(typeof c === 'string' ? document.createTextNode(c) : c);
    });
    return e;
  }
  function el(tag, attrs, html) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (html) e.innerHTML = html;
    return e;
  }
  /** Text made safe to put in markup: the five HTML characters escaped, in one pass. */
  var ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  function esc(text) {
    return String(text).replace(/[&<>"']/g, function (c) {
      return ESC[c];
    });
  }

  /* ---- The cast: Omar (blue shirt, number 7), Teta and the ginger cat, as small faces ---- */
  function eyes(dx) {
    return (
      '<ellipse cx="25" cy="26" rx="4.5" ry="5.2" fill="#fff"' +
      INK +
      '/><ellipse cx="39" cy="26" rx="4.5" ry="5.2" fill="#fff"' +
      INK +
      '/><circle cx="' +
      (25.5 + dx) +
      '" cy="27" r="2.4" fill="#0f2542"/><circle cx="' +
      (39.5 + dx) +
      '" cy="27" r="2.4" fill="#0f2542"/>'
    );
  }
  function mouth(mood) {
    var line = ' fill="none" stroke="#0f2542" stroke-width="1.8" stroke-linecap="round"';
    return {
      happy: '<path d="M25 35 q7 8 14 0 Z" fill="#fff"' + INK + ' stroke-linejoin="round"/>',
      wow: '<ellipse cx="32" cy="37" rx="3.2" ry="4" fill="#5a1f1f"' + INK + '/>',
      think: '<path d="M27 37 q5 -2 10 1"' + line + '/>',
      calm: '<path d="M27 35.5 q5 4 10 0"' + line + '/>',
    }[mood || 'calm'];
  }
  function brows(mood, colour) {
    var d =
      { wow: 'M21 17 q4 -3 8 -1 M35 16 q4 -2 8 1', think: 'M21 21 q4 -2 8 0 M35 18 q4 -1 8 2' }[
        mood
      ] || 'M21 20 q4 -2 8 0 M35 20 q4 -2 8 0';
    return (
      '<path d="' +
      d +
      '" stroke="' +
      colour +
      '" stroke-width="2" fill="none" stroke-linecap="round"/>'
    );
  }
  var FACES = {
    omar: function (mood) {
      return (
        '<path d="M6 64 q2 -16 26 -17 q24 1 26 17 Z" fill="#3498db"' +
        INK +
        '/><text x="32" y="62" text-anchor="middle" font-family="Jost" font-size="12" font-weight="600" fill="#fff">7</text>' +
        '<rect x="27" y="40" width="10" height="8" fill="#7a4b2f"/><circle cx="16" cy="28" r="4" fill="#8a5a3b"' +
        INK +
        '/><circle cx="48" cy="28" r="4" fill="#8a5a3b"' +
        INK +
        '/><circle cx="32" cy="27" r="16" fill="#8a5a3b"' +
        INK +
        '/><g fill="#1e1a1a"><circle cx="20" cy="17" r="5"/><circle cx="26" cy="12.5" r="5.5"/><circle cx="33" cy="11" r="5.5"/><circle cx="40" cy="13" r="5.5"/><circle cx="45" cy="18" r="4.5"/><circle cx="17" cy="22" r="3"/><circle cx="47" cy="23" r="3"/></g>' +
        brows(mood, '#1e1a1a') +
        eyes(mood === 'think' ? 1.5 : 0) +
        '<path d="M31 29 q-1.5 3 1 3.5" fill="none" stroke="#5a3523" stroke-width="1.3" stroke-linecap="round"/>' +
        mouth(mood)
      );
    },
    teta: function (mood) {
      return (
        '<path d="M6 64 q2 -16 26 -17 q24 1 26 17 Z" fill="#7a3e5c"' +
        INK +
        '/><path d="M12 34 q0 -26 20 -26 q20 0 20 26 q0 14 -6 18 h-28 q-6 -4 -6 -18 Z" fill="#e9e1d3"' +
        INK +
        '/><circle cx="32" cy="28" r="15" fill="#b07a55"' +
        INK +
        '/>' +
        brows(mood, '#8c8c8c') +
        eyes(mood === 'think' ? 1.5 : 0) +
        '<circle cx="25" cy="26" r="7" fill="none" stroke="#51607a" stroke-width="1.2"/><circle cx="39" cy="26" r="7" fill="none" stroke="#51607a" stroke-width="1.2"/>' +
        mouth(mood)
      );
    },
    cat: function (mood) {
      var look = mood === 'look' ? 1.5 : 0;
      return (
        '<path d="M14 30 L16 8 L28 20 Z M50 30 L48 8 L36 20 Z" fill="#e0893f"' +
        INK +
        ' stroke-linejoin="round"/><circle cx="32" cy="34" r="20" fill="#e8954a"' +
        INK +
        '/><path d="M26 16 l2 7 M32 14 v8 M38 16 l-2 7" stroke="#b8642a" stroke-width="2" stroke-linecap="round"/>' +
        '<ellipse cx="25" cy="33" rx="4" ry="5" fill="#fff" stroke="#0f2542"/><ellipse cx="39" cy="33" rx="4" ry="5" fill="#fff" stroke="#0f2542"/>' +
        '<circle cx="' +
        (25 + look) +
        '" cy="34" r="2.2" fill="#0f2542"/><circle cx="' +
        (39 + look) +
        '" cy="34" r="2.2" fill="#0f2542"/><path d="M30 40 h4 l-2 2.5 Z" fill="#c23b3b"/><path d="M28 45 q4 3 8 0" fill="none"' +
        INK +
        ' stroke-linecap="round"/><path d="M8 38 h12 M9 43 l11 -2 M56 38 h-12 M55 43 l-11 -2" stroke="#0f2542" stroke-width="1"/>'
      );
    },
  };
  var NAMES = { omar: 'Omar', teta: 'Teta', cat: 'The cat' };
  function face(who, mood) {
    return '<svg viewBox="0 0 64 64" aria-hidden="true">' + FACES[who](mood) + '</svg>';
  }
  /** One line from a character, in the bubble above the scene (it stays in view after a move). */
  function say(who, mood, text) {
    var box = $('say');
    var name = make('b', {}, [NAMES[who] + ':']);
    var bubble = make('p', { cls: 'bubble' }, [name, ' ']);
    var words = make('span');
    show(words, text);
    bubble.appendChild(words);
    box.textContent = '';
    // The face is a constant drawing chosen by two fixed keys; nothing else goes into markup.
    box.insertAdjacentHTML('afterbegin', face(who, mood));
    box.appendChild(bubble);
  }
  /** The ginger cat sitting, its feet at (x, yb): the same cat as in the videos. */
  function catBody(x, yb) {
    var p = function (dx, dy) {
      return x + dx + ' ' + (yb + dy);
    };
    return (
      '<path d="M' +
      p(14, -4) +
      ' q16 -2 12 -22" fill="none" stroke="#e8954a" stroke-width="5" stroke-linecap="round"/><path d="M' +
      p(-16, 0) +
      ' q-2 -30 16 -32 q18 2 16 32 Z" fill="#e8954a"' +
      INK +
      '/><path d="M' +
      p(-6, 0) +
      ' q6 -18 12 0" fill="#fff4e6"/><path d="M' +
      p(-13, -38) +
      ' l-1 -14 l9 7 M' +
      p(13, -38) +
      ' l1 -14 l-9 7" fill="#e0893f"' +
      INK +
      ' stroke-linejoin="round"/><circle cx="' +
      x +
      '" cy="' +
      (yb - 38) +
      '" r="13" fill="#e8954a"' +
      INK +
      '/><circle cx="' +
      (x - 5) +
      '" cy="' +
      (yb - 39) +
      '" r="3.3" fill="#fff" stroke="#0f2542"/><circle cx="' +
      (x + 5) +
      '" cy="' +
      (yb - 39) +
      '" r="3.3" fill="#fff" stroke="#0f2542"/><circle cx="' +
      (x - 4.5) +
      '" cy="' +
      (yb - 38.5) +
      '" r="1.6" fill="#0f2542"/><circle cx="' +
      (x + 5.5) +
      '" cy="' +
      (yb - 38.5) +
      '" r="1.6" fill="#0f2542"/><path d="M' +
      p(-1.5, -34) +
      ' h3 l-1.5 2 Z" fill="#c23b3b"/>'
    );
  }

  /* ---- The working: one line per step, the move written under both sides ---- */
  function work(lines, check) {
    var box = $('work');
    box.textContent = '';
    var add = function (cls, content) {
      var span = make('span', cls ? { cls: cls } : {});
      show(span, content);
      box.appendChild(span);
    };
    lines.forEach(function (ln, i) {
      var ans = ln.ans && i === lines.length - 1 ? ' ans' : '';
      if (ln.row !== undefined) return add('row' + ans, ln.row);
      if (ln.mv) {
        add('l mv', ln.mv);
        add('m mv', '');
        add('mv', ln.mvR || ln.mv);
      }
      add('l' + ans, ln.l);
      add('m', '=');
      add(ans.trim(), ln.r);
    });
    if (check) add('ck', check);
  }

  /* ---- Touch, mouse and keys ---- */
  function point(svg, e) {
    var r = svg.getBoundingClientRect();
    var vb = svg.viewBox.baseVal;
    return {
      x: ((e.clientX - r.left) / r.width) * vb.width,
      y: ((e.clientY - r.top) / r.height) * vb.height,
    };
  }
  /**
   * Pieces with a data-<name> attribute can be dragged or tapped (and pressed with Enter or Space).
   * A finger that starts on a piece drags it; anywhere else it scrolls the page.
   * on.tap(id), on.move(p, id, start) while dragging, on.drop(p, id, start) at the end of a drag
   * (start is where the finger went down, in the scene's units).
   */
  function pieces(svg, name, on) {
    var attr = 'data-' + name;
    var drag = null;
    var find = function (e) {
      return e.target.closest && e.target.closest('[' + attr + ']');
    };
    svg.addEventListener(
      'touchstart',
      function (e) {
        if (find(e)) e.preventDefault();
      },
      { passive: false },
    );
    svg.addEventListener('pointerdown', function (e) {
      var g = find(e);
      if (!g) return;
      drag = { id: g.getAttribute(attr), start: point(svg, e), g: g, moved: false };
      if (svg.setPointerCapture) svg.setPointerCapture(e.pointerId);
      e.preventDefault();
    });
    svg.addEventListener('pointermove', function (e) {
      if (!drag || !on.move) return;
      var p = point(svg, e);
      if (!drag.moved && Math.abs(p.x - drag.start.x) + Math.abs(p.y - drag.start.y) < 8) return;
      drag.moved = true;
      drag.g.classList.add('lifted');
      on.move(p, drag.id, drag.start);
    });
    svg.addEventListener('pointerup', function (e) {
      if (!drag) return;
      var d = drag;
      drag = null;
      if (d.moved) on.drop(point(svg, e), d.id, d.start);
      else on.tap(d.id);
    });
    svg.addEventListener('pointercancel', function () {
      if (drag && on.cancel) on.cancel();
      drag = null;
    });
    svg.addEventListener('keydown', function (e) {
      var id = e.target.getAttribute && e.target.getAttribute(attr);
      if (id === null || (e.key !== 'Enter' && e.key !== ' ')) return;
      e.preventDefault();
      on.tap(id);
      var again = svg.querySelector('[' + attr + '="' + id + '"]') || svg.querySelector('.drag');
      if (again) again.focus();
    });
  }
  /** The accessible attributes of a piece: a button with a spoken label. */
  function piece(name, id, label) {
    return (
      ' class="drag" role="button" tabindex="0" data-' +
      name +
      '="' +
      esc(id) +
      '" aria-label="' +
      esc(label) +
      '"'
    );
  }

  /* ---- Tabs: the lab's steps ---- */
  function tabs(show) {
    var all = document.querySelectorAll('.tab');
    function open(tab) {
      all.forEach(function (t) {
        t.setAttribute('aria-selected', t.dataset.tab === tab ? 'true' : 'false');
      });
      document.querySelectorAll('[data-panel]').forEach(function (p) {
        p.hidden = p.dataset.panel !== tab;
      });
      show(tab);
    }
    all.forEach(function (t) {
      t.addEventListener('click', function () {
        open(t.dataset.tab);
      });
    });
    return open;
  }

  return {
    $: $,
    X: '*x*',
    MINUS: '−',
    reduced: reduced,
    data: data,
    check: check,
    progress: progress,
    button: button,
    feedback: feedback,
    show: show,
    make: make,
    el: el,
    esc: esc,
    face: face,
    say: say,
    catBody: catBody,
    work: work,
    point: point,
    pieces: pieces,
    piece: piece,
    tabs: tabs,
  };
})();
