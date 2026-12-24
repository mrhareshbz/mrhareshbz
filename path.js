/* Mr Hares' Math Lab: "My Path" and "Next Up".
   My Path: the class page and module pages show each student their own progress and their own next step.
   Next Up: lesson pages end with a card for the next lesson, and phones get a fixed bar with the lesson parts.
   Reads the progress that rewards.js already saves. It stores nothing new about the student.
   To add a lesson: add one line to INFO (and add the lesson to LESSONS and NUMS in rewards.js). */
(function () {
  'use strict';
  var R = window.HBZRewards;
  if (!R) return;
  var INFO = {
    '5-1': 'thumb-l1.jpg', '5-2': 'thumb-l2.jpg', '5-3': 'thumb-l3.jpg', '5-4': 'thumb-l4.jpg', '5-5': 'thumb-l5.jpg', '5-6': 'thumb-l6.jpg',
    '6-1': 'thumb-6-1.jpg', '6-2': 'thumb-6-2.jpg', '6-3': 'thumb-6-3.jpg'
  };
  var page = location.pathname.split('/').pop().replace(/\.html$/, '');
  /* lessons in teaching order, whatever order they were added in */
  var ORDER = R.NUMS.slice().sort(function (a, b) { a = a.split('-'); b = b.split('-'); return a[0] - b[0] || a[1] - b[1]; });
  var LOCK = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><rect x="5" y="10.5" width="14" height="10" rx="2.5" fill="currentColor"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" fill="none" stroke="currentColor" stroke-width="2.4"/></svg>';
  var TICK = '<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M5 12.5l4.6 4.6L19 7.5" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  function name(n) { return R.LESSONS[R.NUMS.indexOf(n)]; }
  function stream() {
    var me = R.student(), st = me && R.streamOf(me.cls);
    return st || (location.hash === '#general' ? 'general' : 'advanced');
  }
  function url(n) { return 'lesson-' + n + '.html#' + stream(); }
  /* steps: 0 = video, 1 to 3 = quizzes */
  function info(n) {
    var s = R.lessonState(R.NUMS.indexOf(n) + 1), steps = [!!s.watched], i;
    for (i = 0; i < 3; i++) steps.push(s.best[i] !== null && s.best[i] !== undefined);
    var count = steps.filter(Boolean).length;
    return { n: n, count: count, done: count === 4, next: steps.indexOf(false), low: s.best.findIndex(function (b) { return b !== null && b !== undefined && b < 3; }) + 1 };
  }
  function stepText(i) { return i === 0 ? 'Watch the video' : 'Quiz ' + i + ' · ' + R.QN[i - 1]; }
  /* the student's next lesson: carry on from the furthest lesson they opened, then go back for any gaps */
  function current(list) {
    var all = list.map(info), last = -1, i;
    all.forEach(function (x, j) { if (x.count) last = j; });
    if (last < 0) return all[0];
    for (i = last; i < all.length; i++) if (!all[i].done) return all[i];
    for (i = 0; i < last; i++) if (!all[i].done) return all[i];
    return null;
  }
  function inModule(m) { return ORDER.filter(function (n) { return n.split('-')[0] === String(m); }); }
  function bar(pct, label) { return '<div class="mp-bar" role="img" aria-label="' + label + '"><i style="width:' + pct + '%"></i></div>'; }
  function stepsPct(list, total) { return Math.round(list.reduce(function (t, n) { return t + info(n).count; }, 0) / (4 * (total || list.length)) * 100); }
  function goLink(x, text) { return '<a class="go" data-keep data-go="' + x.n + ':' + x.next + '" href="' + url(x.n) + '">' + text + '</a>'; }

  /* ---------- class page ---------- */
  function classPage() {
    var side = document.querySelector('.band .side');
    if (!side) return;
    var c = current(ORDER), fresh = ORDER[ORDER.length - 1], h;
    if (!c) {
      h = '<h3>MY PATH</h3><p class="mp-title">You are up to date!</p>' + bar(100, 'All lessons finished') +
        '<p class="small">All ' + ORDER.length + ' lessons finished. New lessons are added each week.</p><a class="go" href="my-stars.html">See my stars and badges</a>';
    } else {
      var started = ORDER.some(function (n) { return info(n).count; });
      h = '<h3>' + (started ? 'CARRY ON FROM HERE' : 'START HERE') + '</h3><p class="small">Lesson ' + c.n + '</p><p class="mp-title">' + name(c.n) + '</p>' +
        bar(c.count * 25, c.count + ' of 4 steps done') +
        '<p class="small">' + c.count + ' of 4 steps done · Next: <b>' + stepText(c.next) + '</b></p>' + goLink(c, started ? 'Carry on →' : 'Start Lesson ' + c.n + ' →') +
        (c.n !== fresh ? '<p class="mp-new">Newest lesson: <a data-keep href="' + url(fresh) + '">' + fresh + ' ' + name(fresh) + '</a></p>' : '');
    }
    side.innerHTML = h;
    document.querySelectorAll('.mod.ready').forEach(function (a) {
      var m = (a.getAttribute('href').match(/module-(\d+)/) || [])[1], list = inModule(m), t = a.querySelector('.mt');
      if (!list.length || !t) return;
      var d = list.filter(function (n) { return info(n).done; }).length, old = t.querySelector('.mp-mod');
      if (old) old.remove();
      t.insertAdjacentHTML('beforeend', '<span class="mp-mod">' + bar(stepsPct(list), d + ' of ' + list.length + ' lessons finished') + '<span>' + (d === list.length ? '✓ All finished' : d + ' of ' + list.length + ' finished') + '</span></span>');
    });
  }

  /* ---------- module pages ---------- */
  var locked = null;
  function modulePage(m) {
    var side = document.querySelector('.band .side'), list = inModule(m);
    if (!side || !list.length) return;
    if (!locked) locked = [].map.call(side.querySelectorAll('li:not(.ok)'), function (li) {
      var n = li.querySelector('.n').textContent.trim();
      return { n: n, t: li.textContent.replace(n, '').replace(/Locked\s*$/, '').trim() };
    });
    var c = current(list), d = list.filter(function (n) { return info(n).done; }).length;
    var nodes = list.map(function (n) {
      var x = info(n), on = c && c.n === n;
      return '<li><a data-keep class="mp-node' + (x.done ? ' done' : on ? ' on' : x.count ? ' part' : '') + '" style="--p:' + x.count * 25 + '%" href="' + url(n) + '"' + (on ? ' aria-current="step"' : '') +
        ' aria-label="Lesson ' + n + ' ' + name(n) + ', ' + (x.done ? 'finished' : x.count + ' of 4 steps done') + '"><span>' + (x.done ? TICK : n) + '</span></a><small>' + (x.done ? n : on ? 'You are here' : '') + '</small></li>';
    }).concat(locked.map(function (l) {
      return '<li><span class="mp-node lock" role="img" aria-label="Lesson ' + l.n + ' ' + l.t + ', not added yet" title="' + l.t + ' · not added yet"><span>' + LOCK + '</span></span><small>' + l.n + '</small></li>';
    }));
    side.innerHTML = '<h3>MY PATH</h3><ol class="mp-path">' + nodes.join('') + '</ol>' +
      (c ? '<p class="mp-title">' + c.n + ' ' + name(c.n) + '</p><p class="small">' + c.count + ' of 4 steps done · Next: <b>' + stepText(c.next) + '</b></p>' + goLink(c, c.count || d ? 'Carry on →' : 'Start Lesson ' + c.n + ' →')
        : '<p class="mp-title">' + (locked.length ? 'You are up to date!' : 'Module finished!') + '</p><p class="small">' + (locked.length ? 'You finished every lesson that is ready. More are on the way.' : 'You finished all ' + list.length + ' lessons. Brilliant work.') + '</p><a class="go" href="my-stars.html">See my stars and badges</a>');
    document.querySelectorAll('.les.ready').forEach(function (a) {
      var n = (a.getAttribute('href').match(/lesson-(\d+-\d+)/) || [])[1], g = a.querySelector('.go');
      if (!n || !g || R.NUMS.indexOf(n) < 0) return;
      var x = info(n);
      a.classList.toggle('mp-done', x.done);
      g.textContent = x.done ? '✓ Finished' : x.count ? 'Carry on →' : 'Start →';
    });
  }

  /* ---------- lesson pages ---------- */
  function nextCard(n) {
    var i = ORDER.indexOf(n), runner = document.getElementById('runner');
    if (i < 0 || !runner) return;
    var nx = ORDER[i + 1], pv = ORDER[i - 1], mod = n.split('-')[0], x = info(n), el = document.getElementById('mp-next');
    if (!el) { el = document.createElement('nav'); el.id = 'mp-next'; el.setAttribute('aria-label', 'Next and previous lesson'); runner.insertAdjacentElement('afterend', el); }
    /* shown only when all three quizzes are done, so nothing distracts from them */
    var quizzes = R.lessonState(R.NUMS.indexOf(n) + 1).best.every(function (b) { return b !== null && b !== undefined; });
    el.hidden = !quizzes;
    if (!quizzes) { el.innerHTML = ''; return; }
    var newMod = nx && nx.split('-')[0] !== mod;
    var html = nx
      ? '<a class="mp-card' + ' ready' + '" data-keep href="' + url(nx) + '"><img src="' + INFO[nx] + '" alt="" loading="lazy"><span class="mp-t"><small>' +
        (x.done ? '✓ LESSON FINISHED · ' : '✓ QUIZZES DONE · ') + (newMod ? 'NEXT UP: MODULE ' + nx.split('-')[0] : 'NEXT UP') + '</small><b>' + nx + ' ' + name(nx) + '</b><em>' +
        (x.low ? 'Tip: try Quiz ' + x.low + ' again first to boost your score.' : x.done ? 'Great work. You are ready for this one.' : 'Great work. Watch the video too, to finish this lesson.') + '</em></span><span class="mp-go">Next lesson →</span></a>'
      : '<a class="mp-card' + ' ready' + '" data-keep href="module-' + mod + '.html#' + stream() + '"><span class="mp-t"><small>' + (x.done ? '✓ LESSON FINISHED' : '✓ QUIZZES DONE') + '</small><b>' +
        'You are up to date!' + '</b><em>The next lesson will appear on the Module ' + mod + ' page.</em></span><span class="mp-go">Back to Module ' + mod + ' →</span></a>';
    el.innerHTML = html + (pv ? '<a class="mp-prev" data-keep href="' + url(pv) + '">← Previous lesson: ' + pv + ' ' + name(pv) + '</a>' : '');
  }

  /* the four parts of a lesson: id, icon, short name, full name */
  var PARTS = [['watch', '▶', 'Video', 'Video'], ['slides', '▤', 'Slides', 'Slides'], ['learn', 'Aa', 'Words', 'Key words'], ['quiz', '?', 'Quiz', 'Quizzes']];
  /* lessons with worksheet-N.pdf and worksheet-N.jpg on the site */
  var SHEETS = ['5-1', '5-2', '5-3', '5-4', '5-5', '5-6', '6-1', '6-2', '6-3'];
  /* lessons with a worked example video: worked-N.mp4, worked-N.jpg and worked-N.vtt */
  var WORKED = { '6-3': '1 min 41 s' };
  function $(id) { return document.getElementById(id); }

  /* slides on the whole screen; on an upright phone the slide is turned sideways so it is as big as possible */
  function slideViewer(track) {
    var imgs = [].slice.call(track.querySelectorAll('img')), at = 0, d = document.createElement('dialog');
    var side = window.matchMedia('(orientation:portrait) and (max-width:900px)');
    if (!d.showModal) return null; /* very old browsers keep the ordinary slides */
    d.className = 'mp-view'; d.setAttribute('aria-label', 'Slides, full screen');
    d.innerHTML = '<div class="mp-stage"><img alt=""><button type="button" class="v-prev" aria-label="Previous slide">‹</button><button type="button" class="v-next" aria-label="Next slide">›</button><button type="button" class="v-close" aria-label="Close full screen">✕</button><span class="v-n" aria-live="polite"></span></div>';
    document.body.appendChild(d);
    var img = d.querySelector('img'), pv = d.querySelector('.v-prev'), nx = d.querySelector('.v-next'), x0 = null;
    function go(i) {
      at = Math.max(0, Math.min(imgs.length - 1, i));
      img.src = imgs[at].src; img.alt = imgs[at].alt;
      d.querySelector('.v-n').textContent = (at + 1) + ' / ' + imgs.length;
      pv.disabled = at === 0; nx.disabled = at === imgs.length - 1;
      if (imgs[at + 1]) new Image().src = imgs[at + 1].src;
    }
    pv.addEventListener('click', function () { go(at - 1); });
    nx.addEventListener('click', function () { go(at + 1); });
    d.querySelector('.v-close').addEventListener('click', function () { d.close(); });
    d.addEventListener('keydown', function (e) { if (e.key === 'ArrowRight') { e.preventDefault(); go(at + 1); } if (e.key === 'ArrowLeft') { e.preventDefault(); go(at - 1); } });
    d.addEventListener('pointerdown', function (e) { x0 = e.isPrimary ? [e.clientX, e.clientY] : null; });
    d.addEventListener('pointercancel', function () { x0 = null; });
    d.addEventListener('pointerup', function (e) {
      if (!x0) return;
      var m = side.matches ? e.clientY - x0[1] : e.clientX - x0[0]; x0 = null;
      if (Math.abs(m) > 45) go(at + (m < 0 ? 1 : -1));
    });
    d.addEventListener('close', function () { document.documentElement.classList.remove('mp-noscroll'); track.scrollLeft = at * (track.clientWidth + 12); });
    return function (i) { go(i); document.documentElement.classList.add('mp-noscroll'); d.showModal(); };
  }

  function lessonPage(n) {
    nextCard(n);
    document.body.classList.add('mp-lesson');
    var track = $('track'), vid = $('vid'), slide = 0, now = 'watch';

    /* pictures beside the key words */
    if (window.HBZWords) document.querySelectorAll('.vrow').forEach(function (r) {
      var pic = HBZWords.get(r.querySelector('b').textContent.trim());
      r.querySelector('p').innerHTML = r.querySelector('p').innerHTML.replace(/\((\w+), (\w+)\)/g, '($1,&nbsp;$2)'); /* keep (1, 4) on one line */
      if (pic) { r.classList.add('pic'); r.insertAdjacentHTML('afterbegin', '<span class="mp-pic">' + pic + '</span>'); }
    });

    /* put each part in its own panel, so one shows at a time */
    var panels = {}, steps = PARTS.map(function (p) { return $(p[0]); });
    steps.forEach(function (st, i) {
      var box = document.createElement('section'), el = st, nx;
      box.className = 'mp-panel'; box.setAttribute('aria-labelledby', 'mp-h-' + PARTS[i][0]);
      st.querySelector('h2').id = 'mp-h-' + PARTS[i][0];
      st.parentNode.insertBefore(box, st);
      while (el && el !== steps[i + 1]) { nx = el.nextSibling; box.appendChild(el); el = nx; }
      if (steps[i + 1]) box.insertAdjacentHTML('beforeend', '<div class="mp-on"><button type="button" class="btn" data-part="' + PARTS[i + 1][0] + '">Next: ' + PARTS[i + 1][3] + ' →</button></div>');
      panels[PARTS[i][0]] = box;
    });
    var worked = null;
    if (WORKED[n]) {
      panels.watch.querySelector('.mp-on').insertAdjacentHTML('beforebegin', '<div class="mp-wk"><h3>Watch one worked out</h3><p>One question, solved slowly, step by step. ' + WORKED[n] + '</p><div class="player"><video id="worked" src="worked-' + n + '.mp4" poster="worked-' + n + '.jpg" controls playsinline preload="none"><track kind="captions" srclang="en" label="English" src="worked-' + n + '.vtt"></video></div></div>');
      worked = $('worked');
      worked.addEventListener('play', function () { if (vid) vid.pause(); });
      if (vid) vid.addEventListener('play', function () { worked.pause(); });
    }
    if (SHEETS.indexOf(n) >= 0) {
      var href = 'href="worksheet-' + n + '.pdf" download="Lesson ' + n + ' Worksheet.pdf"';
      panels.learn.querySelector('.mp-on').insertAdjacentHTML('beforebegin', '<div class="card mp-ws"><img src="worksheet-' + n + '.jpg" alt="" width="300" height="424" loading="lazy"><div><h3>Practise on paper</h3><p>One page with three levels: Support, Core and Challenge. Print it, or type your answers on it.</p><a class="btn ghost" ' + href + '>Download the worksheet</a></div></div>');
      $('qcards').insertAdjacentHTML('beforebegin', '<p class="mp-wl">Want to practise first? <a ' + href + '>Download the worksheet</a></p>');
    }

    function bar(cls, full) {
      var nav = document.createElement('nav');
      nav.className = cls; nav.setAttribute('aria-label', 'Lesson parts');
      nav.innerHTML = PARTS.map(function (p, i) { return '<button type="button" data-part="' + p[0] + '"><i aria-hidden="true">' + (full ? i + 1 : p[1]) + '</i><span>' + p[full ? 3 : 2] + '</span></button>'; }).join('');
      return nav;
    }
    var tabs = bar('mp-tabs'), strip = bar('mp-strip', true);
    document.body.appendChild(tabs);
    panels.watch.parentNode.insertBefore(strip, panels.watch);

    function ticks() {
      var x = info(n), w = R.lessonState(R.NUMS.indexOf(n) + 1).watched, q = x.count - (w ? 1 : 0);
      [tabs, strip].forEach(function (nav, full) {
        nav.children[0].classList.toggle('ok', !!w);
        nav.children[3].classList.toggle('ok', q === 3);
        nav.children[3].querySelector('span').textContent = q && q < 3 ? (full ? 'Quizzes ' : 'Quiz ') + q + '/3' : PARTS[3][full ? 3 : 2];
      });
    }
    function show(id, still) {
      if (track && now === 'slides' && track.clientWidth) slide = Math.round(track.scrollLeft / (track.clientWidth + 12));
      var moved = now !== id; now = id;
      PARTS.forEach(function (p) { panels[p[0]].hidden = p[0] !== id; });
      document.querySelectorAll('.mp-tabs button,.mp-strip button').forEach(function (b) { if (b.dataset.part === id) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
      document.querySelectorAll('.menu a[href^="#"]').forEach(function (a) { a.classList.toggle('mp-here', a.getAttribute('href') === '#' + id && !/^m-q/.test(a.id)); });
      if (id !== 'watch' && vid && !vid.paused) vid.pause();
      if (id !== 'watch' && worked) worked.pause();
      if (id === 'slides' && moved && track) track.scrollLeft = slide * (track.clientWidth + 12);
      try { sessionStorage.setItem('hbz-tab', n + ':' + id); } catch (e) {}
      if (still) return;
      var run = $('runner'), to = id === 'quiz' && !run.hidden ? run : strip.offsetParent ? strip : panels[id];
      if (to !== strip || to.getBoundingClientRect().top < 0) to.scrollIntoView({ block: 'start' });
    }
    ticks();
    document.addEventListener('click', function (e) { var b = e.target.closest('button[data-part]'); if (b) show(b.dataset.part); });

    /* these run before the page's own click code, so the right part is open when it scrolls or plays */
    document.addEventListener('click', function (e) {
      if (e.target.closest('.qz') && now !== 'quiz') show('quiz', true);
      if (e.target.closest('[data-jump]')) { show('watch', true); back.hidden = false; }
    }, true);
    var back = document.createElement('button');
    back.type = 'button'; back.className = 'btn green mp-back'; back.hidden = true; back.textContent = '← Back to my quiz';
    back.addEventListener('click', function () { back.hidden = true; show('quiz'); });
    document.querySelector('.player').insertAdjacentElement('afterend', back);

    document.querySelectorAll('.menu a[href^="#"]').forEach(function (a) {
      a.addEventListener('click', function (e) {
        e.preventDefault(); /* a plain #link would make the page forget the student's class */
        show(/^m-q/.test(a.id) ? 'quiz' : a.getAttribute('href').slice(1));
      });
    });

    var open = track && slideViewer(track);
    if (open) {
      var here = function () { return Math.round(track.scrollLeft / (track.clientWidth + 12)); };
      document.querySelector('.dctl').insertAdjacentHTML('beforebegin', '<button type="button" class="btn mp-full"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/></svg>Full screen</button>');
      document.querySelector('.mp-full').addEventListener('click', function () { open(here()); });
      track.addEventListener('click', function (e) { if (e.target.tagName === 'IMG') open(here()); });
    }

    var pill = $('done-pill');
    if (pill) new MutationObserver(function () { nextCard(n); ticks(); }).observe(pill, { childList: true, characterData: true, subtree: true });

    /* arrive at the exact step chosen by "Carry on", or stay on the same part after a refresh */
    var go = null, tab = null;
    try { go = sessionStorage.getItem('hbz-go'); sessionStorage.removeItem('hbz-go'); tab = sessionStorage.getItem('hbz-tab'); } catch (e) {}
    go = go && go.split(':')[0] === n ? +go.split(':')[1] : null;
    tab = tab && tab.split(':')[0] === n && go === null ? tab.split(':')[1] : 'watch';
    show(go > 0 ? 'quiz' : panels[tab] ? tab : 'watch', true);
    if (go > 0) setTimeout(function () { var q = document.querySelector('.qz[data-k="' + (go - 1) + '"]'); if (q) q.click(); }, 350);
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest('[data-go]');
    if (a) try { sessionStorage.setItem('hbz-go', a.dataset.go); } catch (x) {}
  });

  window.HBZPath = { info: info, current: current, stream: stream }; /* used by module.js */

  function draw() {
    var m;
    if (page === 'grade-8') classPage();
    else if ((m = page.match(/^module-(\d+)$/))) modulePage(m[1]);
  }
  var L = page.match(/^lesson-(\d+-\d+)$/);
  if (L) lessonPage(L[1]); else draw();
  addEventListener('hashchange', function () { if (L) nextCard(L[1]); else draw(); });
  /* coming back with the back button shows the newest progress */
  addEventListener('pageshow', function (e) { if (e.persisted) { if (L) nextCard(L[1]); else draw(); } });
})();
