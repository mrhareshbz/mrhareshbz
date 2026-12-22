/* Mr Hares' Math Lab: stars, badges and completion codes.
   Everything is saved on the student's own device (localStorage). No names, no log-in.
   Stars: +1 for watching a lesson video, +1 for each correct answer (best attempt per quiz),
   +3 bonus for full marks on a quiz, plus any bonus stars Mr Hares gives in class. */
(function () {
  'use strict';
  /* Google Sheet web app link. Log-in is on for the GitHub site only; elsewhere (Claude preview) stars stay on the device. */
  var API_URL = /(^|\.)github\.io$/.test(location.hostname) ? 'https://script.google.com/macros/s/AKfycbznVWH-4GtMcVj9yp8KC8_jc-u9M7MF4hoDT_BLa2Hm9Hgvo_iv28abKo49-c_gxPEZ/exec' : '';
  var ALPH = '23456789BCDFGHJKMNPQRSTVWXZ'; // no vowels, 0/1 or Y, so codes can never spell words
  var LESSONS = ['Identify Functions', 'Function Tables', 'Construct Linear Functions', 'Compare Functions', 'Nonlinear Functions', 'Qualitative Graphs',
    'Solve Systems by Graphing', 'Determine Number of Solutions', 'Solve Systems by Substitution'];
  /* lesson numbers, in the same order as LESSONS. Always add new lessons at the END: saved scores use the position (1, 2, 3 …). */
  var NUMS = ['5-1', '5-2', '5-3', '5-4', '5-5', '5-6', '6-1', '6-2', '6-3'];
  var ALL = NUMS.map(function (_, i) { return i + 1; });
  var QN = ['Warm-up', 'Practice', 'Challenge'];
  var LEVELS = [{ n: 'Bronze Star', at: 20, c: '#B87333' }, { n: 'Silver Star', at: 50, c: '#9AA3AD' }, { n: 'Gold Star', at: 100, c: '#E8B04B' }];
  var EPOCH = Date.UTC(2026, 8, 1);
  var MASK = 0x15A3C96B;
  var PIN_HASH = fnv('pin:mathlab8');

  function fnv(s) { var h = 0x811c9dc5; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; } return h >>> 0; }
  function dayIdx(d) { d = d || new Date(); return Math.floor((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - EPOCH) / 864e5); }
  function dayDate(i) { return new Date(EPOCH + i * 864e5); }
  function fmtDay(i, long) { return dayDate(i).toLocaleDateString('en-GB', { timeZone: 'UTC', weekday: long ? 'long' : 'short', day: 'numeric', month: long ? 'long' : 'short' }); }

  function perm(v, back) {
    var l = (v >>> 15) & 32767, r = v & 32767, i, t;
    if (!back) for (i = 0; i < 4; i++) { t = r; r = l ^ (fnv('k' + i + MASK + ':' + r) & 32767); l = t; }
    else for (i = 3; i >= 0; i--) { t = l; l = r ^ (fnv('k' + i + MASK + ':' + l) & 32767); r = t; }
    return ((l << 15) | r) >>> 0;
  }
  /* completion codes: lesson, quiz, score and day, with a check part so made-up codes fail */
  function encode(L, k, s, d) {
    d = ((d % 1024) + 1024) % 1024;
    var p = ((L * 3 + k) * 6 + s) * 1024 + d;
    var v = perm(p * 512 + (fnv('hbz-lab-' + p) & 511), false);
    var out = '';
    for (var i = 0; i < 7; i++) { out = ALPH[v % 27] + out; v = Math.floor(v / 27); }
    return out.slice(0, 3) + '-' + out.slice(3);
  }
  function decode(str) {
    str = String(str || '').toUpperCase().replace(/[^0-9A-Z]/g, '');
    if (str.length !== 7) return null;
    var v = 0;
    for (var i = 0; i < 7; i++) { var n = ALPH.indexOf(str[i]); if (n < 0) return null; v = v * 27 + n; }
    if (v >= 1073741824) return null;
    v = perm(v, true);
    var c = v & 511, p = Math.floor(v / 512);
    if ((fnv('hbz-lab-' + p) & 511) !== c) return null;
    var d = p % 1024; p = Math.floor(p / 1024);
    var s = p % 6; p = Math.floor(p / 6);
    var k = p % 3, L = Math.floor(p / 3);
    if (L < 1 || L > NUMS.length) return null;
    var today = dayIdx(), dd = d;
    while (dd + 1024 <= today) dd += 1024;
    return { L: L, k: k, s: s, d: dd };
  }

  /* storage */
  function lessonState(L) {
    try { var s = JSON.parse(localStorage.getItem('mhml-lesson' + L) || 'null'); if (s && Array.isArray(s.best)) return s; } catch (e) {}
    return { watched: false, best: [null, null, null] };
  }
  function rw() {
    var r = null;
    try { r = JSON.parse(localStorage.getItem('mhml-rewards') || 'null'); } catch (e) {}
    r = r || {};
    r.days = r.days || []; r.seen = r.seen || []; r.codes = r.codes || {}; r.given = r.given || {}; r.bonus = r.bonus || 0;
    return r;
  }
  function saveRw(r) { try { localStorage.setItem('mhml-rewards', JSON.stringify(r)); } catch (e) {} }
  function markToday(r) { var d = dayIdx(); if (r.days.indexOf(d) < 0) { r.days.push(d); r.days.sort(function (a, b) { return a - b; }); if (r.days.length > 60) r.days = r.days.slice(-60); } }
  function lessonStars(st) { var n = st.watched ? 1 : 0; st.best.forEach(function (b) { if (b !== null && b !== undefined) { n += b; if (b === 5) n += 3; } }); return n; }
  function total(r) { var n = (r || rw()).bonus || 0; for (var L = 1; L <= NUMS.length; L++) n += lessonStars(lessonState(L)); return n; }
  function streak(days) {
    var set = {}, best = 0; days.forEach(function (d) { set[d] = 1; });
    days.forEach(function (d) { if (!set[d - 1]) { var n = 1; while (set[d + n]) n++; if (n > best) best = n; } });
    return best;
  }
  function lvl(t) {
    var cur = null, next = LEVELS[0];
    for (var i = 0; i < LEVELS.length; i++) if (t >= LEVELS[i].at) { cur = LEVELS[i]; next = LEVELS[i + 1] || null; }
    var base = cur ? cur.at : 0;
    return { cur: cur, next: next, pct: next ? Math.round((t - base) / (next.at - base) * 100) : 100, txt: next ? (next.at - t) + ' more for ' + next.n : 'Top level reached!' };
  }

  /* badges */
  var BADGES = [
    { id: 'first', name: 'First Steps', how: 'Watch your first lesson video.', c: '#A55F34', d: '#7A4322', icon: 'play' },
    { id: 'lesson', name: 'Lesson Complete', how: 'Watch the video and finish all 3 quizzes in a lesson.', c: '#5B7B4F', d: '#3F5937', icon: 'check' },
    { id: 'master', name: 'Quiz Master', how: 'Get full marks on a challenge quiz.', c: '#E0A458', d: '#B07A2E', icon: 'cup' },
    { id: 'module5', name: 'Function Finder', how: 'Complete every lesson in Module 5.', c: '#3E6E8E', d: '#2B4E66', icon: 'fx' },
    { id: 'roll', name: 'On a Roll', how: 'Do some maths on the site 5 days in a row.', c: '#C8643A', d: '#8E3F22', icon: 'bolt' },
    { id: 'early', name: 'Early Bird', how: 'Finish homework before the due date. Given by Mr Hares.', c: '#5A5957', d: '#3F3E3C', icon: 'clock', teacher: true },
    { id: 'comeback', name: 'Comeback Kid', how: 'Try a quiz again and beat your score.', c: '#B9845A', d: '#7A4322', icon: 'up' },
    { id: 'helping', name: 'Helping Hand', how: 'Help a classmate. Given by Mr Hares in class.', c: '#9A5274', d: '#6E3A52', icon: 'heart', teacher: true }
  ];
  function earned(r) {
    r = r || rw();
    var ls = ALL.map(lessonState);
    var done = ls.map(function (s) { return s.watched && s.best.every(function (b) { return b !== null && b !== undefined; }); });
    return {
      first: ls.some(function (s) { return s.watched; }),
      lesson: done.some(Boolean),
      master: ls.some(function (s) { return s.best[2] === 5; }),
      module5: done.slice(0, 6).every(Boolean),
      roll: streak(r.days) >= 5,
      early: !!r.given.early,
      comeback: !!r.improved,
      helping: !!r.given.helping
    };
  }
  function newBadges(r) {
    var e = earned(r), out = [];
    BADGES.forEach(function (b) { if (e[b.id] && r.seen.indexOf(b.id) < 0) { r.seen.push(b.id); out.push(b); } });
    return out;
  }

  var ICON = {
    play: '<path d="M50 40 L76 58 L50 76 Z" fill="@"/>',
    check: '<path d="M42 59 L55 72 L80 45" fill="none" stroke="@" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>',
    cup: '<path d="M44 36 H76 V50 C76 62 69 68 60 68 C51 68 44 62 44 50 Z" fill="@"/><path d="M44 42 H36 C36 52 40 56 46 57 M76 42 H84 C84 52 80 56 74 57" fill="none" stroke="@" stroke-width="4"/><rect x="56" y="67" width="8" height="10" fill="@"/><rect x="47" y="77" width="26" height="7" rx="2" fill="@"/>',
    fx: '<text x="60" y="70" text-anchor="middle" font-family="Georgia, serif" font-style="italic" font-weight="700" font-size="34" fill="@">f(x)</text>',
    bolt: '<path d="M64 30 L44 62 H58 L54 86 L76 52 H62 Z" fill="@"/>',
    clock: '<circle cx="60" cy="58" r="23" fill="none" stroke="@" stroke-width="5"/><path d="M60 44 V58 L70 64" fill="none" stroke="@" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>',
    up: '<path d="M40 76 L54 60 L64 68 L80 44" fill="none" stroke="@" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><path d="M68 42 H82 V56" fill="none" stroke="@" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>',
    heart: '<path d="M60 80 C44 68 36 60 36 50 C36 42 42 37 49 37 C54 37 58 40 60 44 C62 40 66 37 71 37 C78 37 84 42 84 50 C84 60 76 68 60 80 Z" fill="@"/>'
  };
  function badgeSVG(b, locked, size) {
    size = size || 90;
    var c = locked ? '#DDD6CC' : b.c, d = locked ? '#C2B9AD' : b.d, w = locked ? '#F7F4EF' : '#FFFDF8';
    return '<svg viewBox="0 0 120 140" width="' + size + '" height="' + Math.round(size * 140 / 120) + '" aria-hidden="true">' +
      '<path d="M38 94 L28 136 L46 126 L56 138 L60 100 Z" fill="' + d + '"/><path d="M82 94 L92 136 L74 126 L64 138 L60 100 Z" fill="' + d + '"/>' +
      '<circle cx="60" cy="58" r="52" fill="' + c + '"/><circle cx="60" cy="58" r="42" fill="none" stroke="' + w + '" stroke-width="3" stroke-dasharray="4 5" opacity=".75"/>' +
      ICON[b.icon].replace(/@/g, w) + '</svg>';
  }
  function starSVG(size, fill, stroke) {
    return '<svg viewBox="0 0 100 100" width="' + size + '" height="' + size + '" aria-hidden="true"><path d="M50 6 L62 36 L94 38 L69 58 L78 90 L50 72 L22 90 L31 58 L6 38 L38 36 Z" fill="' + (fill || '#E8B04B') + '" stroke="' + (stroke || '#A9741C') + '" stroke-width="5" stroke-linejoin="round"/></svg>';
  }

  /* styles */
  var css = '' +
    '.rw-pill{display:inline-flex;align-items:center;gap:7px;background:#FFFDF8;color:#7A4322;border-radius:30px;padding:7px 14px 7px 10px;font:700 15px "Josefin Sans",sans-serif;text-decoration:none;white-space:nowrap;min-height:40px;box-shadow:0 2px 6px rgba(0,0,0,.12)}' +
    '.rw-pill b{font-size:17px}.rw-pill span{font-weight:600;color:#8A5A3A}' +
    '.rw-pill.bump{animation:rwbump .5s ease-out}@keyframes rwbump{40%{transform:scale(1.15)}}' +
    '.rw-toasts{position:fixed;left:50%;bottom:22px;transform:translateX(-50%);display:flex;flex-direction:column;gap:10px;align-items:center;z-index:9999;pointer-events:none;width:min(92vw,420px)}' +
    '.rw-toast{display:flex;align-items:center;gap:12px;background:#5B7B4F;color:#fff;border-radius:18px;padding:12px 18px;box-shadow:0 12px 30px rgba(0,0,0,.25);font:700 19px "Josefin Sans",sans-serif;animation:rwin .35s ease-out;width:100%}' +
    '.rw-toast small{display:block;font:500 14px "DM Sans",sans-serif;opacity:.92}' +
    '.rw-toast.badge{background:#3A3937}.rw-toast.badge small{color:#F0D9BE}' +
    '@keyframes rwin{from{transform:translateY(20px);opacity:0}}' +
    '.rw-panel{max-width:560px;margin:26px auto 4px;display:flex;flex-direction:column;gap:14px;text-align:left}' +
    '.rw-gain{display:flex;align-items:center;justify-content:center;gap:10px;font:700 22px "Josefin Sans",sans-serif;color:#7A4322}' +
    '.rw-gain.none{font:500 16px "DM Sans",sans-serif;color:#6B655E}' +
    '.rw-badge{display:flex;align-items:center;gap:16px;background:#fff;border:2px solid #E0A458;border-radius:18px;padding:14px 18px;animation:rwin .5s ease-out}' +
    '.rw-badge small{display:block;font:700 12px "Josefin Sans",sans-serif;letter-spacing:1.5px;color:#A55F34}' +
    '.rw-badge b{display:block;font:700 24px "Josefin Sans",sans-serif;margin:2px 0;color:#3A3937}.rw-badge span{font-size:14px;color:#5E5A55}' +
    '.rw-tot{background:#fff;border:1.5px solid #EADFCD;border-radius:18px;padding:14px 18px}' +
    '.rw-tot .rw-top{display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;font:700 17px "Josefin Sans",sans-serif;margin-bottom:8px;color:#3A3937}' +
    '.rw-tot .rw-top em{font-style:normal;color:#8A5424;font-size:15px}' +
    '.rw-bar{height:10px;background:#EFE4D2;border-radius:6px;overflow:hidden}.rw-bar i{display:block;height:100%;background:#E8B04B;border-radius:6px}' +
    '.rw-tot .rw-sm{display:block;margin-top:6px;font-size:13px;color:#5E5A55}' +
    '.rw-code{background:#5A5957;color:#fff;border-radius:18px;padding:16px;text-align:center}' +
    '.rw-code small{display:block;font:700 12px "Josefin Sans",sans-serif;letter-spacing:1.5px;color:#F0D9BE}' +
    '.rw-code b{display:inline-block;margin:8px 0 6px;background:#FFFDF8;color:#3A3937;border-radius:12px;padding:8px 16px;font:700 30px "Josefin Sans",sans-serif;letter-spacing:4px}' +
    '.rw-code span{display:block;font-size:13px;color:#ECE8E2}' +
    '.rw-link{align-self:center;font:700 16px "Josefin Sans",sans-serif;color:#A55F34}' +
    '@media (prefers-reduced-motion:reduce){.rw-toast,.rw-badge,.rw-pill.bump{animation:none}}';
  var styleEl = document.createElement('style'); styleEl.textContent = css; document.head.appendChild(styleEl);

  /* header star counter */
  var pill = null;
  function refreshPill(bump) {
    if (!pill) return;
    pill.querySelector('b').textContent = total();
    if (bump) { pill.classList.remove('bump'); void pill.offsetWidth; pill.classList.add('bump'); }
  }
  function addPill() {
    if (document.body.hasAttribute('data-no-pill')) return;
    var head = document.querySelector('.tinfo') || document.querySelector('header.top, .top.hometop, header');
    if (!head) return;
    pill = document.createElement('a');
    pill.className = 'rw-pill'; pill.href = 'my-stars.html';
    pill.setAttribute('aria-label', 'My stars and badges');
    pill.innerHTML = starSVG(20) + '<b>0</b><span>My stars</span>';
    var d = head.querySelector('#tdate');
    if (head.classList.contains('tinfo')) head.insertBefore(pill, head.firstChild);
    else if (d) head.insertBefore(pill, d);
    else head.appendChild(pill);
    refreshPill();
  }

  /* toasts */
  var box = null;
  function toast(title, sub, kind, icon) {
    if (!box) { box = document.createElement('div'); box.className = 'rw-toasts'; box.setAttribute('aria-live', 'polite'); document.body.appendChild(box); }
    var t = document.createElement('div');
    t.className = 'rw-toast' + (kind ? ' ' + kind : '');
    t.innerHTML = (icon || starSVG(34, '#E8B04B', '#FFE3A8')) + '<div>' + title + (sub ? '<small>' + sub + '</small>' : '') + '</div>';
    box.appendChild(t);
    while (box.children.length > 2) box.removeChild(box.firstChild);
    setTimeout(function () { t.style.transition = 'opacity .4s'; t.style.opacity = '0'; setTimeout(function () { t.remove(); }, 450); }, 2600);
  }
  function badgeToasts(list) { list.forEach(function (b, i) { setTimeout(function () { toast('New badge: ' + b.name, b.how, 'badge', badgeSVG(b, false, 40)); }, 700 * (i + 1)); }); }

  /* lesson page hooks */
  function hookLesson() {
    var runner = document.getElementById('runner');
    var m = location.pathname.match(/lesson-(\d-\d)/) || document.title.match(/Lesson (\d-\d)/);
    var L = m ? NUMS.indexOf(m[1]) + 1 : 0, att = null;
    if (!runner || !L) return;

    document.addEventListener('click', function (e) {
      var s = e.target.closest('.qz,[data-start],#m-q0,#m-q1,#m-q2');
      if (s) {
        var k = s.dataset.k !== undefined ? +s.dataset.k : s.dataset.start !== undefined ? +s.dataset.start : +s.id.slice(-1);
        if (/QUESTION 1 OF/.test(runner.textContent) && !runner.querySelector('.opt[disabled]')) {
          att = { k: k, prev: lessonState(L).best[k], correct: 0, before: total() };
          if (att.prev === undefined) att.prev = null;
        }
        return;
      }
      var o = e.target.closest('.opt');
      if (o && att && o.classList.contains('right')) {
        att.correct++;
        if (att.correct > (att.prev || 0)) toast('Correct! +1 star', 'Great work, keep going!');
      }
    });

    var vid = document.getElementById('vid'), watchedBefore = lessonState(L).watched;
    if (vid) vid.addEventListener('timeupdate', function () {
      if (watchedBefore || !lessonState(L).watched) return;
      watchedBefore = true;
      var r = rw(); markToday(r); var nb = newBadges(r); saveRw(r);
      toast('Video watched! +1 star', 'Now try the quizzes');
      badgeToasts(nb); refreshPill(true);
      sync(lessonEvent('Watched the video', L));
    });

    new MutationObserver(function () {
      var res = runner.querySelector('.result');
      if (!res || !att || res.querySelector('.rw-panel')) return;
      var k = att.k, s = att.correct, prev = att.prev, d = dayIdx();
      var r = rw(); markToday(r);
      if (prev !== null && s > prev) r.improved = true;
      var key = L + '-' + k, old = r.codes[key];
      if (!old || s >= old.s) r.codes[key] = { s: s, d: d };
      var nb = newBadges(r); saveRw(r);
      var t = total(r), gained = t - att.before, lv = lvl(t);
      var when = new Date().toLocaleString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });
      var p = document.createElement('div');
      p.className = 'rw-panel';
      p.innerHTML =
        (gained > 0
          ? '<div class="rw-gain">' + starSVG(30) + '+' + gained + ' star' + (gained === 1 ? '' : 's') + (s === 5 ? ' (includes +3 full-marks bonus)' : '') + '</div>'
          : '<div class="rw-gain none">No new stars this time. Beat your best of ' + prev + '/5 to earn more.</div>') +
        nb.map(function (b) { return '<div class="rw-badge">' + badgeSVG(b, false, 70) + '<div><small>NEW BADGE UNLOCKED</small><b>' + b.name + '</b><span>' + b.how + '</span></div></div>'; }).join('') +
        '<div class="rw-tot"><div class="rw-top"><span>Your stars: ' + t + '</span><em>' + (lv.cur ? lv.cur.n + ' reached!' : 'Next: Bronze Star') + '</em></div>' +
        '<div class="rw-bar"><i style="width:' + lv.pct + '%"></i></div><span class="rw-sm">' + lv.txt + '</span></div>' +
        '<div class="rw-code"><small>SHOW MR HARES THIS SCREEN</small><b>' + encode(L, k, s, d) + '</b>' +
        '<span>Lesson ' + NUMS[L - 1] + ' · Quiz ' + (k + 1) + ' ' + QN[k] + ' · ' + s + '/5 · ' + when + '</span></div>' +
        '<a class="rw-link" href="my-stars.html">See all my stars and badges →</a>';
      res.appendChild(p);
      att = null;
      refreshPill(true);
      sync(lessonEvent('Finished a quiz', L, k, s));
    }).observe(runner, { childList: true });
  }


  /* student log-in (no names: a code like TIGER-23) and saving to the Google Sheet */
  var KEYS = ALL.map(function (L) { return 'mhml-lesson' + L; }).concat(['mhml-rewards', 'mhml-pending']);
  function student() { try { return JSON.parse(localStorage.getItem('mhml-student') || 'null'); } catch (e) { return null; } }
  function snapshot() { return { lessons: ALL.map(lessonState), rewards: rw() }; }
  /* Module 5 events keep the lesson number the sheet already knows; later modules put it in the text too, so the Activity tab is always right. */
  function lessonEvent(what, L, k, s) {
    var e = { what: L <= 6 ? what : NUMS[L - 1] + ': ' + what, num: NUMS[L - 1] };
    if (L <= 6) e.lesson = L;
    if (k !== undefined) { e.quiz = k; e.score = s; }
    return e;
  }
  function sync(ev) {
    var s = student();
    if (!API_URL || !s) return Promise.resolve(false);
    var r = rw(), e = earned(r);
    var body = JSON.stringify({ code: s.code, data: snapshot(), stars: total(r), badges: BADGES.filter(function (b) { return e[b.id]; }).length, event: ev || null });
    try { localStorage.setItem('mhml-pending', '1'); } catch (x) {}
    return fetch(API_URL, { method: 'POST', body: body, keepalive: body.length < 60000 })
      .then(function (res) { return res.json(); })
      .then(function (j) { if (j && j.ok) { try { localStorage.removeItem('mhml-pending'); } catch (x) {} return true; } return false; })
      .catch(function () { return false; });
  }
  function clearLocal() { KEYS.forEach(function (k) { try { localStorage.removeItem(k); } catch (x) {} }); }
  function login(code) {
    code = String(code || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
    var m = code.match(/^([A-Z]+?)(\d+)$/);
    if (m) code = m[1] + '-' + m[2];
    if (!API_URL) return Promise.resolve({ ok: false, error: 'off' });
    return fetch(API_URL + '?action=login&code=' + encodeURIComponent(code))
      .then(function (res) { return res.json(); })
      .then(function (j) {
        if (!j || !j.ok) return { ok: false, error: (j && j.error) || 'unknown' };
        clearLocal();
        var d = j.data;
        try {
          if (d && Array.isArray(d.lessons)) d.lessons.forEach(function (l, i) { if (l && Array.isArray(l.best)) localStorage.setItem('mhml-lesson' + (i + 1), JSON.stringify({ watched: !!l.watched, best: l.best })); });
          if (d && d.rewards) localStorage.setItem('mhml-rewards', JSON.stringify(d.rewards));
          localStorage.setItem('mhml-student', JSON.stringify({ code: j.code, cls: j.cls }));
        } catch (x) {}
        return { ok: true, code: j.code };
      })
      .catch(function () { return { ok: false, error: 'network' }; });
  }
  function logout() {
    return sync({ what: 'Logged out' }).then(function () {
      clearLocal();
      try { localStorage.removeItem('mhml-student'); } catch (x) {}
      location.href = 'index.html?bye=1#login';
    });
  }
  function gate() {
    if (!API_URL || student()) return false;
    var page = location.pathname.split('/').pop() || 'index.html';
    if (page === 'index.html' || page === 'login.html' || page === 'check.html') return false;
    location.replace('index.html?next=' + encodeURIComponent(page + location.hash) + '#login');
    return true;
  }


  /* keep each logged-in student inside their own stream (General or Advanced) */
  function streamOf(cls) { cls = String(cls || ''); return /general/i.test(cls) ? 'general' : /advanced/i.test(cls) ? 'advanced' : null; }
  function lockStream() {
    var me = student(), st = me && streamOf(me.cls);
    if (!st) return false;
    var other = st === 'general' ? 'advanced' : 'general';
    var page = location.pathname.split('/').pop() || 'index.html';
    var only = document.body && document.body.getAttribute('data-stream-only');
    if (only && only !== st) { location.replace('grade-8.html#' + st); return true; }
    if (/^(grade-8|module-\d+|lesson-[\d-]+)\.html$/.test(page) && location.hash.slice(1) !== st) location.replace('#' + st);
    if (!document.getElementById('rw-lock')) {
      var css = document.createElement('style');
      css.id = 'rw-lock';
      css.textContent = 'a[href*="#' + other + '"]:not([data-keep]),[data-s="' + other + '"],[data-s2="' + other + '"],[data-stream-only="' + other + '"],.switch{display:none!important}';
      document.head.appendChild(css);
    }
    document.querySelectorAll('a[href="start.html"]').forEach(function (a) {
      a.setAttribute('href', 'grade-8.html#' + st);
      if (/Choose your class/.test(a.textContent)) a.innerHTML = a.innerHTML.replace('Choose your class', 'Go to my class');
    });
    return false;
  }

  window.HBZRewards = {
    LESSONS: LESSONS, NUMS: NUMS, QN: QN, LEVELS: LEVELS, BADGES: BADGES, PIN_HASH: PIN_HASH,
    fnv: fnv, dayIdx: dayIdx, fmtDay: fmtDay, encode: encode, decode: decode,
    lessonState: lessonState, lessonStars: lessonStars, rw: rw, saveRw: saveRw, markToday: markToday,
    total: total, lvl: lvl, earned: earned, newBadges: newBadges, streak: streak,
    badgeSVG: badgeSVG, starSVG: starSVG, toast: toast, badgeToasts: badgeToasts, refreshPill: refreshPill,
    student: student, sync: sync, login: login, logout: logout, lockStream: lockStream, streamOf: streamOf, loginOn: function () { return !!API_URL; }
  };

  function init() {
    if (redirected) return;
    if (lockStream()) return;
    addPill(); hookLesson();
    var me = student();
    if (me) document.querySelectorAll('p').forEach(function (el) {
      if (/saved on this device only/.test(el.textContent)) el.innerHTML = 'Your scores, stars and badges are saved to your student code <b>' + me.code + '</b>. <a href="my-stars.html" style="color:var(--brown);font-weight:700">See my stars →</a>';
    });
    if (API_URL && student() && localStorage.getItem('mhml-pending')) sync(null);
  }
  var redirected = gate();
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
