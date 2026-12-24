/* Template 18 – Heritage */
(function () {
  'use strict';
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* ---------- Header ---------- */
  var hdr = $('.hdr'), strip = $('.strip');
  function onScroll() {
    var lim = strip && strip.offsetHeight ? strip.offsetHeight + 40 : 40;
    hdr.classList.toggle('is-solid', window.scrollY > lim || nav.classList.contains('is-open'));
  }
  var burger = $('#burger'), nav = $('#nav');
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  /* ---------- Mobile nav ---------- */
  function setNav(open) {
    nav.classList.toggle('is-open', open);
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    onScroll();
  }
  burger.addEventListener('click', function () { setNav(!nav.classList.contains('is-open')); });
  nav.addEventListener('click', function (e) { if (e.target.closest('a')) setNav(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && nav.classList.contains('is-open')) { setNav(false); burger.focus(); } });

  /* ---------- Active link ---------- */
  var links = $$('.nav a[href^="#"]:not(.btn)');
  if ('IntersectionObserver' in window) {
    var nio = new IntersectionObserver(function (es) {
      es.forEach(function (en) {
        if (en.isIntersecting) links.forEach(function (a) { a.classList.toggle('is-active', a.getAttribute('href') === '#' + en.target.id); });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    links.forEach(function (a) { var t = document.getElementById(a.getAttribute('href').slice(1)); if (t) nio.observe(t); });
  }

  /* ---------- Countdown ---------- */
  var target = new Date('2027-12-10T10:00:00+05:30').getTime(), u = {};
  $$('#countdown [data-u]').forEach(function (el) { u[el.getAttribute('data-u')] = el; });
  function pad(n, l) { n = String(n); while (n.length < l) n = '0' + n; return n; }
  function tick() {
    var s = Math.max(0, Math.floor((target - Date.now()) / 1000));
    u.d.textContent = pad(Math.floor(s / 86400), 3);
    u.h.textContent = pad(Math.floor(s % 86400 / 3600), 2);
    u.m.textContent = pad(Math.floor(s % 3600 / 60), 2);
    u.s.textContent = pad(s % 60, 2);
  }
  tick(); setInterval(tick, 1000);

  /* ---------- Reveal & counters (Indian digit grouping) ---------- */
  function fmt(n) { return n.toLocaleString('en-IN'); }
  function count(el) {
    var end = parseInt(el.getAttribute('data-count'), 10), suf = el.getAttribute('data-suffix') || '';
    if (reduce) { el.textContent = fmt(end) + suf; return; }
    var t0 = null;
    (function step(t) {
      if (!t0) t0 = t;
      var p = Math.min(1, (t - t0) / 1800), e = 1 - Math.pow(1 - p, 3);
      el.textContent = fmt(Math.round(end * e)) + (p === 1 ? suf : '');
      if (p < 1) requestAnimationFrame(step);
    })(performance.now());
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
      el.style.transitionDelay = Math.min(i, 6) * 70 + 'ms';
      io.observe(el);
    });
  } else { revs.forEach(function (el) { el.classList.add('is-in'); }); }

  /* ---------- Tabs helper (congresses) ---------- */
  function tabs(list) {
    function sel(t) {
      list.forEach(function (x) {
        var on = x === t;
        x.setAttribute('aria-selected', on ? 'true' : 'false');
        x.tabIndex = on ? 0 : -1;
        document.getElementById(x.getAttribute('aria-controls')).hidden = !on;
      });
    }
    list.forEach(function (t, i) {
      t.addEventListener('click', function () { sel(t); });
      t.addEventListener('keydown', function (e) {
        var d = (e.key === 'ArrowRight' || e.key === 'ArrowDown') ? 1 : (e.key === 'ArrowLeft' || e.key === 'ArrowUp') ? -1 : 0;
        if (!d) return;
        e.preventDefault();
        var n = list[(i + d + list.length) % list.length]; sel(n); n.focus();
      });
    });
  }
  tabs($$('.cg__tab'));

  /* ---------- Programme ---------- */
  var TY = {
    ceremony: { n: 'Ceremony', c: '#c96a0e' },
    plenary: { n: 'Plenary', c: '#211d5e' },
    technical: { n: 'Technical sessions', c: '#0d6e6e' },
    congress: { n: 'Congresses', c: '#b8325a' },
    tutorial: { n: 'Tutorials', c: '#a57d2c' },
    culture: { n: 'Cultural & social', c: '#7a2a6b' }
  };
  var DAYS = [
    { d: 'Thu 9 Dec', l: 'Tutorials & congresses', tag: 'Day 0', s: [
      ['08:30', '09:30', 'culture', 'Registration, welcome kit & masala chai', 'Main foyer'],
      ['09:30', '13:00', 'tutorial', 'Pre-conference tutorials', 'Sabha Halls 1–4', ['Generative AI for Indic Languages', 'Power Electronics for EV Chargers', 'RISC-V SoC Design Flow', 'Optimisation for 6G Networks']],
      ['10:00', '17:30', 'congress', 'Student Congress – opening & Code for Bharat hackathon', 'Darbar Hall'],
      ['14:00', '17:30', 'congress', 'Women in Engineering – Shakti Summit', 'Sabha Hall A'],
      ['14:00', '17:30', 'congress', 'Young Professionals Congress – Founders\u2019 fireside', 'Sabha Hall B'],
      ['18:30', '21:00', 'culture', 'Welcome reception with Rajasthani folk music', 'Convention lawns']
    ] },
    { d: 'Fri 10 Dec', l: 'Inauguration', tag: 'Day 1', s: [
      ['09:30', '11:00', 'ceremony', 'Inaugural ceremony – Deep Prajwalan & address by the Chief Guest', 'Darbar Hall', null, 1],
      ['11:30', '12:30', 'plenary', 'Plenary I – Space Technology for Bharat\u2019s Farmers · Dr. Kavita Shekhawat', 'Darbar Hall', null, 1],
      ['12:30', '13:30', 'plenary', 'Plenary II – Building India\u2019s Semiconductor Stack · Dr. Meera Iyer-Bose', 'Darbar Hall'],
      ['14:30', '16:00', 'technical', 'Technical sessions 1A–1H', 'Sabha Halls 1–8', ['AI & ML', '5G/6G', 'Power & Energy', 'VLSI', 'Signal Processing', 'Robotics', 'Biomedical', 'Humanity']],
      ['14:30', '17:30', 'congress', 'Industry Forum – CXO panel & expo opening', 'Exhibition Pavilion'],
      ['16:30', '18:00', 'technical', 'Technical sessions 2A–2H', 'Sabha Halls 1–8'],
      ['19:00', '22:30', 'culture', 'Rang-e-Rajasthan cultural evening & royal dinner', 'Sheesh Bagh Palace', null, 1]
    ] },
    { d: 'Sat 11 Dec', l: 'Research & industry', tag: 'Day 2', s: [
      ['09:00', '10:00', 'plenary', 'Plenary III – Indic Language AI at Population Scale · Prof. Raghav Venkatachalam', 'Darbar Hall', null, 1],
      ['10:00', '11:00', 'plenary', 'Plenary IV – 6G for the Next Billion · Dr. Farah Siddiqui', 'Darbar Hall'],
      ['11:30', '13:00', 'technical', 'Technical sessions 3A–3H', 'Sabha Halls 1–8'],
      ['11:30', '13:30', 'congress', 'Udyam Startup Pitch – final round', 'Exhibition Pavilion'],
      ['14:30', '16:00', 'congress', 'Humanitarian Technology – Seva Summit', 'Sabha Hall C'],
      ['14:30', '16:00', 'technical', 'Poster session & student project expo', 'Exhibition Pavilion'],
      ['16:30', '18:00', 'technical', 'Technical sessions 4A–4H', 'Sabha Halls 1–8'],
      ['19:30', '22:00', 'culture', 'India Council awards banquet', 'Rajmahal Lawns']
    ] },
    { d: 'Sun 12 Dec', l: 'Valedictory', tag: 'Day 3', s: [
      ['09:00', '10:00', 'plenary', 'Plenary V – Engineering for Humanity: The Next Hundred Years · Prof. Ananda Mukherjee', 'Darbar Hall', null, 1],
      ['10:15', '11:30', 'plenary', 'Panel – Engineering a Viksit Bharat @2047', 'Darbar Hall'],
      ['11:45', '13:15', 'technical', 'Technical sessions 5A–5H', 'Sabha Halls 1–8'],
      ['14:30', '16:00', 'ceremony', 'Valedictory ceremony, best paper & Shakti awards', 'Darbar Hall', null, 1],
      ['16:30', '19:00', 'culture', 'Excursion: Nahargarh sunset trail', 'Departs from main gate']
    ] }
  ];
  var dEl = $('#prDays'), fEl = $('#prFilters'), lEl = $('#prList'), st = { day: 1, on: {} };
  Object.keys(TY).forEach(function (k) { st.on[k] = true; });

  DAYS.forEach(function (d, i) {
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'pr__day'; b.id = 'prd-' + i; b.setAttribute('role', 'tab'); b.setAttribute('aria-controls', 'prList');
    b.innerHTML = '<small>' + d.tag + '</small><b>' + d.d + '</b><span>' + d.l + '</span>';
    b.addEventListener('click', function () { st.day = i; draw(); });
    b.addEventListener('keydown', function (e) {
      var k = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (!k) return;
      e.preventDefault(); st.day = (i + k + DAYS.length) % DAYS.length; draw(); dEl.children[st.day].focus();
    });
    dEl.appendChild(b);
  });
  Object.keys(TY).forEach(function (k) {
    var c = document.createElement('button');
    c.type = 'button'; c.className = 'chip'; c.style.setProperty('--c', TY[k].c); c.setAttribute('data-k', k);
    c.innerHTML = '<i aria-hidden="true"></i>' + TY[k].n;
    c.addEventListener('click', function () {
      var all = Object.keys(TY).every(function (x) { return st.on[x]; });
      if (all) { Object.keys(TY).forEach(function (x) { st.on[x] = x === k; }); }
      else { st.on[k] = !st.on[k]; if (!Object.keys(TY).some(function (x) { return st.on[x]; })) Object.keys(TY).forEach(function (x) { st.on[x] = true; }); }
      draw();
    });
    fEl.appendChild(c);
  });
  function esc(s) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;'); }
  function draw() {
    $$('.pr__day', dEl).forEach(function (b, i) { var on = i === st.day; b.setAttribute('aria-selected', on ? 'true' : 'false'); b.tabIndex = on ? 0 : -1; });
    lEl.setAttribute('aria-labelledby', 'prd-' + st.day);
    var all = Object.keys(TY).every(function (x) { return st.on[x]; });
    $$('.chip', fEl).forEach(function (c) { c.setAttribute('aria-pressed', !all && st.on[c.getAttribute('data-k')] ? 'true' : 'false'); });
    var h = '';
    DAYS[st.day].s.forEach(function (s) {
      if (!st.on[s[2]]) return;
      var t = TY[s[2]];
      h += '<li class="pi' + (s[6] ? ' pi--big' : '') + '" style="--c:' + t.c + '"><p class="pi__t">' + s[0] + '<small>– ' + s[1] + '</small></p><span class="pi__ln" aria-hidden="true"></span>' +
        '<div class="pi__c"><p class="pi__k">' + t.n + '</p><h4>' + esc(s[3]) + '</h4><p>' + esc(s[4]) + '</p>' +
        (s[5] ? '<div class="pi__par">' + s[5].map(function (x) { return '<span>' + esc(x) + '</span>'; }).join('') + '</div>' : '') + '</div></li>';
    });
    lEl.innerHTML = h || '<li class="pr__ft">No sessions of this type on this day.</li>';
  }
  draw();

  /* ---------- Currency toggle ---------- */
  var ft = $('#feeTable'), fn = $('#feeNote');
  var notes = {
    inr: 'Fees are exclusive of 18% GST. A GST invoice is issued in the name of the delegate or institution. Delegates from SAARC countries pay Indian rates.',
    usd: 'Foreign delegate fees are inclusive of all taxes and payable by card in US$. Delegates from SAARC countries may choose Indian rates.'
  };
  $$('.cur__b').forEach(function (b) {
    b.addEventListener('click', function () {
      if (b.classList.contains('is-on')) return;
      var cur = b.getAttribute('data-cur');
      $$('.cur__b').forEach(function (x) { var on = x === b; x.classList.toggle('is-on', on); x.setAttribute('aria-pressed', on ? 'true' : 'false'); });
      ft.classList.add('is-swap');
      setTimeout(function () {
        $$('td[data-inr]', ft).forEach(function (td) { td.textContent = td.getAttribute('data-' + cur); });
        fn.textContent = notes[cur];
        ft.classList.remove('is-swap');
      }, reduce ? 0 : 200);
    });
  });

  /* ---------- Excursion carousel ---------- */
  var rail = $('#excRail'), prev = $('#excPrev'), next = $('#excNext');
  function step() { var c = rail.querySelector('.ex'); return c ? c.getBoundingClientRect().width + 18 : 300; }
  function upd() {
    prev.disabled = rail.scrollLeft < 4;
    next.disabled = rail.scrollLeft + rail.clientWidth >= rail.scrollWidth - 4;
  }
  prev.addEventListener('click', function () { rail.scrollBy({ left: -step(), behavior: reduce ? 'auto' : 'smooth' }); });
  next.addEventListener('click', function () { rail.scrollBy({ left: step(), behavior: reduce ? 'auto' : 'smooth' }); });
  rail.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowRight') { e.preventDefault(); next.click(); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); prev.click(); }
  });
  rail.addEventListener('scroll', upd, { passive: true });
  window.addEventListener('resize', upd);
  upd();

  /* ---------- Sample UPI QR (decorative, not scannable) ---------- */
  var qr = $('#qr');
  if (qr) {
    var N = 29, seed = 2027, d = '';
    function rnd() { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; }
    function finder(x, y) {
      d += 'M' + x + ' ' + y + 'h7v7h-7z M' + (x + 1) + ' ' + (y + 1) + 'v5h5v-5z M' + (x + 2) + ' ' + (y + 2) + 'h3v3h-3z ';
    }
    finder(0, 0); finder(N - 7, 0); finder(0, N - 7);
    for (var y = 0; y < N; y++) {
      for (var x = 0; x < N; x++) {
        var inF = (x < 8 && y < 8) || (x >= N - 8 && y < 8) || (x < 8 && y >= N - 8);
        var mid = x >= 10 && x <= 18 && y >= 12 && y <= 16;
        if (inF || mid) continue;
        var on = (y === 6 || x === 6) ? (x + y) % 2 === 0 : rnd() > 0.52;
        if (on) d += 'M' + x + ' ' + y + 'h1v1h-1z';
      }
    }
    var p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    p.setAttribute('d', d); p.setAttribute('fill', '#16133f'); p.setAttribute('fill-rule', 'evenodd');
    qr.appendChild(p);
  }
})();
