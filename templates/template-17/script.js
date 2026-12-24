/* Template 17 – Lattice */
(function () {
  'use strict';
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* ---------- Header ---------- */
  var hdr = $('.hdr');
  function onScroll() { hdr.classList.toggle('is-solid', window.scrollY > 30); }
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  /* ---------- Mobile nav ---------- */
  var burger = $('#burger'), nav = $('#nav');
  function setNav(open) {
    nav.classList.toggle('is-open', open);
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    if (open) hdr.classList.add('is-solid'); else onScroll();
  }
  burger.addEventListener('click', function () { setNav(!nav.classList.contains('is-open')); });
  nav.addEventListener('click', function (e) { if (e.target.closest('a')) setNav(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && nav.classList.contains('is-open')) { setNav(false); burger.focus(); } });

  /* ---------- Active nav link ---------- */
  var links = $$('.nav a[href^="#"]:not(.btn)');
  var targets = links.map(function (a) { return document.getElementById(a.getAttribute('href').slice(1)); });
  if ('IntersectionObserver' in window) {
    var navIO = new IntersectionObserver(function (es) {
      es.forEach(function (en) {
        if (!en.isIntersecting) return;
        links.forEach(function (a) { a.classList.toggle('is-active', a.getAttribute('href') === '#' + en.target.id); });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    targets.forEach(function (t) { if (t) navIO.observe(t); });
  }

  /* ---------- Countdown ---------- */
  var target = new Date('2027-02-13T11:59:00Z').getTime(); /* 12 Feb 23:59 AoE */
  var units = {};
  $$('#countdown [data-u]').forEach(function (el) { units[el.getAttribute('data-u')] = el; });
  function pad(n, l) { n = String(n); while (n.length < l) n = '0' + n; return n; }
  function tick() {
    var s = Math.max(0, Math.floor((target - Date.now()) / 1000));
    units.d.textContent = pad(Math.floor(s / 86400), 3);
    units.h.textContent = pad(Math.floor(s % 86400 / 3600), 2);
    units.m.textContent = pad(Math.floor(s % 3600 / 60), 2);
    units.s.textContent = pad(s % 60, 2);
  }
  tick(); setInterval(tick, 1000);

  /* ---------- Reveal + counters ---------- */
  function fmt(n) { return n.toLocaleString('en-US'); }
  function count(el) {
    var end = parseInt(el.getAttribute('data-count'), 10), suf = el.getAttribute('data-suffix') || '';
    if (reduce) { el.textContent = fmt(end) + suf; return; }
    var t0 = null;
    function step(t) {
      if (!t0) t0 = t;
      var p = Math.min(1, (t - t0) / 1600), e = 1 - Math.pow(1 - p, 4);
      el.textContent = fmt(Math.round(end * e)) + (p === 1 ? suf : '');
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  var revs = $$('.reveal');
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (en) {
        if (!en.isIntersecting) return;
        en.target.classList.add('is-in');
        $$('[data-count]', en.target).forEach(count);
        io.unobserve(en.target);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.06 });
    revs.forEach(function (el) {
      var i = el.parentElement ? Array.prototype.indexOf.call(el.parentElement.children, el) : 0;
      el.style.transitionDelay = Math.min(i, 6) * 60 + 'ms';
      io.observe(el);
    });
  } else {
    revs.forEach(function (el) { el.classList.add('is-in'); });
  }

  /* ---------- Track tabs (CfP) ---------- */
  var tabs = $$('.trk__tab');
  function selectTab(tab) {
    tabs.forEach(function (t) {
      var on = t === tab;
      t.setAttribute('aria-selected', on ? 'true' : 'false');
      t.tabIndex = on ? 0 : -1;
      document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
    });
  }
  tabs.forEach(function (t, i) {
    t.addEventListener('click', function () { selectTab(t); });
    t.addEventListener('keydown', function (e) {
      var d = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0;
      if (!d) return;
      e.preventDefault();
      var n = tabs[(i + d + tabs.length) % tabs.length];
      selectTab(n); n.focus();
    });
  });

  /* ---------- Currency toggle ---------- */
  var fees = $('#fees');
  $$('.cur__btn').forEach(function (b) {
    b.addEventListener('click', function () {
      if (b.classList.contains('is-on')) return;
      var cur = b.getAttribute('data-cur');
      $$('.cur__btn').forEach(function (x) { var on = x === b; x.classList.toggle('is-on', on); x.setAttribute('aria-pressed', on ? 'true' : 'false'); });
      fees.classList.add('is-swap');
      setTimeout(function () {
        $$('td[data-inr]', fees).forEach(function (td) { td.textContent = td.getAttribute('data-' + cur); });
        fees.classList.remove('is-swap');
      }, reduce ? 0 : 180);
    });
  });

  /* ---------- Programme ---------- */
  var TR = {
    keynote: { n: 'Keynote', c: '#090c22' },
    research: { n: 'Research', c: '#5b4bff' },
    ads: { n: 'Applied DS', c: '#0bb5cc' },
    dnb: { n: 'Datasets & Benchmarks', c: '#f5a524' },
    tutorial: { n: 'Tutorial', c: '#ff5d73' },
    workshop: { n: 'Workshop', c: '#3bb273' },
    cup: { n: 'KDX Cup', c: '#c026d3' },
    social: { n: 'Social & community', c: '#8a8fb3' }
  };
  var DAYS = [
    { id: 'd1', d: 'Mon 9 Aug', l: 'Tutorials & workshops', s: [
      ['08:00', '09:00', 'social', 'Registration & breakfast', 'Foyer, Level 1'],
      ['09:00', '12:00', 'tutorial', 'Retrieval-Augmented Generation over Structured Data', 'Hall 3A · Hands-on'],
      ['09:00', '12:00', 'tutorial', 'Causal Inference for Online Experiments', 'Hall 3B · Lecture'],
      ['09:00', '17:30', 'workshop', 'Mining & Learning with Graphs (MLG)', 'Room 201'],
      ['09:00', '17:30', 'workshop', 'Data Science for Climate & Earth', 'Room 202'],
      ['13:30', '16:30', 'tutorial', 'Vector Databases from the Inside Out', 'Hall 3A · Hands-on'],
      ['13:30', '16:30', 'tutorial', 'Graph Foundation Models: Promise and Pitfalls', 'Hall 3B · Lecture'],
      ['14:00', '17:30', 'social', 'Doctoral Consortium', 'Room 105 · invitation only'],
      ['18:30', '21:00', 'social', 'Welcome reception', 'DICC Sky Terrace', 1]
    ] },
    { id: 'd2', d: 'Tue 10 Aug', l: 'Main conference', s: [
      ['08:45', '09:30', 'keynote', 'Opening ceremony & awards preview', 'Plenary Hall A', 1],
      ['09:30', '10:30', 'keynote', 'Learning from the Long Tail of the Web – Prof. Ananya Raghunathan', 'Plenary Hall A · live captioned', 1],
      ['11:00', '12:30', 'research', 'Graph Neural Networks I', 'Hall 1 · Chair: I. Solberg'],
      ['11:00', '12:30', 'research', 'LLMs for Tabular Data', 'Hall 2 · Chair: H. Iyengar'],
      ['11:00', '12:30', 'ads', 'Recommendation in Production', 'Hall 3 · Chair: N. Rao'],
      ['11:00', '12:30', 'dnb', 'Benchmarks for Time Series', 'Room 201'],
      ['14:00', '15:00', 'keynote', 'Query Optimisers that Learn – Dr. Mateo Villanueva', 'Plenary Hall A', 1],
      ['15:30', '17:00', 'research', 'Fairness & Privacy', 'Hall 1'],
      ['15:30', '17:00', 'ads', 'Fraud & Risk Analytics', 'Hall 3'],
      ['15:30', '17:00', 'research', 'Query Processing & Vector Search', 'Hall 2'],
      ['17:30', '19:30', 'social', 'Poster session A & industry expo', 'Exhibition Hall']
    ] },
    { id: 'd3', d: 'Wed 11 Aug', l: 'Main conference', s: [
      ['09:00', '10:00', 'keynote', 'Graphs All the Way Down – Prof. Ingrid Solberg', 'Plenary Hall A', 1],
      ['10:30', '12:00', 'research', 'Spatio-temporal Mining', 'Hall 1'],
      ['10:30', '12:00', 'ads', 'Health & Life Sciences', 'Hall 3'],
      ['10:30', '12:00', 'dnb', 'Open Datasets for the Web', 'Room 201'],
      ['10:30', '12:00', 'research', 'Knowledge Graphs & Reasoning', 'Hall 2'],
      ['13:30', '14:30', 'keynote', 'Data Science for a Warming Planet – Dr. Kwame Asante', 'Plenary Hall A', 1],
      ['15:00', '16:30', 'research', 'Recommender Systems II', 'Hall 1'],
      ['15:00', '16:30', 'ads', 'Panel: Deploying LLM Agents Safely', 'Hall 3'],
      ['15:00', '16:30', 'social', 'Women in Data Science lunch & mentoring', 'Room 105'],
      ['17:00', '18:30', 'social', 'Poster session B & student research competition', 'Exhibition Hall']
    ] },
    { id: 'd4', d: 'Thu 12 Aug', l: 'Main conference', s: [
      ['09:00', '10:00', 'keynote', 'Trustworthy Recommendation at Billion Scale – Prof. Mei-Ling Zhou', 'Plenary Hall A', 1],
      ['10:30', '12:00', 'research', 'Anomaly Detection', 'Hall 1'],
      ['10:30', '12:00', 'research', 'Foundation Models: Evaluation', 'Hall 2'],
      ['10:30', '12:00', 'ads', 'Search & Advertising', 'Hall 3'],
      ['10:30', '12:00', 'dnb', 'Reproducibility & Artefacts', 'Room 201'],
      ['13:30', '14:30', 'keynote', 'From Lakehouse to Agent House – Dr. Rohan Kapadia', 'Plenary Hall A · ADS keynote', 1],
      ['15:00', '16:30', 'keynote', 'Awards plenary: Best Papers, Test-of-Time & Innovation Award', 'Plenary Hall A', 1],
      ['19:30', '22:30', 'social', 'Conference banquet', 'Golconda Gardens · shuttles from 18:45', 1]
    ] },
    { id: 'd5', d: 'Fri 13 Aug', l: 'Workshops & KDX Cup', s: [
      ['09:00', '10:00', 'keynote', 'Privacy as a Systems Problem – Prof. Sofia Marchetti', 'Plenary Hall A', 1],
      ['10:30', '17:30', 'workshop', 'LLMs Meet Databases', 'Room 201'],
      ['10:30', '17:30', 'workshop', 'Fairness in Recommender Systems', 'Room 202'],
      ['10:30', '17:30', 'workshop', 'Urban Computing', 'Room 203'],
      ['10:30', '13:00', 'cup', 'KDX Cup finals: Track A presentations', 'Hall 3'],
      ['14:00', '16:00', 'cup', 'KDX Cup finals: Track B live agent demos', 'Hall 3'],
      ['16:30', '17:30', 'keynote', 'What Do Language Models Know About the Web? – Dr. Leila Haddad', 'Plenary Hall A · closing keynote', 1],
      ['17:30', '18:00', 'social', 'Closing ceremony & handover to KDX 2028', 'Plenary Hall A']
    ] }
  ];
  var KEY = 'kdx27-agenda';
  var mine = {};
  try { mine = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { mine = {}; }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(mine)); } catch (e) { /* storage unavailable */ } }

  var state = { day: 0, tracks: {}, q: '', mine: false };
  var dayWrap = $('#pgDays'), filt = $('#pgFilters'), list = $('#pgList'), empty = $('#pgEmpty'), search = $('#pgSearch'), mineBtn = $('#pgMine'), cnt = $('#pgCount');

  DAYS.forEach(function (d, i) {
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'pg__day'; b.setAttribute('role', 'tab'); b.id = 'pgd-' + d.id;
    b.setAttribute('aria-controls', 'pgList');
    b.innerHTML = '<b>' + d.d + '</b><span>' + d.l + '</span>';
    b.addEventListener('click', function () { state.day = i; render(); });
    b.addEventListener('keydown', function (e) {
      var k = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (!k) return;
      e.preventDefault(); state.day = (i + k + DAYS.length) % DAYS.length; render();
      dayWrap.children[state.day].focus();
    });
    dayWrap.appendChild(b);
  });

  function chip(key, label, color, all) {
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'chip' + (all ? ' chip--all' : ''); b.style.setProperty('--c', color);
    b.setAttribute('aria-pressed', all ? 'true' : 'false'); b.setAttribute('data-k', key);
    b.innerHTML = (all ? '' : '<i aria-hidden="true"></i>') + label;
    b.addEventListener('click', function () {
      if (all) state.tracks = {};
      else { if (state.tracks[key]) delete state.tracks[key]; else state.tracks[key] = 1; }
      render();
    });
    filt.appendChild(b);
  }
  chip('all', 'All tracks', '#090c22', true);
  Object.keys(TR).forEach(function (k) { chip(k, TR[k].n, TR[k].c); });

  search.addEventListener('input', function () { state.q = search.value.trim().toLowerCase(); render(); });
  mineBtn.addEventListener('click', function () { state.mine = !state.mine; render(); });

  function esc(s) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;'); }
  var starSVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 3.5 2.6 5.4 5.9.8-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8L3.5 9.7l5.9-.8z"/></svg>';

  function render() {
    $$('.pg__day', dayWrap).forEach(function (b, i) { var on = i === state.day; b.setAttribute('aria-selected', on ? 'true' : 'false'); b.tabIndex = on ? 0 : -1; });
    list.setAttribute('aria-labelledby', 'pgd-' + DAYS[state.day].id);
    var anyT = Object.keys(state.tracks).length > 0;
    $$('.chip', filt).forEach(function (c) {
      var k = c.getAttribute('data-k');
      c.setAttribute('aria-pressed', (k === 'all' ? !anyT : !!state.tracks[k]) ? 'true' : 'false');
    });
    mineBtn.setAttribute('aria-pressed', state.mine ? 'true' : 'false');
    cnt.textContent = Object.keys(mine).length;

    var day = DAYS[state.day], slots = {}, order = [];
    day.s.forEach(function (s, i) {
      var id = day.id + '-' + i, tr = TR[s[2]];
      if (anyT && !state.tracks[s[2]]) return;
      if (state.mine && !mine[id]) return;
      if (state.q && (s[3] + ' ' + s[4] + ' ' + tr.n).toLowerCase().indexOf(state.q) < 0) return;
      if (!slots[s[0]]) { slots[s[0]] = []; order.push(s[0]); }
      slots[s[0]].push({ s: s, id: id, tr: tr });
    });
    var html = '';
    order.forEach(function (t) {
      var ends = slots[t].map(function (x) { return x.s[1]; }).sort();
      html += '<div class="slot"><p class="slot__t">' + t + '<small>– ' + ends[ends.length - 1] + '</small></p><div class="slot__s">';
      slots[t].forEach(function (x) {
        var on = !!mine[x.id];
        html += '<article class="ses' + (x.s[5] ? ' ses--wide' : '') + '" style="--c:' + x.tr.c + '">' +
          '<p class="ses__k">' + esc(x.tr.n) + '</p>' +
          '<h4>' + esc(x.s[3]) + '</h4><p>' + esc(x.s[4]) + (x.s[1] !== ends[ends.length - 1] ? ' · ' + x.s[0] + '–' + x.s[1] : '') + '</p>' +
          '<button type="button" class="star" data-id="' + x.id + '" aria-pressed="' + on + '" aria-label="' + (on ? 'Remove from' : 'Add to') + ' my agenda: ' + esc(x.s[3]) + '">' + starSVG + '</button></article>';
      });
      html += '</div></div>';
    });
    list.innerHTML = html;
    empty.hidden = order.length > 0;
  }
  list.addEventListener('click', function (e) {
    var b = e.target.closest('.star');
    if (!b) return;
    var id = b.getAttribute('data-id');
    if (mine[id]) delete mine[id]; else mine[id] = 1;
    save();
    var on = !!mine[id];
    b.setAttribute('aria-pressed', on ? 'true' : 'false');
    b.setAttribute('aria-label', b.getAttribute('aria-label').replace(/^(Add to|Remove from)/, on ? 'Remove from' : 'Add to'));
    b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop');
    cnt.textContent = Object.keys(mine).length;
    if (state.mine && !on) render();
  });
  render();

  /* ---------- Hero graph (canvas) ---------- */
  var cv = $('#graph');
  if (cv && cv.getContext) {
    var ctx = cv.getContext('2d'), W = 0, H = 0, dpr = 1, nodes = [], packets = [], mouse = { x: -999, y: -999 }, raf = null, visible = true;
    var COLS = ['#7b6cff', '#19d3e6', '#ff5d73', '#c3f25a', '#ffb547'];
    function size() {
      var r = cv.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = r.width; H = r.height;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var n = Math.round(Math.min(95, Math.max(34, W * H / 15000)));
      nodes = [];
      for (var i = 0; i < n; i++) {
        var hub = Math.random() < 0.12;
        nodes.push({
          x: Math.random() * W, y: Math.random() * H,
          vx: (Math.random() - .5) * .22, vy: (Math.random() - .5) * .22,
          r: hub ? 3.2 + Math.random() * 1.6 : 1.2 + Math.random() * 1.3,
          c: hub ? COLS[i % COLS.length] : 'rgba(200,205,255,.75)', hub: hub
        });
      }
      packets = [];
    }
    var LINK = 150;
    function frame(still) {
      ctx.clearRect(0, 0, W, H);
      var i, j, a, b, dx, dy, d;
      for (i = 0; i < nodes.length; i++) {
        a = nodes[i];
        if (!still) {
          a.x += a.vx; a.y += a.vy;
          if (a.x < -20) a.x = W + 20; if (a.x > W + 20) a.x = -20;
          if (a.y < -20) a.y = H + 20; if (a.y > H + 20) a.y = -20;
        }
      }
      for (i = 0; i < nodes.length; i++) {
        a = nodes[i];
        for (j = i + 1; j < nodes.length; j++) {
          b = nodes[j]; dx = a.x - b.x; dy = a.y - b.y;
          if (Math.abs(dx) > LINK || Math.abs(dy) > LINK) continue;
          d = Math.sqrt(dx * dx + dy * dy);
          if (d < LINK) {
            var near = Math.hypot((a.x + b.x) / 2 - mouse.x, (a.y + b.y) / 2 - mouse.y) < 160;
            ctx.strokeStyle = near ? 'rgba(25,211,230,' + (0.55 * (1 - d / LINK)) + ')' : 'rgba(150,150,255,' + (0.22 * (1 - d / LINK)) + ')';
            ctx.lineWidth = near ? 1.2 : .8;
            ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
            if (!still && (a.hub || b.hub) && packets.length < 26 && Math.random() < 0.0035) packets.push({ a: a, b: b, t: 0, c: a.hub ? a.c : b.c });
          }
        }
      }
      for (i = packets.length - 1; i >= 0; i--) {
        var p = packets[i];
        p.t += 0.012;
        if (p.t >= 1 || Math.hypot(p.a.x - p.b.x, p.a.y - p.b.y) > LINK) { packets.splice(i, 1); continue; }
        var px = p.a.x + (p.b.x - p.a.x) * p.t, py = p.a.y + (p.b.y - p.a.y) * p.t;
        ctx.fillStyle = p.c; ctx.shadowColor = p.c; ctx.shadowBlur = 10;
        ctx.beginPath(); ctx.arc(px, py, 2.2, 0, 6.283); ctx.fill();
        ctx.shadowBlur = 0;
      }
      for (i = 0; i < nodes.length; i++) {
        a = nodes[i];
        if (a.hub) {
          ctx.fillStyle = a.c; ctx.globalAlpha = .18;
          ctx.beginPath(); ctx.arc(a.x, a.y, a.r * 3.4, 0, 6.283); ctx.fill();
          ctx.globalAlpha = 1;
        }
        ctx.fillStyle = a.c;
        ctx.beginPath(); ctx.arc(a.x, a.y, a.r, 0, 6.283); ctx.fill();
      }
    }
    function loop() { frame(false); raf = visible ? requestAnimationFrame(loop) : null; }
    size();
    if (reduce) frame(true); else loop();
    var rt;
    window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(function () { size(); if (reduce) frame(true); }, 150); });
    var hero = $('.hero');
    hero.addEventListener('pointermove', function (e) { var r = cv.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; });
    hero.addEventListener('pointerleave', function () { mouse.x = mouse.y = -999; });
    if ('IntersectionObserver' in window && !reduce) {
      new IntersectionObserver(function (es) {
        visible = es[0].isIntersecting;
        if (visible && !raf) loop();
      }).observe(hero);
    }
  }
})();
