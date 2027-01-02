/* The plain part of the lab kit (docs/adr/0156). A lab gives its texts, its questions (plain data,
   checked again by its own test) and the drawings of its steps; `Lab.run` makes the page. */
var Lab = (function () {
  'use strict';
  var $ = Kit.$;
  var make = Kit.make;
  var S;
  var L;
  var ui = {};
  var from = null;

  /* ---- Text: x^{2} is a power, [[1/2]] a fraction, *x* an italic letter, 0.4 and U+0307 a recurring digit ---- */
  function text(target, content) {
    target.textContent = '';
    String(content === undefined || content === null ? '' : content)
      .replace(/\([^()\n]{1,18}\)/g, function (t) {
        return t.replace(/ /g, '\u00a0');
      })
      .replace(
        /(^|[^×÷] )([−\d.]*\d) ([×÷]) ([−\d.]*\d)(?![\d.]*\d| [×÷])/g,
        '$1$2\u00a0$3\u00a0$4',
      )
      .replace(/\) = (?=[\d[])/g, ')\u00a0=\u00a0')
      .replace(/(\*[a-zA-Z]+\*) = (?=[−\d*])/g, '$1\u00a0=\u00a0')
      .replace(/(\*[a-z]+\*[²³]?) ([+−]) (?=\d)/g, '$1\u00a0$2\u00a0')
      .replace(/(\d|\*[a-z]+\*) ([+−]) (?=\d*\*[a-z]+\*)/g, '$1\u00a0$2\u00a0')
      .replace(/(\d) (?=(?:mm|cm|m|km|g|kg|s|L|mL)(?![a-z]))/g, '$1\u00a0')
      .replace(/ ([<>≤≥]) /g, '\u00a0$1\u00a0')
      .replace(/(\([−\d.]+), (?=[−\d.]+\))/g, '$1,\u00a0')
      .replace(/(\d) (?=\d{3}(?!\d))/g, '$1\u00a0')
      .replace(/(\d) : (?=[\d*])/g, '$1\u00a0:\u00a0')
      .split(/(\n|\^\{[^{}]*\}|\[\[[^[\]]*\]\]|\{\{[^{}]*\}\}|\*[a-zA-Z]+\*|\d\u0307)/)
      .forEach(function (bit) {
        if (!bit) return;
        if (bit === '\n') target.appendChild(make('br'));
        else if (bit.slice(0, 2) === '^{') {
          target.appendChild(text(make('sup'), bit.slice(2, -1)));
        } else if (bit.slice(0, 2) === '{{') {
          var v = make('span', { cls: 'vec' });
          bit
            .slice(2, -2)
            .split('|')
            .forEach(function (t) {
              v.appendChild(text(make('span'), t));
            });
          target.appendChild(v);
        } else if (bit.slice(0, 2) === '[[') {
          var p = bit.slice(2, -2).split('/');
          var f = make('span', { cls: 'frac' });
          p.forEach(function (t) {
            f.appendChild(text(make('span'), t));
          });
          target.appendChild(f);
        } else if (/^\*[a-zA-Z]+\*$/.test(bit))
          target.appendChild(make('i', {}, [bit.slice(1, -1)]));
        else if (/^\d\u0307$/.test(bit))
          target.appendChild(make('span', { cls: 'recur' }, [bit.charAt(0)]));
        else target.appendChild(document.createTextNode(bit));
      });
    return target;
  }
  /** The same text for a spoken label. */
  function plain(content) {
    return String(content)
      .replace(/\^\{([^{}]*)\}/g, ' to the power $1')
      .replace(/\{\{([^{}|]*)\|([^{}]*)\}\}/g, 'vector $1 across, $2 up')
      .replace(/\[\[([^[\]/]*)\/([^[\]/]*)\]\]/g, '$1 over $2')
      .replace(/\u0307(?=\d)/g, ' recurring ')
      .replace(/\u0307/g, ' recurring')
      .replace(/\*([a-zA-Z]+)\*/g, '$1');
  }
  /** A number as a kid reads it: a true minus sign, thin groups from 10 000 up. */
  function num(n) {
    var p = String(Math.abs(n)).split('.');
    if (Math.abs(n) >= 10000) p[0] = p[0].replace(/\B(?=(\d{3})+(?!\d))/g, '\u2009');
    return (n < 0 ? '−' : '') + p.join('.');
  }

  /* ---- The parts a step draws with ---- */
  ui.text = text;
  ui.num = num;
  ui.task = function (small, words) {
    var t = $('task');
    t.textContent = '';
    t.appendChild(text(make('span', { cls: 'n' }), small));
    t.appendChild(text(make('span', { cls: 'q' }), words));
  };
  ui.eq = function (words) {
    text($('eq'), words);
  };
  /** The drawing: only numbers and escaped text may be in the markup. */
  ui.scene = function (height, markup, label) {
    var s = $('scene');
    s.style.display = 'block';
    s.setAttribute('viewBox', '0 0 360 ' + height);
    s.setAttribute('aria-label', label || 'Drawing');
    s.innerHTML = markup;
  };
  ui.line = function (words) {
    text($('hintline'), words);
  };
  ui.say = function (words, kind) {
    var f = $('feedback');
    f.className = 'feedback' + (kind ? ' ' + kind : '');
    text(f, words);
  };
  ui.metrics = function (list) {
    var box = $('metrics');
    box.className = 'metrics' + (list.length % 2 ? '' : ' even');
    list.forEach(function (m) {
      box.appendChild(
        make('div', { cls: 'metric ' + (m[3] || '') }, [
          text(make('div', { cls: 'k' }), m[0]),
          text(make('div', { cls: 'v' }), m[1]),
          text(make('div', { cls: 'f' }), m[2]),
        ]),
      );
    });
  };
  /** Tiles in a grid: { t: text, tap: fn, on: pressed, cls, label, off }. */
  ui.board = function (tiles, cols, more) {
    var box = make('div', {
      cls: 'board',
      style: 'grid-template-columns:repeat(' + cols + ',minmax(0,1fr))',
    });
    tiles.forEach(function (t) {
      var e = make(t.tap ? 'button' : 'div', { cls: 'tile ' + (t.cls || '') });
      if (t.tap) {
        e.type = 'button';
        e.disabled = !!t.off;
        if (t.on !== undefined) e.setAttribute('aria-pressed', t.on ? 'true' : 'false');
        e.setAttribute('aria-label', plain(t.label || t.t));
        e.addEventListener('click', function () {
          t.tap();
          draw();
        });
      }
      e.appendChild(text(make('span'), t.t));
      box.appendChild(e);
    });
    $(more || 'boards').appendChild(box);
  };
  function button(words, cls, fn, label) {
    var b = Kit.button('', cls, fn, label);
    text(b, words);
    return b;
  }
  ui.act = function (words, cls, fn, label) {
    var b = button(
      words,
      cls,
      function () {
        fn();
        draw();
      },
      label,
    );
    $('act').appendChild(b);
    return b;
  };
  ui.button = function (words, fn) {
    var b = button(words, 'primary', function () {
      fn();
      draw();
    });
    $('actions').appendChild(b);
    return b;
  };
  /** One row: moves [[sign, spoken label, fn, off]], half on each side of the text. */
  ui.mover = function (moves, words) {
    var row = make('div', { cls: 'move', role: 'group', 'aria-label': 'Change it' });
    moves.forEach(function (m, i) {
      if (i === moves.length / 2)
        row.appendChild(text(make('output', { 'aria-live': 'polite' }), words));
      var b = button(
        m[0],
        '',
        function () {
          m[2]();
          draw();
        },
        m[1],
      );
      b.disabled = !!m[3];
      row.appendChild(b);
    });
    $('act').appendChild(row);
  };
  ui.pick = function (count, at, isDone, word, go) {
    // More than six do not fit in one row at 44 points.
    $('pick').style.gridTemplateColumns = count > 6 ? 'repeat(5, minmax(0, 1fr))' : '';
    $('pick').style.gridAutoFlow = count > 6 ? 'row' : '';
    for (var i = 0; i < count; i += 1) addPick(i, at, isDone(i), word, go);
  };
  function addPick(n, at, done, word, go) {
    var b = Kit.button(
      String(n + 1),
      (n === at ? 'chosen ' : '') + (done ? 'done' : ''),
      function () {
        go(n);
        draw();
      },
      word + ' ' + (n + 1) + (done ? ', done' : ''),
    );
    b.setAttribute('aria-pressed', n === at ? 'true' : 'false');
    $('pick').appendChild(b);
  }
  /** The step is finished: what it showed, and the way on. */
  ui.done = function (words) {
    ui.say(words, 'good');
    var i = ids().indexOf(S.tab);
    var next = L.steps[i + 1] || { id: 'practice', tab: 'Practice' };
    ui.button('Next: ' + next.tab, function () {
      open(next.id);
    });
  };

  /* ---- A question. kind: slots (numbers typed into parts), one (options), many (tiles) ---- */
  function slots(q) {
    return (q.parts || [])
      .filter(function (p) {
        return typeof p !== 'string';
      })
      .map(function (p) {
        return typeof p === 'number' ? { v: p } : p;
      });
  }
  function same(a, b) {
    return (
      a.length === b.length &&
      a.every(function (v, i) {
        return v === b[i];
      })
    );
  }
  function sorted(a) {
    return a.slice().sort(function (x, y) {
      return x - y;
    });
  }
  function rightSlots(q, values) {
    var order = q.any
      ? sorted
      : function (v) {
          return v;
        };
    return [
      slots(q).map(function (p) {
        return p.v;
      }),
    ]
      .concat(q.also || [])
      .some(function (w) {
        return same(order(w), order(values));
      });
  }
  /** Every gap is right, or it is a fraction ({ low: 1 } under the gap before it) of the right value. */
  function equalFractions(q, values) {
    var list = slots(q);
    return (
      list.some(function (p) {
        return p.low;
      }) &&
      list.every(function (p, i) {
        if (list[i + 1] && list[i + 1].low)
          return values[i] * list[i + 1].v === p.v * values[i + 1];
        return p.low ? values[i] !== 0 : values[i] === p.v;
      })
    );
  }
  function reasonOf(q, values) {
    var hit = (q.why || []).filter(function (w) {
      return same(q.any ? sorted(w[0]) : w[0], q.any ? sorted(values) : values);
    })[0];
    if (!hit && equalFractions(q, values))
      return 'The value is right. Now write the fraction in its simplest form.';
    return hit ? hit[1] : q.no || 'Not yet. Try again, or press Hint.';
  }
  function freshQ(q) {
    return {
      typed: slots(q).map(function () {
        return '';
      }),
      at: 0,
      sel: [],
      tried: null,
      note: '',
      kind: '',
      done: false,
    };
  }
  function judge(q, st, ok, why) {
    st.done = ok;
    st.note = ok ? '' : why;
    st.kind = ok ? 'good' : 'bad';
    if (S.tab === 'practice' && ok) report();
  }
  /** How many questions of the practice are finished, and which. */
  function report() {
    var list = S.practice.list;
    Kit.progress(
      count(list),
      list.length,
      list
        .map(function (x) {
          return x.done ? '1' : '0';
        })
        .join(''),
    );
  }
  /** The app says which questions were finished before, as '0110': they show their answer. */
  function resume() {
    var was = window.LAB_TASKS;
    var list = S.practice.list;
    if (typeof was !== 'string' || was.length !== list.length) return;
    list.forEach(function (st, i) {
      if (was[i] !== '1') return;
      st.done = true;
      st.typed = slots(L.practice[i]).map(function (p) {
        // 0.000001 in full, as it is typed, not as 1e-6.
        var t = String(p.v);
        if (t.indexOf('e') >= 0) t = p.v.toFixed(20).replace(/0+$/, '');
        return t.replace('-', '−');
      });
    });
    S.practice.at = Math.max(0, was.indexOf('0'));
    if (count(list)) S.tab = 'practice';
  }
  function valueOf(t) {
    return Number(t.replace('−', '-'));
  }
  function drawSlots(q, st) {
    var list = slots(q);
    var row = make('div', { cls: 'screen' });
    var boxes = [];
    var check;
    var n = 0;
    q.parts.forEach(function (p) {
      // A comma right after a gap could start a line: there a space is enough.
      // A line break in the text starts a new line of the row.
      if (typeof p === 'string') {
        p.split('\n').forEach(function (line, k) {
          if (k) row.appendChild(make('i', { cls: 'break' }));
          if (line)
            row.appendChild(
              text(make('span'), k ? line : line.replace(/^, (?=[A-Za-z])/, ' \u00a0')),
            );
        });
        return undefined;
      }
      var i = n;
      n += 1;
      if (list.length === 1 || st.done) {
        boxes[i] = make('output', {
          cls: 'slot' + (p.up ? ' up' : ''),
          'aria-live': 'polite',
          'aria-label': 'Your answer',
        });
      } else {
        boxes[i] = Kit.button('', '', function () {
          st.at = i;
          show();
        });
        boxes[i].className = 'slot' + (p.up ? ' up' : '');
      }
      if (!p.low) return row.appendChild(boxes[i]);
      // The gap before this one is the top of a fraction, this one the bottom.
      var stack = make('span', { cls: 'stack' });
      row.replaceChild(stack, boxes[i - 1]);
      stack.appendChild(boxes[i - 1]);
      return stack.appendChild(boxes[i]);
    });
    function full() {
      return st.typed.every(function (t) {
        return /\d/.test(t);
      });
    }
    function show() {
      boxes.forEach(function (b, i) {
        b.textContent = st.typed[i] || '?';
        if (b.tagName === 'BUTTON') {
          b.setAttribute('aria-pressed', i === st.at ? 'true' : 'false');
          b.setAttribute('aria-label', 'Box ' + (i + 1) + ': ' + (st.typed[i] || 'empty'));
        }
      });
      if (check) check.disabled = !full();
    }
    $('act').appendChild(row);
    show();
    if (st.done) return;
    var keys = make('div', { cls: 'keys', role: 'group', 'aria-label': 'Number pad' });
    var type = function (t) {
      st.typed[st.at] = t;
      st.note = '';
      ui.say('');
      show();
    };
    '1234567890'
      .split('')
      .concat(q.neg ? '−' : '.')
      .forEach(function (c) {
        keys.appendChild(
          Kit.button(
            c,
            '',
            function () {
              var t = st.typed[st.at];
              if (c === '−') return type(t[0] === '−' ? t.slice(1) : '−' + t);
              if (t.length > 7 || (c === '.' && t.indexOf('.') >= 0)) return undefined;
              return type(t + c);
            },
            { '−': 'Minus', '.': 'Decimal point' }[c] || c,
          ),
        );
      });
    keys.appendChild(
      Kit.button(
        '⌫',
        '',
        function () {
          type(st.typed[st.at].slice(0, -1));
        },
        'Delete',
      ),
    );
    $('act').appendChild(keys);
    check = Kit.button('Check', 'primary', function () {
      var v = st.typed.map(valueOf);
      judge(q, st, rightSlots(q, v), reasonOf(q, v));
      draw();
      $('feedback').scrollIntoView({ block: 'nearest' });
    });
    $('actions').appendChild(check);
    show();
  }
  function drawOne(q, st) {
    q.options.forEach(function (o, i) {
      var cls =
        'wide option' +
        (st.done && i === q.a ? ' right' : st.tried === i && !st.done ? ' wrong' : '');
      var b = ui.act(o, cls, function () {
        st.tried = i;
        judge(
          q,
          st,
          i === q.a,
          (q.why && q.why[i]) || q.no || 'Not yet. Try again, or press Hint.',
        );
      });
      b.disabled = st.done;
    });
  }
  function drawMany(q, st) {
    ui.board(
      q.options.map(function (o, i) {
        var on = st.sel.indexOf(i) >= 0;
        var right = q.a.indexOf(i) >= 0;
        return {
          t: o,
          on: on,
          off: st.done,
          cls: (st.done && right ? 'good' : st.tried === i ? 'bad' : '') + (q.words ? ' word' : ''),
          tap: function () {
            st.note = '';
            st.tried = null;
            if (on) st.sel.splice(st.sel.indexOf(i), 1);
            else st.sel.push(i);
          },
        };
      }),
      q.cols || 4,
    );
    if (st.done) return;
    var check = Kit.button('Check', 'primary', function () {
      var extra = st.sel.filter(function (i) {
        return q.a.indexOf(i) < 0;
      });
      var missing = q.a.length - (st.sel.length - extra.length);
      st.tried = extra.length ? extra[0] : null;
      judge(
        q,
        st,
        !extra.length && !missing,
        extra.length
          ? (q.why && q.why[q.options[extra[0]]]) ||
              plain(q.options[extra[0]]) + ' does not belong. ' + (q.no || '')
          : missing === 1
            ? 'So far so good. One is missing.'
            : 'So far so good. ' + missing + ' are missing.',
      );
      draw();
      $('feedback').scrollIntoView({ block: 'nearest' });
    });
    check.disabled = !st.sel.length;
    $('actions').appendChild(check);
  }
  function count(list) {
    return list.filter(function (q) {
      return q.done;
    }).length;
  }
  /** A list of questions: the practice, or a guided step. */
  function drawList(list, st, word, end) {
    var q = list[st.at];
    var s = st.list[st.at];
    ui.pick(
      list.length,
      st.at,
      function (i) {
        return st.list[i].done;
      },
      word,
      function (i) {
        st.at = i;
      },
    );
    ui.task(
      word + ' ' + (st.at + 1) + ' · ' + count(st.list) + ' of ' + list.length + ' done',
      q.q,
    );
    if (q.eq) ui.eq(q.eq);
    if (q.pic) L.pictures[q.pic[0]](ui, q.pic.slice(1), s);
    if (q.options) (Array.isArray(q.a) ? drawMany : drawOne)(q, s);
    else drawSlots(q, s);
    if (!s.done) {
      if (s.note) ui.say(s.note, s.kind);
      $('actions').appendChild(
        Kit.button('Hint', '', function () {
          s.note = q.hint;
          s.kind = '';
          draw();
          $('feedback').scrollIntoView({ block: 'nearest' });
        }),
      );
      return;
    }
    var left = st.list
      .map(function (x, i) {
        return x.done ? -1 : i;
      })
      .filter(function (i) {
        return i >= 0;
      });
    if (!left.length) return end('Correct. ' + q.ok);
    ui.say('Correct. ' + q.ok, 'good');
    ui.button('Next ' + word.toLowerCase(), function () {
      st.at =
        left.filter(function (i) {
          return i > st.at;
        })[0] || left[0];
    });
  }

  /* ---- The page ---- */
  function ids() {
    return L.steps.map(function (s) {
      return s.id;
    });
  }
  function shell() {
    var main = $('lab');
    main.appendChild(text(make('h1'), L.title));
    main.appendChild(text(make('p', { cls: 'intro' }), L.intro));
    var tabs = make('div', { cls: 'tabs', role: 'tablist', 'aria-label': 'Lab steps' });
    L.steps.concat({ id: 'practice', tab: 'Practice' }).forEach(function (s, i) {
      var t = make('button', { cls: 'tab', role: 'tab', type: 'button', 'data-tab': s.id }, [
        make('span', { cls: 'n' }, [s.id === 'practice' ? 'Try it' : 'Step ' + (i + 1)]),
        s.tab,
      ]);
      t.addEventListener('click', function () {
        open(s.id);
      });
      tabs.appendChild(t);
    });
    main.appendChild(tabs);
    var card = make('section', { cls: 'card stage', 'aria-label': 'Task and drawing' });
    card.appendChild(
      make('div', { cls: 'pick', id: 'pick', role: 'group', 'aria-label': 'Choose one' }),
    );
    card.appendChild(make('p', { cls: 'task', id: 'task', 'aria-live': 'polite' }));
    card.appendChild(make('p', { cls: 'eqline', id: 'eq', 'aria-live': 'polite' }));
    card.appendChild(
      Kit.el('svg', {
        class: 'scene',
        id: 'scene',
        viewBox: '0 0 360 200',
        role: 'group',
        'aria-label': 'Drawing',
      }),
    );
    card.appendChild(make('div', { id: 'boards' }));
    card.appendChild(make('p', { cls: 'hintline', id: 'hintline' }));
    card.appendChild(make('div', { cls: 'act', id: 'act' }));
    card.appendChild(make('p', { cls: 'feedback', id: 'feedback', 'aria-live': 'polite' }));
    card.appendChild(make('div', { cls: 'actions', id: 'actions' }));
    card.appendChild(make('div', { cls: 'metrics', id: 'metrics', 'aria-live': 'polite' }));
    var how = make('section', { cls: 'card', 'aria-label': 'How to do it' }, [
      make('h2', { id: 'howtitle' }),
      make('ol', { cls: 'how', id: 'how' }),
    ]);
    main.appendChild(make('div', { cls: 'layout' }, [card, how]));
    var ul = make('ul');
    L.words.forEach(function (w) {
      ul.appendChild(
        make('li', {}, [text(make('b'), w[0]), text(make('span', { cls: 'f' }), w[1])]),
      );
    });
    main.appendChild(
      make('section', { cls: 'card ref', 'aria-label': 'Words and rules' }, [
        make('h2', {}, ['Words and rules']),
        ul,
      ]),
    );
  }
  function fresh() {
    var s = { tab: L.steps[0].id };
    var list = function (qs) {
      return { at: 0, list: qs.map(freshQ) };
    };
    L.steps.forEach(function (x) {
      s[x.id] = x.rounds ? list(x.rounds) : x.start();
    });
    s.practice = list(L.practice);
    return s;
  }
  function draw() {
    ['pick', 'boards', 'act', 'actions', 'metrics', 'eq', 'hintline'].forEach(function (id) {
      $(id).textContent = '';
    });
    $('scene').style.display = 'none';
    ui.say('');
    var step = L.steps.filter(function (s) {
      return s.id === S.tab;
    })[0];
    if (!step) {
      drawList(L.practice, S.practice, 'Question', function (words) {
        ui.say(words + ' All ' + L.practice.length + ' done. ' + L.end, 'good');
      });
    } else if (step.rounds) {
      drawList(step.rounds, S[step.id], 'Task', function (words) {
        ui.done(words + (step.end ? ' ' + step.end : ''));
      });
    } else step.draw(ui, S[step.id]);
    $('pick').hidden = !$('pick').childNodes.length;
    var how = step ? step.how : L.how;
    text($('howtitle'), how[0]);
    $('how').textContent = '';
    how.slice(1).forEach(function (t) {
      $('how').appendChild(text(make('li'), t));
    });
  }
  function open(tab) {
    S.tab = tab;
    document.querySelectorAll('.tab').forEach(function (t) {
      t.setAttribute('aria-selected', t.dataset.tab === tab ? 'true' : 'false');
    });
    draw();
    window.scrollTo(0, 0);
  }
  /* Reset asks first: a second press within four seconds clears the lab. */
  function resetAsks() {
    var b = $('reset');
    var asked = 0;
    b.addEventListener('click', function () {
      if (!asked) {
        b.textContent = 'Clear all?';
        asked = setTimeout(function () {
          asked = 0;
          b.textContent = 'Reset';
        }, 4000);
        return;
      }
      clearTimeout(asked);
      asked = 0;
      b.textContent = 'Reset';
      S = fresh();
      open(S.tab);
      report();
    });
  }
  /** options from a range, and the right tiles by their text. */
  function ready(q) {
    if (q.range) {
      q.options = [];
      for (var v = q.range[0]; v <= q.range[1]; v += 1) q.options.push(String(v));
    }
    if (Array.isArray(q.a))
      q.a = q.a.map(function (t) {
        return q.options.indexOf(String(t));
      });
  }
  /** A table: the first row is the head; on: "row.column" cells to mark. */
  function sheet(ui, rows, title, on) {
    var t = make('table', { cls: 'data' });
    if (title) t.appendChild(text(make('caption'), title));
    rows.forEach(function (r, i) {
      var tr = make('tr');
      r.forEach(function (c, j) {
        var mark = on && on.indexOf(i + '.' + j) >= 0 ? { cls: 'on' } : {};
        tr.appendChild(text(make(i && j ? 'td' : 'th', mark), typeof c === 'number' ? num(c) : c));
      });
      t.appendChild(tr);
    });
    // With large text a wide table moves sideways in its own box, not the whole page.
    var box = make('div', { cls: 'wide' });
    box.appendChild(t);
    $('boards').appendChild(box);
  }
  /** The table as a picture of a question: ['table', rows, title, cells to mark at the end]. */
  function table(ui, a, st) {
    sheet(ui, a[0], a[1], st.done ? a[2] : null);
  }
  /** The end of one task of a step: on to the next open one, or to the next step. */
  function finish(ui, s, count, ok, words, word) {
    var left = [];
    for (var i = 0; i < count; i += 1) if (!ok(i)) left.push(i);
    if (!left.length) return ui.done(words);
    ui.say(words, 'good');
    return ui.button('Next ' + word, function () {
      s.at = left[0];
    });
  }
  function run(lab) {
    L = lab;
    L.practice.forEach(ready);
    L.steps.forEach(function (s) {
      (s.rounds || []).forEach(ready);
    });
    shell();
    S = fresh();
    resume();
    resetAsks();
    /* A piece that a step makes with Kit.piece('h', id, label) is dragged or tapped. */
    var act = function (kind) {
      return function (p, id, start) {
        var step = L.steps.filter(function (s) {
          return s.id === S.tab;
        })[0];
        if (!step || !step[kind === 'tap' ? 'tap' : 'drag']) return;
        if (kind === 'tap') step.tap(S[step.id], p);
        else {
          if (!from) from = JSON.parse(JSON.stringify(S[step.id]));
          step.drag(S[step.id], id, p.x - start.x, start.y - p.y, from);
          if (kind === 'drop') from = null;
        }
        draw();
      };
    };
    Kit.pieces($('scene'), 'h', {
      tap: act('tap'),
      move: act('move'),
      drop: act('drop'),
      cancel: function () {
        from = null;
      },
    });
    open(S.tab);
    report();
  }
  /* ---- Drawings that several labs share: numbers and escaped text only ---- */
  var C = {
    ink: '#0f2542',
    line: '#dce2ea',
    blue: '#1c6fb7',
    tile: '#e8f1fa',
    gold: '#c9a35b',
    deep: '#8a6a24',
    red: '#c23b3b',
    green: '#0e7a5b',
    mute: '#51607a',
  };
  function word(x, y, t, colour, size, anchor) {
    return (
      '<text x="' +
      x +
      '" y="' +
      y +
      '" font-size="' +
      (size || 15) +
      '" font-weight="600" stroke="#fff" stroke-width="3" paint-order="stroke" stroke-opacity="0.85" text-anchor="' +
      (anchor || 'middle') +
      '" fill="' +
      (colour || C.ink) +
      '">' +
      Kit.esc(t) +
      '</text>'
    );
  }
  /** n dots in equal rows; the dots left over stand apart, in red. */
  function dots(n, rows) {
    var cols = Math.floor(n / rows);
    var over = n - rows * cols;
    var g = Math.min(30, 330 / Math.max(cols, over), 150 / (rows + (over ? 1.5 : 0)));
    var x = 180 - ((cols - 1) * g) / 2;
    var y = 84 - ((rows - 1 + (over ? 1.5 : 0)) * g) / 2;
    var m = '';
    for (var i = 0; i < n; i += 1) {
      var left = i >= rows * cols;
      var k = left ? i - rows * cols : i % cols;
      var row = left ? rows + 0.5 : Math.floor(i / cols);
      m +=
        '<circle cx="' +
        (x + k * g) +
        '" cy="' +
        (y + row * g) +
        '" r="' +
        g * 0.36 +
        '" fill="' +
        (left ? C.red : C.blue) +
        '"/>';
    }
    return m;
  }
  /** A number line: o = { min, max, step, marks: [[value, colour, text]], hops: [[a, b, colour, side]] }. */
  function numberLine(o, y) {
    var at = function (v) {
      return Math.round((22 + ((v - o.min) / (o.max - o.min)) * 316) * 10) / 10;
    };
    var late = '';
    var m = '<path d="M10 ' + y + 'H350" stroke="' + C.ink + '" stroke-width="1.5"/>';
    for (var v = o.min; v <= o.max; v += o.step) {
      m += '<path d="M' + at(v) + ' ' + (y - 4) + 'v8" stroke="' + C.ink + '" stroke-width="1.5"/>';
      if (!o.every || Math.round((v - o.min) / o.step) % o.every === 0)
        late += word(at(v), y + 20, num(v), C.mute, 12);
    }
    (o.hops || []).forEach(function (h) {
      var up = h[3] || -1;
      var w = Math.abs(at(h[1]) - at(h[0])) / 2;
      m +=
        '<path d="M' +
        at(h[0]) +
        ' ' +
        (y + up * 5) +
        'Q' +
        (at(h[0]) + at(h[1])) / 2 +
        ' ' +
        (y + up * Math.min(64, 18 + w * 1.2)) +
        ' ' +
        at(h[1]) +
        ' ' +
        (y + up * 5) +
        '" fill="none" stroke="' +
        h[2] +
        '" stroke-width="2"/>';
    });
    m += late;
    (o.marks || []).forEach(function (k) {
      m +=
        '<circle cx="' +
        at(k[0]) +
        '" cy="' +
        y +
        '" r="8" fill="' +
        k[1] +
        '" stroke="' +
        C.ink +
        '" stroke-width="1.5"/>';
      if (k[2]) m += word(at(k[0]), y - (o.hops && o.hops.length ? 34 : 16), k[2], C.ink, 15);
    });
    return m;
  }
  /** Two sets of primes and what they share. */
  function venn(names, left, both, right, piece) {
    var put = function (list, cx, side) {
      return list
        .map(function (p, i) {
          var cols = list.length > 3 ? 2 : 1;
          var rows = Math.ceil(list.length / cols);
          var x = cx + (cols === 2 ? (i % 2 ? 26 : -26) : 0);
          var y = 108 + (Math.floor(i / cols) - (rows - 1) / 2) * 52;
          return (
            '<g' +
            (piece && side !== 'both' ? Kit.piece('h', side + i, 'Prime ' + p + ', ' + side) : '') +
            '><circle cx="' +
            x +
            '" cy="' +
            y +
            '" r="26" fill="transparent"/><circle class="ring" cx="' +
            x +
            '" cy="' +
            y +
            '" r="17" fill="' +
            (side === 'both' ? '#f0dfba' : '#fff') +
            '" stroke="' +
            (side === 'both' ? C.deep : C.blue) +
            '" stroke-width="1.5"/>' +
            word(x, y + 6, String(p), C.ink, 17) +
            '</g>'
          );
        })
        .join('');
    };
    return (
      '<circle cx="132" cy="108" r="92" fill="#e8f1fa" fill-opacity=".7" stroke="' +
      C.blue +
      '" stroke-width="1.5"/><circle cx="228" cy="108" r="92" fill="#e8f1fa" fill-opacity=".7" stroke="' +
      C.blue +
      '" stroke-width="1.5"/>' +
      word(40, 18, names[0], C.blue, 18) +
      word(320, 18, names[1], C.blue, 18) +
      put(left, 84, 'left') +
      put(both, 180, 'both') +
      put(right, 276, 'right')
    );
  }
  /** A pyramid of numbers, top row first; each number is made from the two below it. */
  function pyramid(rows) {
    var h = 44;
    var w = 74;
    return rows
      .map(function (r, i) {
        return r
          .map(function (t, j) {
            var x = 180 + (j - (r.length - 1) / 2) * w;
            var ask = t === '?';
            return (
              '<rect x="' +
              (x - w / 2 + 1) +
              '" y="' +
              (6 + i * h) +
              '" width="' +
              (w - 2) +
              '" height="' +
              (h - 2) +
              '" rx="8" fill="' +
              (ask ? '#f7edd9' : '#fff') +
              '" stroke="' +
              (ask ? C.gold : C.line) +
              '" stroke-width="1.5"/>' +
              word(x, 33 + i * h, typeof t === 'number' ? num(t) : t, ask ? C.deep : C.ink, 18)
            );
          })
          .join('');
      })
      .join('');
  }

  return {
    run: run,
    finish: finish,
    sheet: sheet,
    table: table,
    num: num,
    text: text,
    C: C,
    word: word,
    dots: dots,
    numberLine: numberLine,
    venn: venn,
    pyramid: pyramid,
  };
})();
