// Self-playing walkthrough for demo.html. It drives the demo's real screens:
// show() for navigation, real clicks and typing on the real elements.
// Captions and clip lengths come from tour-data.js, built by voice.sh from narration.json.
(function () {
  'use strict';

  var TEXT = window.TOUR_TEXT || {}, MS = window.TOUR_MS || {};
  var AUDIO = 'audio/';
  var SPEEDS = [1, 1.25, 1.5];

  // Actions: go <section id> | point <selector> | click <selector> |
  // type <selector> <text> [append] | pick <selector> <option> | wait <ms>
  var CHAPTERS = [
    { title: 'The 2 AM call', steps: [
      { say: 'a1', do: [['go', 'b-today'], ['point', '#b-today [data-go="b-call"]']] },
      { say: 'a2', do: [['click', '#b-today [data-go="b-call"]']] },
      { say: 'a3', do: [['type', '#call-name', 'Dorothy Keane'], ['pick', '[data-tour="call-where"]', 'Nursing home or hospice'], ['type', '[data-tour="call-address"]', 'Maple Ridge Care Center, 40 Birch Road'], ['type', '[data-tour="call-time"]', 'About 1:30 AM']] },
      { say: 'a4', do: [['type', '[data-tour="call-caller"]', 'Susan Keane, daughter'], ['type', '[data-tour="call-phone"]', '(555) 014-8834']] },
      { say: 'a5', do: [['click', '[data-tour="call-save"]'], ['point', '#call-done']] },
      { say: 'a6', do: [['click', '#nav button[onclick*="b-cases"]'], ['point', '#case-table tr:nth-child(2)']] }
    ] },
    { title: 'The obituary', steps: [
      { say: 'b1', do: [['go', 'b-today'], ['point', '#b-today a.btn[data-go="b-editor"]']] },
      { say: 'b2', do: [['click', '#b-today a.btn[data-go="b-editor"]'], ['point', '#ed-name']] },
      { say: 'b3', do: [['type', '#ed-story', ' She is survived by her son Paul and four grandchildren.', 'append'], ['point', '#pv-story']] },
      { say: 'b4', do: [['click', '[data-tour="ed-publish"]']] },
      { say: 'b5', do: [['point', '#ed-done']] }
    ] },
    { title: 'Condolences', steps: [
      { say: 'c1', do: [['go', 'b-today'], ['point', '.stat[data-go="b-tributes"]']] },
      { say: 'c2', do: [['click', '.stat[data-go="b-tributes"]'], ['point', '#trib-list .card:first-child']] },
      { say: 'c3', do: [['click', '#trib-list .card:first-child .btn.ok'], ['wait', 500], ['click', '#trib-list .card:first-child .btn.ok']] },
      { say: 'c4', do: [['point', '#trib-list .pill.bad'], ['click', '#trib-list .card:first-child .btn.no']] },
      { say: 'c5', do: [['point', '#trib-done']] }
    ] },
    { title: 'Flowers and donations', steps: [
      { say: 'd1', do: [['go', 'f-obit'], ['point', '#f-obit [data-go="f-flowers"]']] },
      { say: 'd2', do: [['wait', 2200], ['click', '#f-obit [data-go="f-flowers"]']] },
      { say: 'd3', do: [['click', '#flower-grid .pick:first-child'], ['type', '[data-tour="flower-name"]', 'Carol Jensen'], ['type', '[data-tour="flower-message"]', 'Thinking of you all. With love, Carol']] },
      { say: 'd4', do: [['click', '[data-tour="flower-order"]'], ['point', '#flower-done']] },
      { say: 'd5', do: [['go', 'b-flowers'], ['point', '[data-tour="flower-share"]']] },
      { say: 'd6', do: [['go', 'f-donate'], ['point', '#donate-grid']] }
    ] },
    { title: 'Paperwork', steps: [
      { say: 'e1', do: [['go', 'b-today'], ['point', '#b-today [data-go="b-paper"]']] },
      { say: 'e2', do: [['click', '#b-today [data-go="b-paper"]']] },
      { say: 'e3', do: [['point', '#paper-count'], ['point', '#paper-list label:nth-child(4)']] },
      { say: 'e4', do: [['click', '#paper-list label:nth-child(4) input']] },
      { say: 'e5', do: [['point', '#paper-count']] }
    ] },
    { title: 'Prices', steps: [
      { say: 'f1', do: [['go', 'b-prices'], ['point', '#price-edit']] },
      { say: 'f2', do: [['type', '[data-price="7"]', '1595']] },
      { say: 'f3', do: [['click', '[data-tour="price-save"]']] },
      { say: 'f4', do: [['click', '[data-tour="price-see"]'], ['point', '#package-grid .card:nth-child(3)']] },
      { say: 'f5', do: [['point', '#price-table tr:nth-child(8)']] }
    ] },
    { title: 'Getting paid', steps: [
      { say: 'g1', do: [['go', 'b-cases'], ['point', '#whitaker-case']] },
      { say: 'g2', do: [['point', '[data-tour="case-balance"]'], ['click', '#whitaker-case [data-go="b-pay"]']] },
      { say: 'g3', do: [['point', '[data-tour="pay-table"]']] },
      { say: 'g4', do: [['click', '[data-tour="pay-link"]']] }
    ] },
    { title: 'After the service', steps: [
      { say: 'h1', do: [['go', 'b-after'], ['point', '[data-tour="after-card"]']] },
      { say: 'h2', do: [['point', '[data-tour="after-card"]']] },
      { say: 'h3', do: [['go', 'b-today'], ['point', '.stat[data-go="b-leads"]'], ['click', '.stat[data-go="b-leads"]']] },
      { say: 'h4', do: [['point', '[data-tour="lead-first"]']] },
      { say: 'h5', do: [['point', '.switch']] }
    ] }
  ];

  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var CANCEL = {};
  var run = 0, active = false, playing = false, finished = false, wandered = false;
  var chapter = 0, speedIdx = 0, muted = false, before = 'f-home';
  var audio = new Audio(), voiceSilent = null, hot = null;

  // Starting state of everything the demo lets a visitor change.
  var keep = {
    cases: CASES.slice(), tribs: TRIBS.slice(),
    paper: PAPER.map(function (p) { return p[1]; }),
    prices: PRICES.map(function (p) { return p[1]; }),
    arr: arrOn.slice()
  };

  function $(id) { return document.getElementById(id); }

  var start = document.createElement('button');
  start.className = 'tour-start';
  start.textContent = 'Watch the walkthrough';
  document.querySelector('.bar-inner').appendChild(start);

  var dock = document.createElement('div');
  dock.id = 'tour';
  dock.hidden = true;
  dock.setAttribute('role', 'region');
  dock.setAttribute('aria-label', 'Walkthrough');
  dock.innerHTML = '<div class="tour-in">' +
    '<div class="tour-rail">' + CHAPTERS.map(function (c, i) {
      return '<button data-ch="' + i + '"><b>' + (i + 1) + '</b> ' + c.title + '</button>';
    }).join('') + '</div>' +
    '<label class="tour-pick">Chapter <select id="tour-pick">' + CHAPTERS.map(function (c, i) {
      return '<option value="' + i + '">' + (i + 1) + '. ' + c.title + '</option>';
    }).join('') + '</select></label>' +
    '<div class="tour-body"><div class="tour-where" id="tour-where"></div><p id="tour-cap" aria-live="polite"></p></div>' +
    '<div class="tour-ctl">' +
      '<button id="tour-play" class="main"></button>' +
      '<button id="tour-again">Restart chapter</button>' +
      '<button id="tour-speed"></button>' +
      '<button id="tour-sound"></button>' +
      '<button id="tour-exit">Exit</button>' +
    '</div></div>';
  document.body.appendChild(dock);

  var cursor = document.createElement('div');
  cursor.id = 'tour-cursor';
  cursor.hidden = true;
  cursor.setAttribute('aria-hidden', 'true');
  cursor.innerHTML = '<svg width="26" height="26" viewBox="0 0 24 24"><path d="M5 2.5v17l4.6-4.2 3 6.6 2.9-1.3-3-6.5 6.3-.5z" fill="#1c2f25" stroke="#fff" stroke-width="1.4" stroke-linejoin="round"/></svg>';
  document.body.appendChild(cursor);

  function fit() { document.body.style.paddingBottom = active ? dock.offsetHeight + 'px' : ''; }

  function paint() {
    dock.querySelectorAll('[data-ch]').forEach(function (b) {
      var on = +b.getAttribute('data-ch') === chapter;
      b.className = on ? 'on' : '';
      if (on) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current');
    });
    $('tour-pick').value = chapter;
    $('tour-where').textContent = 'Chapter ' + (chapter + 1) + ' of ' + CHAPTERS.length + ' · ' + CHAPTERS[chapter].title;
    $('tour-play').textContent = finished ? 'Play again' : playing ? 'Pause' : 'Play';
    $('tour-speed').textContent = 'Speed ' + SPEEDS[speedIdx] + 'x';
    $('tour-sound').textContent = muted ? 'Sound off' : 'Sound on';
    $('tour-sound').setAttribute('aria-pressed', String(!muted));
    fit();
  }

  // Counts only while playing, so pause holds every step where it is.
  function sleep(ms, tok) {
    return new Promise(function (resolve, reject) {
      var left = ms;
      (function tick() {
        if (tok !== run) return reject(CANCEL);
        if (left <= 0) return resolve();
        setTimeout(function () { if (playing) left -= 50 * SPEEDS[speedIdx]; tick(); }, 50);
      })();
    });
  }

  function playClip() {
    var p = audio.play();
    if (p) p.catch(function (e) {
      if (e && e.name === 'AbortError') return;
      if (voiceSilent) voiceSilent();
    });
  }
  function stopVoice() {
    audio.pause();
    audio.onended = audio.onerror = null;
    voiceSilent = null;
  }
  // Resolves when the clip ends. A clip that fails or is blocked holds the caption for its recorded length.
  function speak(key, tok) {
    var ms = MS[key] || Math.max(2500, (TEXT[key] || '').length * 65);
    var clip = new Promise(function (resolve, reject) {
      var over = false;
      audio.onended = function () { if (!over) { over = true; voiceSilent = null; resolve(); } };
      voiceSilent = audio.onerror = function () {
        if (over) return;
        over = true; voiceSilent = null;
        sleep(ms, tok).then(resolve, reject);
      };
      audio.src = AUDIO + key + '.mp3';
      audio.defaultPlaybackRate = audio.playbackRate = SPEEDS[speedIdx];
      audio.muted = muted;
      if (playing) playClip();
    });
    return Promise.race([clip, sleep(ms + 4000, tok)]);
  }

  function clearHot() { if (hot) hot.classList.remove('tour-hot'); hot = null; }

  async function moveTo(t, tok) {
    clearHot();
    t.scrollIntoView({ block: 'center', inline: 'nearest', behavior: reduced ? 'auto' : 'smooth' });
    await sleep(reduced ? 50 : 450, tok);
    var r = t.getBoundingClientRect(), room = window.innerHeight - dock.offsetHeight;
    if (r.bottom > room - 8) {
      window.scrollBy(0, r.bottom - room + 24);
      await sleep(reduced ? 50 : 300, tok);
      r = t.getBoundingClientRect();
    }
    cursor.style.transform = 'translate(' + (r.left + Math.min(r.width / 2, 120)) + 'px,' + (r.top + Math.min(r.height / 2, 40)) + 'px)';
    await sleep(reduced ? 50 : 550, tok);
  }

  async function act(a, tok) {
    if (a[0] === 'go') { clearHot(); show(a[1]); return sleep(400, tok); }
    if (a[0] === 'wait') return sleep(a[1], tok);
    var t = document.querySelector(a[1]);
    if (!t) { console.warn('tour: nothing matches ' + a[1] + ', step skipped'); return; }
    await moveTo(t, tok);
    if (a[0] === 'point') {
      hot = t; t.classList.add('tour-hot');
      return sleep(900, tok);
    }
    if (a[0] === 'click') {
      cursor.classList.add('press');
      await sleep(220, tok);
      cursor.classList.remove('press');
      t.click();
      return sleep(500, tok);
    }
    hot = t; t.classList.add('tour-hot');
    if (a[0] === 'pick') {
      await sleep(300, tok);
      t.value = a[2];
      t.dispatchEvent(new Event('change', { bubbles: true }));
      return sleep(400, tok);
    }
    if (a[0] === 'type') {
      if (a[3] !== 'append') t.value = '';
      for (var i = 0; i < a[2].length; i++) {
        t.value += a[2].charAt(i);
        t.dispatchEvent(new Event('input', { bubbles: true }));
        await sleep(32, tok);
      }
      return sleep(300, tok);
    }
  }

  async function doAll(list, tok) {
    await sleep(500, tok);
    for (var i = 0; i < list.length; i++) await act(list[i], tok);
  }

  async function runChapter(i, tok) {
    var steps = CHAPTERS[i].steps;
    for (var s = 0; s < steps.length; s++) {
      $('tour-cap').textContent = TEXT[steps[s].say] || '';
      fit();
      await Promise.all([speak(steps[s].say, tok), doAll(steps[s].do || [], tok)]);
      await sleep(350, tok);
    }
  }

  function reset() {
    CASES.splice.apply(CASES, [0, CASES.length].concat(keep.cases));
    TRIBS.splice.apply(TRIBS, [0, TRIBS.length].concat(keep.tribs));
    PAPER.forEach(function (p, i) { p[1] = keep.paper[i]; });
    PRICES.forEach(function (p, i) { p[1] = keep.prices[i]; });
    window.arrOn = keep.arr.slice();
    window.flowerPick = -1;
    window.donatePick = 1;
    document.querySelectorAll('main input, main select, main textarea').forEach(function (f) {
      if (f.type === 'checkbox') f.checked = f.defaultChecked;
      else if (f.tagName === 'SELECT') f.selectedIndex = Math.max(0, Array.prototype.findIndex.call(f.options, function (o) { return o.defaultSelected; }));
      else f.value = f.defaultValue;
    });
    document.querySelectorAll('main .done').forEach(function (d) { d.className = 'done'; });
    renderObits(); renderFlowers(); renderDonate(); renderPrices(); renderArr(); preview(); renderTribs(); renderPaper(); renderCases(); plan(1);
    $('whitaker-case').hidden = false;
    $('callahan-case').hidden = true;
  }

  function play(i) {
    var tok = ++run;
    stopVoice(); clearHot(); reset();
    chapter = i; playing = true; finished = false; wandered = false;
    paint();
    runChapter(i, tok).then(function () {
      return sleep(900, tok);
    }).then(function () {
      if (i + 1 < CHAPTERS.length) return play(i + 1);
      playing = false; finished = true; clearHot(); paint();
    }).catch(function (e) { if (e !== CANCEL) throw e; });
  }

  function pause() { playing = false; audio.pause(); paint(); }
  function resume() {
    if (finished) return play(0);
    if (wandered) return play(chapter);
    playing = true;
    if (voiceSilent && audio.paused) playClip();
    paint();
  }

  function open() {
    if (active) return;
    active = true;
    before = current[activeSide];
    dock.hidden = false; cursor.hidden = false;
    document.body.classList.add('touring');
    play(0);
  }
  function close() {
    run++;
    stopVoice(); clearHot();
    active = playing = false;
    reset();
    dock.hidden = true; cursor.hidden = true;
    document.body.classList.remove('touring');
    fit();
    show(before);
    start.focus();
  }

  start.onclick = open;
  $('tour-play').onclick = function () { if (playing) pause(); else resume(); };
  $('tour-again').onclick = function () { play(chapter); };
  $('tour-exit').onclick = close;
  $('tour-speed').onclick = function () {
    speedIdx = (speedIdx + 1) % SPEEDS.length;
    audio.defaultPlaybackRate = audio.playbackRate = SPEEDS[speedIdx];
    paint();
  };
  $('tour-sound').onclick = function () { muted = !muted; audio.muted = muted; paint(); };
  $('tour-pick').onchange = function () { play(+this.value); };
  dock.querySelector('.tour-rail').onclick = function (e) {
    var b = e.target.closest('[data-ch]');
    if (b) play(+b.getAttribute('data-ch'));
  };
  // A real click on the demo pauses playback. Play then restarts the chapter so its steps find their screens.
  document.addEventListener('pointerdown', function (e) {
    if (!active || !e.isTrusted || dock.contains(e.target)) return;
    wandered = true;
    if (playing) pause();
  }, true);
  window.addEventListener('resize', fit);
})();
