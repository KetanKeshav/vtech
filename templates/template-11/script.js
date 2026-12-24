/* Template 11 – Lumen */
(function () {
  'use strict';
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var pad = function (n, l) { n = String(n); while (n.length < (l || 2)) n = '0' + n; return n; };
  var MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  var DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  /* ---------- Header ---------- */
  var hdr = $('.hdr'), nav = $('#nav'), burger = $('#burger');
  function onScroll() { hdr.classList.toggle('is-solid', window.scrollY > 40); }
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();
  function setNav(open) {
    nav.classList.toggle('is-open', open);
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  }
  burger.addEventListener('click', function () { setNav(!nav.classList.contains('is-open')); });
  $$('a', nav).forEach(function (a) { a.addEventListener('click', function () { setNav(false); }); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && nav.classList.contains('is-open')) { setNav(false); burger.focus(); } });
  window.addEventListener('resize', function () { if (window.innerWidth > 1120) setNav(false); });

  // active section highlight
  var links = $$('.nav ul a');
  if ('IntersectionObserver' in window) {
    var secObs = new IntersectionObserver(function (es) {
      es.forEach(function (en) {
        if (en.isIntersecting) links.forEach(function (l) { l.classList.toggle('is-active', l.getAttribute('href') === '#' + en.target.id); });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    links.forEach(function (l) { var t = $(l.getAttribute('href')); if (t) secObs.observe(t); });
  }

  /* ---------- AoE clock ---------- */
  var clock = $('#aoeClock');
  function aoeNow() { return new Date(Date.now() - 12 * 3600e3); }
  function tickClock() {
    var d = aoeNow();
    clock.textContent = pad(d.getUTCHours()) + ':' + pad(d.getUTCMinutes()) + ':' + pad(d.getUTCSeconds());
  }
  tickClock(); setInterval(tickClock, 1000);

  /* ---------- Important dates ---------- */
  var DATES = [
    { k: 'Call for papers published', s: 'Main & Datasets tracks', d: '2026-12-22', t: '12:00' },
    { k: 'Submission portal opens', s: 'Main & Datasets tracks', d: '2027-04-01', t: '00:00' },
    { k: 'Abstract registration', s: 'Required for all papers', d: '2027-05-13' },
    { k: 'Full paper submission', s: 'No extensions', d: '2027-05-20' },
    { k: 'Supplementary material & code', d: '2027-05-27' },
    { k: 'Tutorial proposals', d: '2027-06-02' },
    { k: 'Workshop proposals', d: '2027-06-09' },
    { k: 'Financial aid applications', d: '2027-08-15' },
    { k: 'Author notification', d: '2027-09-24', t: '18:00' },
    { k: 'Early registration ends', d: '2027-09-30' },
    { k: 'Visa letter requests close', d: '2027-10-15' },
    { k: 'Camera-ready papers', d: '2027-10-23' },
    { k: 'Conference', s: 'Expo · Tutorials · Main · Workshops', d: '2027-12-06', range: '6–12 Dec 2027', conf: true }
  ];
  // AoE is UTC-12: the instant = local AoE wall time + 12h in UTC
  DATES.forEach(function (x) {
    var p = x.d.split('-'), tt = (x.t || '23:59').split(':');
    x.ts = Date.UTC(+p[0], +p[1] - 1, +p[2], +tt[0] + 12, +tt[1]);
  });
  var tzMode = 'aoe';
  function fmtDate(ts, mode) {
    var d;
    if (mode === 'aoe') { d = new Date(ts - 12 * 3600e3); return { date: DAYS[d.getUTCDay()] + ' ' + d.getUTCDate() + ' ' + MONTHS[d.getUTCMonth()] + ' ' + d.getUTCFullYear(), time: pad(d.getUTCHours()) + ':' + pad(d.getUTCMinutes()) + ' AoE' }; }
    d = new Date(ts);
    var tzName = '';
    try { tzName = new Intl.DateTimeFormat('en-GB', { timeZoneName: 'short' }).formatToParts(d).filter(function (p) { return p.type === 'timeZoneName'; })[0].value; } catch (e) { tzName = 'local'; }
    return { date: DAYS[d.getDay()] + ' ' + d.getDate() + ' ' + MONTHS[d.getMonth()] + ' ' + d.getFullYear(), time: pad(d.getHours()) + ':' + pad(d.getMinutes()) + ' ' + tzName };
  }
  var body = $('#datesBody');
  function renderDates() {
    var now = Date.now(), nextFound = false, html = '';
    DATES.forEach(function (x) {
      var past = x.ts < now && !x.conf, isNext = false;
      if (!past && !nextFound && !x.conf) { isNext = true; nextFound = true; }
      var f = fmtDate(x.ts, tzMode);
      var st = x.conf ? '<span class="status status--conf">Conference</span>' : past ? '<span class="status status--past">Passed</span>' : isNext ? '<span class="status status--next">Next up</span>' : '<span class="status">Upcoming</span>';
      html += '<div class="dtable__row' + (past ? ' is-past' : '') + (isNext ? ' is-next' : '') + '" role="row">' +
        '<span role="cell"><b>' + esc(x.k) + '</b>' + (x.s ? '<small>' + esc(x.s) + '</small>' : '') + '</span>' +
        '<span role="cell" class="mono">' + (x.range || f.date) + '</span>' +
        '<span role="cell" class="mono">' + (x.conf ? 'Hyderabad' : f.time) + '</span>' +
        '<span role="cell">' + st + '</span></div>';
    });
    body.innerHTML = html;
  }
  renderDates();
  $$('[data-tz]').forEach(function (b) {
    b.addEventListener('click', function () {
      tzMode = b.getAttribute('data-tz');
      $$('[data-tz]').forEach(function (o) { var on = o === b; o.classList.toggle('is-on', on); o.setAttribute('aria-pressed', String(on)); });
      var zone = 'your local time';
      try { zone = Intl.DateTimeFormat().resolvedOptions().timeZone || zone; } catch (e) {}
      $('#tzNote').textContent = tzMode === 'aoe' ? 'Showing Anywhere on Earth (UTC−12)' : 'Showing ' + zone;
      renderDates();
    });
  });

  /* ---------- Countdown to next deadline ---------- */
  var next = DATES.filter(function (x) { return !x.conf && x.ts > Date.now(); })[0] || DATES[DATES.length - 1];
  $('#dlWhat').textContent = next.k;
  var nf = fmtDate(next.ts, 'aoe');
  $('#dlWhen').textContent = nf.date + ' · ' + nf.time;
  var cd = { d: $('#cdD'), h: $('#cdH'), m: $('#cdM'), s: $('#cdS') };
  function tickCd() {
    var ms = Math.max(0, next.ts - Date.now()), s = Math.floor(ms / 1000);
    cd.d.textContent = pad(Math.floor(s / 86400), 3);
    cd.h.textContent = pad(Math.floor(s % 86400 / 3600));
    cd.m.textContent = pad(Math.floor(s % 3600 / 60));
    cd.s.textContent = pad(s % 60);
  }
  tickCd(); setInterval(tickCd, 1000);

  /* ---------- Tabs ---------- */
  var tabs = $$('[role="tab"]');
  function selectTab(t, focus) {
    tabs.forEach(function (o) {
      var on = o === t;
      o.setAttribute('aria-selected', String(on)); o.tabIndex = on ? 0 : -1;
      $('#' + o.getAttribute('aria-controls')).hidden = !on;
    });
    if (focus) t.focus();
  }
  tabs.forEach(function (t, i) {
    t.addEventListener('click', function () { selectTab(t); });
    t.addEventListener('keydown', function (e) {
      var j = null;
      if (e.key === 'ArrowRight') j = (i + 1) % tabs.length;
      if (e.key === 'ArrowLeft') j = (i - 1 + tabs.length) % tabs.length;
      if (e.key === 'Home') j = 0;
      if (e.key === 'End') j = tabs.length - 1;
      if (j !== null) { e.preventDefault(); selectTab(tabs[j], true); }
    });
  });

  /* ---------- Programme ---------- */
  var DAYNAMES = ['Monday 6 December', 'Tuesday 7 December', 'Wednesday 8 December', 'Thursday 9 December', 'Friday 10 December', 'Saturday 11 December', 'Sunday 12 December'];
  var DAYSUB = ['Expo & affinity day', 'Tutorials', 'Main conference · Day 1', 'Main conference · Day 2', 'Main conference · Day 3', 'Workshops · Day 1', 'Workshops · Day 2'];
  var TRK = { DL: 'Deep learning', GEN: 'Generative & language', RL: 'RL & agents', TH: 'Theory & optimisation', PROB: 'Probabilistic', TRUST: 'Trustworthy ML', SCI: 'ML for science', DB: 'Datasets & benchmarks', ALL: 'All areas' };
  var TYPE = { Keynote: 'Invited talk', Oral: 'Oral', Poster: 'Poster', Tutorial: 'Tutorial', Workshop: 'Workshop', Expo: 'Expo', Social: 'Community' };
  var S = [
    [0, '08:00', '18:00', 'Social', 'ALL', 'Registration & badge pick-up', 'Bring photo ID; express kiosks for pre-registered attendees', 'Main foyer'],
    [0, '09:00', '18:00', 'Expo', 'ALL', 'Expo hall opens: industry booths & live demos', '64 exhibitors', 'Exhibit Hall D'],
    [0, '09:00', '17:00', 'Social', 'ALL', 'Women in Learning Research affinity workshop', 'Talks, mentoring tables and poster session', 'Room 201'],
    [0, '10:00', '16:00', 'Social', 'ALL', 'Global South in ML affinity workshop', 'Lightning talks and a panel on research funding', 'Room 202'],
    [0, '10:30', '11:30', 'Expo', 'DL', 'Serving 100B-parameter models on a budget', 'Halcyon Compute', 'Expo Stage 1'],
    [0, '13:00', '14:30', 'Expo', 'GEN', 'Panel – From lab to product: evaluating LLM agents', 'Tensorfield · Parallax AI · Kestrel Labs', 'Expo Stage 1'],
    [0, '15:00', '16:30', 'Expo', 'SCI', 'Demo – Protein design in the browser', 'Lattice Bio', 'Demo Stage 2'],
    [0, '18:30', '20:30', 'Social', 'ALL', 'Welcome reception', 'Light dinner and live music', 'Lawn Terrace'],
    [1, '09:30', '12:00', 'Tutorial', 'GEN', 'Flow matching from first principles', 'R. Iyer, M. Duarte', 'Hall A'],
    [1, '09:30', '12:00', 'Tutorial', 'GEN', 'Evaluating language models without fooling yourself', 'C. Brandt, N. Qureshi', 'Hall B'],
    [1, '09:30', '12:00', 'Tutorial', 'DB', 'Benchmarks that age well: dataset design & documentation', 'T. Hoang, A. Fernandes', 'Hall C'],
    [1, '13:30', '16:00', 'Tutorial', 'PROB', 'Causal inference for machine learners', 'P. Ostrowski, S. Kaur', 'Hall C'],
    [1, '13:30', '16:00', 'Tutorial', 'TRUST', 'Mechanistic interpretability: a practical guide', 'Y. Abebe, J. Lau', 'Hall A'],
    [1, '13:30', '16:00', 'Tutorial', 'RL', 'Offline reinforcement learning and its pitfalls', 'G. Moreau, H. Patil', 'Hall B'],
    [1, '16:00', '18:30', 'Tutorial', 'SCI', 'Machine learning for weather and climate', 'D. Rao, E. Mensah', 'Room 104'],
    [1, '17:30', '18:30', 'Keynote', 'TH', 'Opening lecture – The geometry of generalisation', 'Sofia Marchetti · Turin Institute of Technology', 'Hall A'],
    [2, '08:45', '09:00', 'Social', 'ALL', 'Opening remarks', 'General chairs and programme chairs', 'Hall A'],
    [2, '09:00', '10:00', 'Keynote', 'DL', 'What do scaling laws forget?', 'Ananya Venkataraman · Institute for Advanced Computation', 'Hall A'],
    [2, '10:30', '11:45', 'Oral', 'DL', 'Oral 1A – Scaling & efficiency', 'Incl. “Sparse mixtures that train like dense ones”', 'Hall A'],
    [2, '10:30', '11:45', 'Oral', 'GEN', 'Oral 1B – Diffusion & flows', 'Incl. “One-step samplers via consistency of paths”', 'Hall B'],
    [2, '10:30', '11:45', 'Oral', 'TH', 'Oral 1C – Learning theory', 'Incl. “Benign overfitting beyond linear models”', 'Hall C'],
    [2, '11:45', '13:45', 'Poster', 'DL', 'Poster session 1 – Deep learning, generative models, theory', '#100–#1050 · lunch served in the hall', 'Exhibit Hall D'],
    [2, '14:00', '15:00', 'Keynote', 'PROB', 'Causality as a compression prior', 'Tomas Lindqvist · Nordic Centre for Learning Systems', 'Hall A'],
    [2, '15:30', '16:45', 'Oral', 'RL', 'Oral 2A – Reinforcement learning & planning', 'Incl. “World models that know what they don’t know”', 'Hall A'],
    [2, '15:30', '16:45', 'Oral', 'TRUST', 'Oral 2B – Privacy & robustness', 'Incl. “Certified unlearning at scale”', 'Hall B'],
    [2, '15:30', '16:45', 'Oral', 'DB', 'Oral 2C – Datasets & benchmarks: evaluation', 'Incl. “A living benchmark for scientific reasoning”', 'Hall C'],
    [2, '17:00', '19:00', 'Poster', 'RL', 'Poster session 2 – RL, trustworthy ML, datasets', '#1100–#2000', 'Exhibit Hall D'],
    [3, '09:00', '10:00', 'Keynote', 'GEN', 'Learning from the long tail of languages', 'Amara Okonkwo-Reyes · West African Institute of Data Science', 'Hall A'],
    [3, '10:30', '11:45', 'Oral', 'GEN', 'Oral 3A – Language models & reasoning', 'Incl. “Process supervision without process labels”', 'Hall A'],
    [3, '10:30', '11:45', 'Oral', 'PROB', 'Oral 3B – Causality & Bayesian inference', 'Incl. “Amortised causal discovery from interventions”', 'Hall B'],
    [3, '10:30', '11:45', 'Oral', 'SCI', 'Oral 3C – Machine learning for health', 'Incl. “Federated triage models across 40 district hospitals”', 'Hall C'],
    [3, '11:45', '13:45', 'Poster', 'GEN', 'Poster session 3 – Language, probabilistic methods, health', '#2100–#3050', 'Exhibit Hall D'],
    [3, '12:30', '13:45', 'Social', 'ALL', 'Mentorship lunch & doctoral consortium', 'Pre-registration required', 'Room 201'],
    [3, '14:00', '15:00', 'Keynote', 'DL', 'Thinking longer: energy-based reasoning at inference time', 'Hiro Takeda · Kansai Institute of Information Science', 'Hall A'],
    [3, '15:10', '15:50', 'Social', 'ALL', 'Awards ceremony: Outstanding Papers & Test of Time', 'Presented by the programme chairs', 'Hall A'],
    [3, '16:00', '17:15', 'Oral', 'TH', 'Oral 4A – Optimisation', 'Incl. “Adaptive methods provably escape saddle plateaus”', 'Hall A'],
    [3, '16:00', '17:15', 'Oral', 'RL', 'Oral 4B – Multi-agent systems & games', 'Incl. “Cooperative agents from self-play with language”', 'Hall B'],
    [3, '17:15', '19:15', 'Poster', 'TH', 'Poster session 4 – Optimisation, agents, neuroscience', '#3100–#4000', 'Exhibit Hall D'],
    [3, '19:45', '22:30', 'Social', 'ALL', 'Conference banquet', 'Ticketed · shuttles from 19:15', 'Heritage Lawns'],
    [4, '09:00', '10:00', 'Keynote', 'TRUST', 'Private learning, public good', 'Leila Haddad · Université Rive Gauche', 'Hall A'],
    [4, '10:30', '11:45', 'Oral', 'TRUST', 'Oral 5A – Fairness & societal impact', 'Incl. “Auditing credit models under distribution shift”', 'Hall A'],
    [4, '10:30', '11:45', 'Oral', 'SCI', 'Oral 5B – Machine learning for the sciences', 'Incl. “Learned simulators for crystal growth”', 'Hall B'],
    [4, '11:45', '13:45', 'Poster', 'SCI', 'Poster session 5 – Science, fairness, representation learning', '#4100–#5000', 'Exhibit Hall D'],
    [4, '14:00', '15:00', 'Keynote', 'RL', 'Agents that know when to ask', 'Rahul Menon · Kestrel Labs', 'Hall A'],
    [4, '15:30', '16:45', 'Oral', 'DL', 'Oral 6A – Representation learning', 'Incl. “Self-supervised video models learn object permanence”', 'Hall A'],
    [4, '15:30', '16:45', 'Oral', 'DB', 'Oral 6B – Datasets & benchmarks II', 'Incl. “IndicSpeech-400: a corpus for 400 languages”', 'Hall B'],
    [4, '17:00', '19:00', 'Poster', 'DB', 'Poster session 6 – Datasets & benchmarks, all areas', '#5100–#5800', 'Exhibit Hall D'],
    [4, '19:00', '20:00', 'Social', 'ALL', 'Community town hall', 'Open forum with the CLAIR Foundation board', 'Hall A'],
    [5, '08:30', '17:30', 'Workshop', 'GEN', 'Reasoning & planning in foundation models', 'Full day · hybrid', 'Hall A'],
    [5, '08:30', '17:30', 'Workshop', 'TRUST', 'Trustworthy ML for healthcare', 'Full day', 'Hall B'],
    [5, '08:30', '12:30', 'Workshop', 'DL', 'Efficient training at scale', 'Half day', 'Room 101'],
    [5, '08:30', '17:30', 'Workshop', 'GEN', 'Machine learning for Indic languages', 'Full day · hybrid', 'Room 102'],
    [5, '13:30', '17:30', 'Workshop', 'SCI', 'AI for materials discovery', 'Half day', 'Room 103'],
    [5, '16:30', '17:30', 'Keynote', 'SCI', 'Forecasting the monsoon with learned simulators', 'Kwame Asante · Accra Institute for AI', 'Hall C'],
    [6, '08:30', '17:30', 'Workshop', 'PROB', 'Bayesian deep learning', 'Full day', 'Hall A'],
    [6, '08:30', '17:30', 'Workshop', 'RL', 'Multi-agent learning & games', 'Full day', 'Hall B'],
    [6, '08:30', '12:30', 'Workshop', 'RL', 'Robot learning in the wild', 'Half day · live demos', 'Room 101'],
    [6, '08:30', '17:30', 'Workshop', 'TRUST', 'Privacy-preserving machine learning', 'Full day · hybrid', 'Room 102'],
    [6, '13:30', '17:30', 'Workshop', 'DB', 'Data-centric ML & evaluation', 'Half day', 'Room 103'],
    [6, '17:45', '18:15', 'Social', 'ALL', 'Closing remarks & handover to CLAIR 2028', 'General chairs', 'Hall A']
  ].map(function (r, i) { return { id: 's' + i, day: r[0], start: r[1], end: r[2], type: r[3], trk: r[4], title: r[5], who: r[6], room: r[7] }; });

  var KEY = 'clair27-agenda', saved = [];
  try { saved = JSON.parse(localStorage.getItem(KEY) || '[]'); } catch (e) { saved = []; }
  var agenda = {};
  saved.forEach(function (id) { agenda[id] = true; });
  function persist() {
    try { localStorage.setItem(KEY, JSON.stringify(Object.keys(agenda))); } catch (e) {}
    var n = Object.keys(agenda).length, pill = $('#agendaCount');
    pill.textContent = n;
    pill.classList.add('bump'); setTimeout(function () { pill.classList.remove('bump'); }, 350);
  }
  $('#agendaCount').textContent = Object.keys(agenda).length;

  var F = { day: '2', types: {}, trk: 'all', q: '', mine: false };
  var list = $('#progList'), count = $('#progCount'), empty = $('#progEmpty');
  var STAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.6l2.6 5.3 5.8.8-4.2 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.2-4.1 5.8-.8z"/></svg>';
  function hl(text, q) {
    var t = esc(text);
    if (!q) return t;
    var re = new RegExp('(' + q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')', 'ig');
    return t.replace(re, '<mark>$1</mark>');
  }
  function render() {
    var q = F.q.trim().toLowerCase(), anyType = Object.keys(F.types).length > 0;
    var rows = S.filter(function (s) {
      if (F.day !== 'all' && s.day !== +F.day) return false;
      if (anyType && !F.types[s.type]) return false;
      if (F.trk !== 'all' && s.trk !== F.trk && s.trk !== 'ALL') return false;
      if (F.mine && !agenda[s.id]) return false;
      if (q && (s.title + ' ' + s.who + ' ' + s.room + ' ' + TRK[s.trk] + ' ' + TYPE[s.type]).toLowerCase().indexOf(q) === -1) return false;
      return true;
    });
    var html = '', cur = -1;
    rows.forEach(function (s) {
      if (s.day !== cur) {
        if (cur !== -1) html += '</div>';
        cur = s.day;
        html += '<div class="prog__day"><div class="prog__dayh"><b>' + DAYNAMES[s.day] + '</b><span class="mono">' + DAYSUB[s.day] + '</span></div>';
      }
      var on = !!agenda[s.id];
      html += '<article class="ses" data-id="' + s.id + '">' +
        '<p class="ses__t">' + s.start + '<small>– ' + s.end + '</small></p>' +
        '<p class="ses__k"><span class="tag tag--' + s.type + '">' + TYPE[s.type] + '</span></p>' +
        '<div class="ses__b"><h4>' + hl(s.title, q) + '</h4><p>' + hl(s.who, q) + ' · ' + hl(s.room, q) + (s.trk !== 'ALL' ? '<span class="trk">' + TRK[s.trk] + '</span>' : '') + '</p></div>' +
        '<button class="star" aria-pressed="' + on + '" aria-label="' + (on ? 'Remove from' : 'Add to') + ' my agenda: ' + esc(s.title) + '">' + STAR + '</button>' +
        '</article>';
    });
    if (cur !== -1) html += '</div>';
    list.innerHTML = html;
    empty.hidden = rows.length > 0;
    var n = Object.keys(agenda).length;
    count.textContent = rows.length + ' of ' + S.length + ' sessions' + (n ? ' · ' + n + ' starred' : '') + (F.mine && !n ? ' · star a session to add it to your agenda' : '');
  }
  setTimeout(function () { weekLis.forEach(function (l) { l.classList.toggle('is-sel', l.getAttribute('data-day') === F.day); }); });
  render();
  list.addEventListener('click', function (e) {
    var b = e.target.closest('.star'); if (!b) return;
    var id = b.closest('.ses').getAttribute('data-id'), s = S.filter(function (x) { return x.id === id; })[0];
    if (agenda[id]) delete agenda[id]; else agenda[id] = true;
    var on = !!agenda[id];
    b.setAttribute('aria-pressed', String(on));
    b.setAttribute('aria-label', (on ? 'Remove from' : 'Add to') + ' my agenda: ' + s.title);
    if (on && !reduce) { b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop'); }
    persist();
    if (F.mine) render(); else { var n = Object.keys(agenda).length; count.textContent = count.textContent.replace(/ · \d+ starred.*$/, '') + (n ? ' · ' + n + ' starred' : ''); }
  });
  var qIn = $('#q'), qt;
  qIn.addEventListener('input', function () { clearTimeout(qt); qt = setTimeout(function () { F.q = qIn.value; render(); }, 120); });
  document.addEventListener('keydown', function (e) {
    if (e.key === '/' && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) { e.preventDefault(); qIn.focus(); }
  });
  var dayBtns = $$('#dayFilter button'), weekLis = $$('.week li');
  function setDay(d) {
    F.day = d;
    dayBtns.forEach(function (b) { var on = b.getAttribute('data-day') === String(d); b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', String(on)); });
    weekLis.forEach(function (l) { l.classList.toggle('is-sel', l.getAttribute('data-day') === String(d)); });
    render();
  }
  dayBtns.forEach(function (b) { b.addEventListener('click', function () { setDay(b.getAttribute('data-day')); }); });
  weekLis.forEach(function (l) {
    l.tabIndex = 0; l.setAttribute('role', 'button');
    var go = function () { setDay(l.getAttribute('data-day')); };
    l.addEventListener('click', go);
    l.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
  });
  $$('#typeFilter button').forEach(function (b) {
    b.addEventListener('click', function () {
      var t = b.getAttribute('data-type'), on = !F.types[t];
      if (on) F.types[t] = true; else delete F.types[t];
      b.setAttribute('aria-pressed', String(on)); render();
    });
  });
  $('#trackFilter').addEventListener('change', function (e) { F.trk = e.target.value; render(); });
  var mine = $('#mineToggle');
  mine.addEventListener('click', function () { F.mine = !F.mine; mine.setAttribute('aria-pressed', String(F.mine)); render(); });
  $('#agendaLink').addEventListener('click', function () { if (!F.mine) mine.click(); });
  $('#resetF').addEventListener('click', function () {
    F.types = {}; F.trk = 'all'; F.q = ''; F.mine = false; qIn.value = ''; $('#trackFilter').value = 'all';
    $$('#typeFilter button').forEach(function (b) { b.setAttribute('aria-pressed', 'false'); });
    mine.setAttribute('aria-pressed', 'false'); setDay('all');
  });

  /* ---------- Expo floor plan ---------- */
  var svg = $('#floorSvg'), tip = $('#floorTip'), NS = 'http://www.w3.org/2000/svg';
  function el(n, a, p) { var e = document.createElementNS(NS, n); for (var k in a) e.setAttribute(k, a[k]); if (p) p.appendChild(e); return e; }
  el('rect', { x: 10, y: 10, width: 700, height: 380, rx: 14, fill: '#121829', stroke: '#2a3142', 'stroke-width': 1.5 }, svg);
  function zone(x, y, w, h, label) {
    el('rect', { x: x, y: y, width: w, height: h, rx: 8, fill: '#1a2133', stroke: '#4a5470', 'stroke-dasharray': '4 4' }, svg);
    var t = el('text', { x: x + w / 2, y: y + h / 2 + 4, 'text-anchor': 'middle', fill: '#8c93a3', 'font-family': 'IBM Plex Mono, monospace', 'font-size': 11 }, svg);
    t.textContent = label;
  }
  zone(642, 26, 56, 160, 'Stage 1');
  zone(452, 196, 246, 120, '');
  for (var r = 0; r < 5; r++) el('line', { x1: 470, x2: 680, y1: 214 + r * 20, y2: 214 + r * 20, stroke: '#3a4258', 'stroke-width': 3, 'stroke-linecap': 'round' }, svg);
  var pt = el('text', { x: 575, y: 309, 'text-anchor': 'middle', fill: '#8c93a3', 'font-family': 'IBM Plex Mono, monospace', 'font-size': 11 }, svg); pt.textContent = 'Poster boards · sessions 1–6';
  zone(26, 318, 170, 56, 'Demo stage 2');
  zone(208, 318, 150, 56, 'Café & charging');
  el('path', { d: 'M520 390 v-14 h80 v14', fill: 'none', stroke: '#ff5b14', 'stroke-width': 2 }, svg);
  var et = el('text', { x: 560, y: 368, 'text-anchor': 'middle', fill: '#ff5b14', 'font-family': 'IBM Plex Mono, monospace', 'font-size': 10.5 }, svg); et.textContent = 'ENTRANCE';
  var B = [];
  ['Tensorfield', 'Halcyon Compute'].forEach(function (n, i) { B.push({ x: 26 + i * 148, y: 26, w: 138, h: 92, n: n, t: 'Diamond', c: '#e8e9ee', id: 'D' + (i + 1), dark: true }); });
  ['Parallax AI', 'Basalt Cloud', 'Lattice Bio'].forEach(function (n, i) { B.push({ x: 322 + i * 106, y: 26, w: 96, h: 70, n: n, t: 'Platinum', c: '#9aa3b8', id: 'P' + (i + 1), dark: true }); });
  ['Kestrel Labs', 'Orchid Silicon', 'Sundial Analytics', 'Polaris Quant', 'Meridian Robotics', 'Quill & Vector'].forEach(function (n, i) { B.push({ x: 26 + i * 70, y: 132, w: 62, h: 52, n: n, t: 'Gold', c: '#5d6781', id: 'G' + (i + 1) }); });
  B.push({ x: 448, y: 132, w: 62, h: 52, n: 'Open Research Commons', t: 'Non-profit', c: '#5d6781', id: 'N1' });
  B.push({ x: 518, y: 132, w: 110, h: 52, n: 'CLAIR help desk & visa support', t: 'Conference services', c: '#ff5b14', id: 'H', short: 'Help desk' });
  ['Ferrous Data', 'Cobalt Systems', 'Tidal ML', 'Gradient Garden', 'Saffron AI', 'Vector Nest', 'Opal Robotics', 'Inkwell NLP', 'Monsoon Labs', 'Delta Sight', 'Banyan Data', 'Prism Health AI', 'Kite Compute', 'Zephyr Optics', 'Anvil Quant', 'Lotus Edge'].forEach(function (n, i) {
    B.push({ x: 26 + (i % 8) * 52, y: 198 + Math.floor(i / 8) * 54, w: 44, h: 44, n: n, t: i < 6 ? 'Silver' : 'Start-up alley', c: '#3a4258', id: 'S' + (i + 1) });
  });
  B.forEach(function (b) {
    var g = el('g', { class: 'booth', tabindex: 0, role: 'button', 'aria-label': 'Booth ' + b.id + ', ' + b.n + ', ' + b.t }, svg);
    el('rect', { x: b.x, y: b.y, width: b.w, height: b.h, rx: 6, fill: b.c }, g);
    var t = el('text', { x: b.x + 8, y: b.y + 16 }, g); t.textContent = b.id;
    if (b.dark) t.setAttribute('style', 'fill:#0b0f1a');
    if (b.w > 90) { var t2 = el('text', { x: b.x + 8, y: b.y + b.h - 10 }, g); t2.textContent = b.short || b.n; if (b.dark) t2.setAttribute('style', 'fill:#0b0f1a;font-size:11px'); }
    var show = function () {
      $$('.booth', svg).forEach(function (o) { o.classList.remove('is-on'); });
      g.classList.add('is-on');
      tip.innerHTML = '<b>Booth ' + b.id + '</b> · ' + esc(b.n) + ' – ' + b.t + (b.t === 'Diamond' || b.t === 'Platinum' ? ' sponsor' : '');
    };
    g.addEventListener('mouseenter', show); g.addEventListener('focus', show); g.addEventListener('click', show);
  });

  /* ---------- Fees currency ---------- */
  var fees = $('#fees');
  function setCur(c) {
    var sym = c === 'inr' ? '₹' : '$';
    fees.classList.add('is-swap');
    setTimeout(function () {
      $$('td[data-inr]', fees).forEach(function (td, i) {
        td.setAttribute('data-l', ['Member · early', 'Member · regular', 'Non-member · early', 'Non-member · regular'][i % 4]); td.textContent = td.getAttribute('data-' + c); td.setAttribute('data-sym', sym); });
      $$('.addons b').forEach(function (b) { b.textContent = b.getAttribute('data-' + c); });
      fees.classList.remove('is-swap');
    }, reduce ? 0 : 180);
    $$('[data-cur]').forEach(function (b) { var on = b.getAttribute('data-cur') === c; b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', String(on)); });
  }
  $$('[data-cur]').forEach(function (b) { b.addEventListener('click', function () { setCur(b.getAttribute('data-cur')); }); });
  setCur('inr');

  /* ---------- Reveal & counters ---------- */
  var revealEls = $$('.sec__head, .sec__row, .about, .dtable, .areas, .spk__c, .week, .fmt__c, .awards, .tw > div, .floor, .tier, .fees-wrap, .att__c, .map, .travel, .com > div, .contact');
  revealEls.forEach(function (e, i) { e.classList.add('rv'); e.style.transitionDelay = (e.matches('.spk__c, .fmt__c, .att__c, .com > div') ? (i % 4) * 70 : 0) + 'ms'; });
  function countUp(elm) {
    var target = parseFloat(elm.getAttribute('data-count')), dec = +(elm.getAttribute('data-dec') || 0);
    var fmt = function (v) { return dec ? v.toFixed(dec) : Math.round(v).toLocaleString('en-IN'); };
    if (reduce) { elm.textContent = fmt(target); return; }
    var t0 = null;
    function step(t) { if (!t0) t0 = t; var p = Math.min(1, (t - t0) / 1400), e = 1 - Math.pow(1 - p, 3); elm.textContent = fmt(target * e); if (p < 1) requestAnimationFrame(step); }
    requestAnimationFrame(step);
  }
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -8% 0px' });
    revealEls.forEach(function (e) { io.observe(e); });
    var co = new IntersectionObserver(function (es) {
      es.forEach(function (en) { if (en.isIntersecting) { countUp(en.target); co.unobserve(en.target); } });
    });
    $$('[data-count]').forEach(function (e) { co.observe(e); });
  } else {
    revealEls.forEach(function (e) { e.classList.add('in'); });
    $$('[data-count]').forEach(countUp);
  }

  /* ---------- Hero: live embedding field ---------- */
  var cv = $('#field'), ctx = cv.getContext('2d'), hero = $('.hero');
  var W = 0, H = 0, DPR = 1, pts = [], centers = [], mouse = null, running = true, t0 = performance.now();
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function gauss() { var u = 1 - Math.random(), v = Math.random(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }
  function build() {
    var r = hero.getBoundingClientRect();
    DPR = Math.min(2, window.devicePixelRatio || 1);
    W = r.width; H = r.height;
    cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR);
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    var wide = W > 960, n = wide ? 170 : 90, k = wide ? 7 : 5;
    centers = [];
    for (var i = 0; i < k; i++) centers.push({ x: wide ? rnd(.5, .95) * W : rnd(.1, .9) * W, y: rnd(.12, .82) * H, s: rnd(28, 60) * (wide ? 1 : .8), acc: i === 0 });
    pts = [];
    for (var j = 0; j < n; j++) {
      var c = centers[j % k];
      pts.push({ bx: c.x + gauss() * c.s, by: c.y + gauss() * c.s, ph: rnd(0, 6.28), sp: rnd(.25, .6), amp: rnd(3, 9), acc: c.acc, r: rnd(1.4, 2.6), x: 0, y: 0 });
    }
  }
  function frame(now) {
    var t = (now - t0) / 1000;
    ctx.clearRect(0, 0, W, H);
    pts.forEach(function (p) { p.x = p.bx + Math.cos(t * p.sp + p.ph) * p.amp; p.y = p.by + Math.sin(t * p.sp * 1.3 + p.ph) * p.amp; });
    // edges within neighbourhoods
    ctx.lineWidth = 1;
    for (var i = 0; i < pts.length; i++) {
      for (var j = i + 1; j < pts.length; j++) {
        var a = pts[i], b = pts[j], dx = a.x - b.x, dy = a.y - b.y, d2 = dx * dx + dy * dy;
        if (d2 < 3600) {
          var al = (1 - d2 / 3600) * (a.acc && b.acc ? .35 : .14);
          ctx.strokeStyle = a.acc && b.acc ? 'rgba(255,91,20,' + al + ')' : 'rgba(11,15,26,' + al + ')';
          ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
        }
      }
    }
    // query point
    var q = mouse;
    if (!q) {
      var c0 = centers[0];
      q = { x: c0.x + Math.cos(t * .35) * 120, y: c0.y + Math.sin(t * .5) * 70, auto: true };
    }
    var near = pts.map(function (p) { var dx = p.x - q.x, dy = p.y - q.y; return { p: p, d: dx * dx + dy * dy }; }).sort(function (a, b) { return a.d - b.d; }).slice(0, 7);
    near.forEach(function (n, i) {
      ctx.strokeStyle = 'rgba(255,91,20,' + (0.75 - i * .08) + ')';
      ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(q.x, q.y); ctx.lineTo(n.p.x, n.p.y); ctx.stroke();
      n.p.hot = true;
    });
    pts.forEach(function (p) {
      if (p.hot) {
        ctx.fillStyle = 'rgba(255,91,20,.18)'; ctx.beginPath(); ctx.arc(p.x, p.y, p.r + 6, 0, 6.283); ctx.fill();
        ctx.fillStyle = '#ff5b14';
      } else ctx.fillStyle = p.acc ? 'rgba(255,91,20,.85)' : 'rgba(11,15,26,.55)';
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.283); ctx.fill();
      p.hot = false;
    });
    // query glyph
    var g = ctx.createRadialGradient(q.x, q.y, 0, q.x, q.y, 46);
    g.addColorStop(0, 'rgba(255,91,20,.28)'); g.addColorStop(1, 'rgba(255,91,20,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(q.x, q.y, 46, 0, 6.283); ctx.fill();
    ctx.fillStyle = '#0b0f1a'; ctx.beginPath(); ctx.arc(q.x, q.y, 4, 0, 6.283); ctx.fill();
    ctx.strokeStyle = '#ff5b14'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(q.x, q.y, 9, 0, 6.283); ctx.stroke();
    ctx.font = '500 11px "IBM Plex Mono", monospace'; ctx.fillStyle = 'rgba(11,15,26,.6)';
    ctx.fillText('query · k = 7', q.x + 14, q.y - 12);
    if (running && !reduce) requestAnimationFrame(frame);
  }
  build();
  requestAnimationFrame(frame);
  var rt;
  window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(function () { build(); if (reduce) requestAnimationFrame(frame); }, 150); });
  hero.addEventListener('pointermove', function (e) {
    if (e.pointerType !== 'mouse') return;
    var r = hero.getBoundingClientRect(); mouse = { x: e.clientX - r.left, y: e.clientY - r.top };
    if (reduce) requestAnimationFrame(frame);
  });
  hero.addEventListener('pointerleave', function () { mouse = null; });
  if ('IntersectionObserver' in window && !reduce) {
    new IntersectionObserver(function (es) {
      var vis = es[0].isIntersecting;
      if (vis && !running) { running = true; requestAnimationFrame(frame); }
      running = vis;
    }).observe(hero);
  }
})();
