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
    var newMod = nx && nx.split('-')[0] !== mod;
    var html = nx
      ? '<a class="mp-card' + (x.done ? ' ready' : '') + '" data-keep href="' + url(nx) + '"><img src="' + INFO[nx] + '" alt="" loading="lazy"><span class="mp-t"><small>' +
        (x.done ? '✓ LESSON FINISHED · ' : '') + (newMod ? 'NEXT UP: MODULE ' + nx.split('-')[0] : 'NEXT UP') + '</small><b>' + nx + ' ' + name(nx) + '</b><em>' +
        (x.done ? (x.low ? 'Tip: try Quiz ' + x.low + ' again first to boost your score.' : 'Great work. You are ready for this one.') : 'Finish all 4 steps here first if you can: ' + x.count + ' of 4 done.') + '</em></span><span class="mp-go">Next lesson →</span></a>'
      : '<a class="mp-card' + (x.done ? ' ready' : '') + '" data-keep href="module-' + mod + '.html#' + stream() + '"><span class="mp-t"><small>' + (x.done ? '✓ LESSON FINISHED' : 'NEWEST LESSON') + '</small><b>' +
        (x.done ? 'You are up to date!' : 'This is the newest lesson') + '</b><em>The next lesson will appear on the Module ' + mod + ' page.</em></span><span class="mp-go">Back to Module ' + mod + ' →</span></a>';
    el.innerHTML = html + (pv ? '<a class="mp-prev" data-keep href="' + url(pv) + '">← Previous lesson: ' + pv + ' ' + name(pv) + '</a>' : '');
  }

  var PARTS = [['watch', '▶', 'Video'], ['slides', '▤', 'Slides'], ['learn', 'Aa', 'Words'], ['quiz', '?', 'Quiz']];
  function smooth() { return window.matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth'; }
  function jump(id) {
    var r = document.getElementById('runner'), t = document.getElementById(id);
    if (id === 'quiz' && r && !r.hidden) t = r; /* go back to the quiz they have open */
    if (t) t.scrollIntoView({ behavior: smooth(), block: 'start' });
  }
  function lessonPage(n) {
    nextCard(n);
    document.body.classList.add('mp-lesson');
    var nav = document.createElement('nav');
    nav.className = 'mp-tabs'; nav.setAttribute('aria-label', 'Lesson parts');
    nav.innerHTML = PARTS.map(function (p) { return '<button type="button" data-part="' + p[0] + '"><i aria-hidden="true">' + p[1] + '</i>' + p[2] + '</button>'; }).join('');
    document.body.appendChild(nav);
    function ticks() {
      var x = info(n), q = x.count - (R.lessonState(R.NUMS.indexOf(n) + 1).watched ? 1 : 0);
      nav.children[0].classList.toggle('ok', x.count - q === 1);
      nav.children[3].classList.toggle('ok', q === 3);
      nav.children[3].lastChild.textContent = q && q < 3 ? 'Quiz ' + q + '/3' : 'Quiz';
    }
    ticks();
    nav.addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) jump(b.dataset.part); });

    /* highlight the part on screen */
    var wait = false;
    function spy() {
      wait = false;
      var on = 'watch';
      PARTS.forEach(function (p) { var t = document.getElementById(p[0]); if (t && t.getBoundingClientRect().top < innerHeight * 0.45) on = p[0]; });
      [].forEach.call(nav.children, function (b) { if (b.dataset.part === on) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
    }
    addEventListener('scroll', function () { if (!wait) { wait = true; requestAnimationFrame(spy); } }, { passive: true });
    spy();

    /* the side menu used to change the address to #slides, which made the page forget the student's class */
    document.querySelectorAll('.menu a[href^="#"]').forEach(function (a) {
      a.addEventListener('click', function (e) {
        e.preventDefault();
        if (!/^m-q/.test(a.id)) jump(a.getAttribute('href').slice(1));
        else if (/🔒/.test(a.textContent)) document.getElementById('quiz').scrollIntoView({ behavior: smooth(), block: 'start' });
      });
    });

    var pill = document.getElementById('done-pill');
    if (pill) new MutationObserver(function () { nextCard(n); ticks(); }).observe(pill, { childList: true, characterData: true, subtree: true });

    /* arrive at the exact step chosen by "Carry on" */
    var go = null;
    try { go = sessionStorage.getItem('hbz-go'); sessionStorage.removeItem('hbz-go'); } catch (e) {}
    if (go && go.split(':')[0] === n) {
      var k = +go.split(':')[1];
      if (k > 0) setTimeout(function () { var q = document.querySelector('.qz[data-k="' + (k - 1) + '"]'); if (q) q.click(); }, 350);
    }
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest('[data-go]');
    if (a) try { sessionStorage.setItem('hbz-go', a.dataset.go); } catch (x) {}
  });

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
