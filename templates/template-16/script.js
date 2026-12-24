/* Template 16 – Vital · vanilla JS */
(function () {
  'use strict';
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function pad(n, l) { n = String(n); while (n.length < l) n = '0' + n; return n; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  /* ---------- header & nav ---------- */
  var hdr = $('.hdr'), burger = $('#burger'), nav = $('#nav');
  function onScroll() { hdr.classList.toggle('is-solid', window.scrollY > 60); }
  onScroll(); window.addEventListener('scroll', onScroll, { passive: true });
  function setNav(o) {
    document.body.classList.toggle('nav-open', o);
    burger.setAttribute('aria-expanded', o ? 'true' : 'false');
    burger.setAttribute('aria-label', o ? 'Close menu' : 'Open menu');
  }
  burger.addEventListener('click', function () { setNav(!document.body.classList.contains('nav-open')); });
  $$('a', nav).forEach(function (a) { a.addEventListener('click', function () { setNav(false); }); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setNav(false); });
  var links = $$('.nav a[href^="#"]:not(.btn)');
  if ('IntersectionObserver' in window) {
    var so = new IntersectionObserver(function (es) {
      es.forEach(function (en) { if (en.isIntersecting) links.forEach(function (l) { l.classList.toggle('is-cur', l.getAttribute('href') === '#' + en.target.id); }); });
    }, { rootMargin: '-45% 0px -50% 0px' });
    links.forEach(function (l) { var s = $(l.getAttribute('href')); if (s) so.observe(s); });
  }

  /* ---------- countdown ---------- */
  var target = new Date('2027-09-20T09:00:00+05:30').getTime(), cd = {};
  $$('#countdown [data-u]').forEach(function (b) { cd[b.getAttribute('data-u')] = b; });
  function tick() {
    var s = Math.max(0, Math.floor((target - Date.now()) / 1000));
    cd.d.textContent = pad(Math.floor(s / 86400), 3);
    cd.h.textContent = pad(Math.floor(s % 86400 / 3600), 2);
    cd.m.textContent = pad(Math.floor(s % 3600 / 60), 2);
    cd.s.textContent = pad(s % 60, 2);
  }
  tick(); setInterval(tick, 1000);

  /* ---------- scan ticks ---------- */
  var tg = $('.scan__ticks'), NS = 'http://www.w3.org/2000/svg';
  for (var i = 0; i < 72; i++) {
    var a = i * 5 * Math.PI / 180, lg = i % 6 === 0, r1 = 158, r2 = lg ? 168 : 163;
    var ln = document.createElementNS(NS, 'line');
    ln.setAttribute('x1', (200 + r1 * Math.cos(a)).toFixed(1)); ln.setAttribute('y1', (200 + r1 * Math.sin(a)).toFixed(1));
    ln.setAttribute('x2', (200 + r2 * Math.cos(a)).toFixed(1)); ln.setAttribute('y2', (200 + r2 * Math.sin(a)).toFixed(1));
    if (lg) ln.setAttribute('class', 'lg');
    tg.appendChild(ln);
  }

  /* ---------- count-up ---------- */
  function countUp(el) {
    var to = +el.getAttribute('data-count');
    if (reduce) { el.textContent = to.toLocaleString('en-IN'); return; }
    var st = null;
    (function step(ts) {
      if (!st) st = ts;
      var k = Math.min(1, (ts - st) / 1500);
      el.textContent = Math.round(to * (1 - Math.pow(1 - k, 3))).toLocaleString('en-IN');
      if (k < 1) requestAnimationFrame(step);
    })(performance.now());
  }

  /* ---------- theme tabs ---------- */
  var tabs = $$('.th-tab');
  function selTab(t, focus) {
    tabs.forEach(function (o) {
      var on = o === t;
      o.setAttribute('aria-selected', on ? 'true' : 'false');
      o.tabIndex = on ? 0 : -1;
      var p = document.getElementById(o.getAttribute('aria-controls'));
      p.hidden = !on; p.classList.toggle('is-on', on);
    });
    if (focus) t.focus();
  }
  tabs.forEach(function (t, i) {
    t.addEventListener('click', function () { selTab(t); });
    t.addEventListener('keydown', function (e) {
      var n = null;
      if (e.key === 'ArrowDown' || e.key === 'ArrowRight') n = (i + 1) % tabs.length;
      if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') n = (i - 1 + tabs.length) % tabs.length;
      if (e.key === 'Home') n = 0;
      if (e.key === 'End') n = tabs.length - 1;
      if (n !== null) { e.preventDefault(); selTab(tabs[n], true); }
    });
  });

  /* ---------- dates path ---------- */
  var path = $('#path'), items = $$('.path__i', path), now = Date.now(), done = 0, nextMarked = false;
  items.forEach(function (it) {
    var t = new Date(it.getAttribute('data-d')).getTime() + 86399000;
    if (t < now) { it.classList.add('is-done'); done++; }
    else if (!nextMarked) {
      it.classList.add('is-next'); nextMarked = true;
      var tag = document.createElement('span'); tag.className = 'path__next'; tag.textContent = 'Next deadline';
      it.appendChild(tag);
    }
  });
  function drawPath() {
    var pr = 0;
    if (done > 0) pr = Math.min(100, (done - 1) / (items.length - 1) * 100 + (100 / (items.length - 1)) * 0.5);
    if (!done) pr = 100 / (items.length - 1) * 0.5;
    path.style.setProperty('--prog', pr + '%');
  }

  /* ---------- speaker modal ---------- */
  var SPK = [
    ['Low-cost, low-field MRI systems are changing where scans can happen. This talk shares results from a two-year deployment across 14 district hospitals: image quality, workflow redesign, technician training and the AI reconstruction that made it viable.', 'Leena Haridas leads the Centre for Accessible Imaging and has built imaging programmes in three states. She trained in medical physics and radiology.'],
    ['Large pretrained models promise general-purpose radiology assistants. We review 60 prospective evaluations and ask which claims hold up, where performance degrades across sites, and how to design trials that regulators and clinicians can trust.', 'Jonathan Whitcombe directs a centre for trustworthy clinical AI and chairs several international reporting guidelines for imaging studies.'],
    ['Adaptive deep-brain stimulation that responds to neural biomarkers can reduce side-effects and battery drain. I will show what we learned from implanted, sensing-capable devices running for over 1,000 patient-days.', 'Sora Yamashita is a neural engineer and neurosurgeon-scientist whose group develops closed-loop neuromodulation algorithms.'],
    ['Most remote monitoring assumes stable broadband. We designed a store-and-forward platform for maternal health in low-connectivity regions – and measured its effect on referral times and outcomes across 40,000 pregnancies.', 'Adaeze Okoro is a biomedical engineer and public-health researcher focusing on scalable digital tools for primary care.'],
    ['Soft, stretchable sensor arrays can map electrical activity across the heart surface during surgery. This talk covers materials, fabrication, signal processing and the first-in-human study planning.', 'Mateo Rinaldi heads a bioelectronics laboratory and co-founded two medical-device start-ups.'],
    ['A practising cardiologist’s view of ECG and echo algorithms: which outputs change decisions, which create alarm fatigue, and how engineers can design studies that answer clinicians’ real questions.', 'Priyanka Nair is an interventional cardiologist and clinical lead for digital cardiology at a tertiary care centre.'],
    ['Lightweight soft exosuits can assist walking after stroke. We report results from home-based trials, adherence data and what it takes to move from lab prototype to a reimbursable rehabilitation device.', 'Henrik Bergström leads a rehabilitation engineering group working closely with physiotherapists and patient organisations.']
  ];
  var modal = $('#modal');
  $$('.spk[data-spk]').forEach(function (b) {
    b.addEventListener('click', function () {
      var i = +b.getAttribute('data-spk'), av = $('.spk__av', b);
      var mav = $('#modal-av');
      mav.textContent = av.textContent; mav.setAttribute('style', av.getAttribute('style'));
      $('#modal-role').textContent = $('.spk__role', b).textContent;
      $('#modal-n').textContent = $('.spk__n', b).textContent;
      $('#modal-a').textContent = $('.spk__a', b).textContent;
      $('#modal-t').textContent = $('.spk__t', b).textContent;
      $('#modal-abs').textContent = SPK[i][0];
      $('#modal-bio').textContent = SPK[i][1];
      modal._from = b;
      if (typeof modal.showModal === 'function') modal.showModal(); else modal.setAttribute('open', '');
    });
  });
  function closeModal() {
    if (typeof modal.close === 'function') modal.close(); else modal.removeAttribute('open');
  }
  $('#modal-x').addEventListener('click', closeModal);
  modal.addEventListener('click', function (e) { if (e.target === modal) closeModal(); });
  modal.addEventListener('close', function () { if (modal._from) modal._from.focus(); });

  /* ---------- programme ---------- */
  var TR = {
    plen: { n: 'Plenary & keynote', c: '#0b3a53' },
    img: { n: 'Imaging', c: '#2563a8' },
    dev: { n: 'Devices', c: '#0f8b8d' },
    neu: { n: 'Neuro', c: '#7356c2' },
    dig: { n: 'Digital health', c: '#d9654c' },
    clin: { n: 'Clinical', c: '#c2416b' },
    ws: { n: 'Workshop', c: '#b7791f' },
    gc: { n: 'Challenge', c: '#1d8a5b' }
  };
  var DAYS = [
    { k: 'mon', d: 'Mon', n: '20 Sep', l: 'Workshops & tutorials', s: [
      ['08:00', '', 'brk', 'Registration desk opens · Foyer'],
      ['09:00', '12:30', 'ws', 'Tutorial: Foundation models for medical imaging – hands-on', 'Lab A', 'Dr. Rahul Iyer, Dr. Ana Ferreira'],
      ['09:00', '12:30', 'ws', 'Workshop: Wearable sensing for cardiovascular health', 'Hall 2', 'Organised by Track 3 chairs'],
      ['09:00', '12:30', 'ws', 'Workshop: Brain–computer interfaces – from lab to home', 'Hall 3', 'Dr. Bianca Oliveira'],
      ['09:00', '17:00', 'ws', 'Doctoral consortium · mentoring with senior researchers', 'Room 104', '28 PhD candidates'],
      ['12:30', '', 'brk', 'Lunch · Lakeview Terrace'],
      ['14:00', '17:30', 'ws', 'Tutorial: Regulatory pathways for AI medical devices', 'Hall 2', 'Dr. Yuen Chao, regulatory affairs panel'],
      ['14:00', '17:30', 'ws', 'Tutorial: Reproducible pipelines for medical image analysis', 'Lab A', 'Open-source community maintainers'],
      ['14:00', '17:30', 'ws', 'Workshop: Frugal devices for global surgery', 'Hall 3', 'Dr. Geetha Pillai'],
      ['18:30', '20:30', 'plen', 'Welcome reception on the backwaters', 'Jetty Lawn', 'All delegates', 1]
    ]},
    { k: 'tue', d: 'Tue', n: '21 Sep', l: 'Opening & imaging', s: [
      ['08:30', '10:00', 'plen', 'Opening ceremony & plenary: Imaging for every district hospital', 'Grand Hall', 'Prof. Leena Haridas', 1],
      ['10:00', '', 'brk', 'Coffee & exhibition'],
      ['10:30', '12:30', 'img', 'Oral session: Reconstruction & low-dose imaging', 'Hall 1', 'Chairs: Dr. Rahul Iyer, Prof. Mina Cho'],
      ['10:30', '12:30', 'dev', 'Oral session: Flexible bioelectronics', 'Hall 2', 'Chairs: Dr. Yuen Chao'],
      ['10:30', '12:30', 'neu', 'Oral session: EEG decoding & BCIs', 'Hall 3', 'Chairs: Dr. Bianca Oliveira'],
      ['10:30', '12:30', 'dig', 'Oral session: Clinical decision support', 'Room 104', 'Chairs: Dr. Emma Kowalski'],
      ['12:30', '', 'brk', 'Lunch · Poster session A (Tracks 1–4)'],
      ['14:00', '15:00', 'plen', 'Plenary: Foundation models in radiology – what the evidence says', 'Grand Hall', 'Prof. Jonathan Whitcombe', 1],
      ['15:30', '17:30', 'img', 'Oral session: Segmentation & registration', 'Hall 1', 'Chairs: Prof. David Lefèvre'],
      ['15:30', '17:30', 'dev', 'Oral session: Point-of-care diagnostics', 'Hall 2', 'Chairs: Dr. Kavya Thomas'],
      ['15:30', '17:30', 'ws', 'Student paper competition · finalists’ pitches', 'Hall 3', '12 finalists · judging panel'],
      ['15:30', '17:30', 'dig', 'Mini-symposium: Privacy-preserving clinical AI', 'Room 104', 'Invited speakers']
    ]},
    { k: 'wed', d: 'Wed', n: '22 Sep', l: 'Clinical day', s: [
      ['08:30', '09:30', 'plen', 'Keynote: What a cardiologist needs from an algorithm', 'Grand Hall', 'Dr. Priyanka Nair', 1],
      ['09:45', '10:45', 'clin', 'Clinician–engineer session: Sepsis – can wearables see it coming?', 'Hall 1', 'Dr. Rajeev Varma & Dr. Kavya Thomas'],
      ['09:45', '10:45', 'clin', 'Clinician–engineer session: Reading 300 chest X-rays a day', 'Hall 2', 'Dr. Meera Subramanian & Prof. David Lefèvre'],
      ['11:15', '12:15', 'clin', 'Clinician–engineer session: Walking again after spinal cord injury', 'Hall 1', 'Dr. Fatima Al-Hassan & Dr. Nikhil Rao'],
      ['11:15', '12:15', 'clin', 'Clinician–engineer session: Diabetes care in a village of 900', 'Hall 2', 'Dr. Geetha Pillai & Dr. Emma Kowalski'],
      ['12:15', '', 'brk', 'Lunch · Poster session B (Tracks 5–8) · CME sign-in'],
      ['14:00', '15:00', 'plen', 'Keynote: Remote monitoring that works where networks don’t', 'Grand Hall', 'Dr. Adaeze Okoro', 1],
      ['15:30', '17:30', 'neu', 'Oral session: Neuromodulation & closed-loop systems', 'Hall 3', 'Chairs: Dr. Nikhil Rao'],
      ['15:30', '17:30', 'dig', 'Oral session: Telemedicine & rural health', 'Room 104', 'Chairs: Dr. Geetha Pillai'],
      ['15:30', '17:30', 'clin', 'Clinical abstracts · rapid-fire presentations', 'Hall 1', '24 abstracts'],
      ['19:30', '22:30', 'plen', 'Gala dinner & cultural evening', 'Kerala Heritage Hall', 'Ticketed', 1]
    ]},
    { k: 'thu', d: 'Thu', n: '23 Sep', l: 'Challenges & awards', s: [
      ['08:30', '09:30', 'plen', 'Plenary: Closed-loop neuromodulation for movement disorders', 'Grand Hall', 'Dr. Sora Yamashita', 1],
      ['10:00', '12:30', 'gc', 'Grand challenge symposium I: MRI, CT & ultrasound', 'Hall 1', 'Top-5 teams per challenge'],
      ['10:00', '12:30', 'gc', 'Grand challenge symposium II: pathology, EEG & endoscopy', 'Hall 2', 'Top-5 teams per challenge'],
      ['10:00', '12:30', 'neu', 'Oral session: Rehabilitation robotics & exoskeletons', 'Hall 3', 'Chairs: Prof. Henrik Bergström'],
      ['10:00', '12:30', 'dev', 'Oral session: Image-guided & therapeutic devices', 'Room 104', 'Chairs: Prof. Mateo Rinaldi'],
      ['12:30', '', 'brk', 'Lunch · Industry demos in the exhibition'],
      ['14:00', '15:00', 'plen', 'Keynote: Stretchable electronics for the beating heart', 'Grand Hall', 'Prof. Mateo Rinaldi', 1],
      ['15:30', '17:00', 'img', 'Oral session: Computational pathology', 'Hall 1', 'Chairs: Dr. Sana Farooq'],
      ['15:30', '17:00', 'dig', 'Oral session: Multimodal EHR learning', 'Room 104', 'Chairs: Dr. Emma Kowalski'],
      ['17:15', '18:30', 'plen', 'Awards plenary · best paper, student & challenge prizes', 'Grand Hall', '', 1]
    ]},
    { k: 'fri', d: 'Fri', n: '24 Sep', l: 'Symposia & closing', s: [
      ['09:00', '10:00', 'plen', 'Keynote: Soft exosuits after stroke – five years of home trials', 'Grand Hall', 'Prof. Henrik Bergström', 1],
      ['10:30', '12:30', 'img', 'Mini-symposium: Photon-counting CT in practice', 'Hall 1', 'Invited speakers'],
      ['10:30', '12:30', 'neu', 'Mini-symposium: Ethics of neurotechnology', 'Hall 3', 'Panel discussion'],
      ['10:30', '12:30', 'dig', 'Late-breaking results · poster pitches', 'Room 104', '30 posters'],
      ['10:30', '12:30', 'ws', 'Women in biomedical engineering · career panel', 'Hall 2', 'Open to all'],
      ['12:30', '13:15', 'plen', 'Closing ceremony & handover to BIOMEDICON 2028', 'Grand Hall', '', 1],
      ['14:00', '17:30', 'clin', 'Hospital visits: imaging &amp; cardiac cath labs (pre-booked)', 'Coach bay', 'Limited seats']
    ]}
  ];
  var KEY = 'biomedicon27-agenda', saved = {};
  try { saved = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { saved = {}; }
  var st = { day: 1, tr: 'all', q: '', mine: false };
  var daysEl = $('#days'), chipsEl = $('#chips'), list = $('#prog-list'), q = $('#q'), mine = $('#mine'), mineN = $('#mine-n');
  var BM = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3h12v18l-6-4-6 4Z"/></svg>';

  DAYS.forEach(function (d, i) {
    var b = document.createElement('button');
    b.className = 'pday'; b.id = 'pd-' + d.k; b.setAttribute('role', 'tab'); b.setAttribute('aria-controls', 'prog-list');
    b.innerHTML = '<small>' + d.d + '</small><strong>' + d.n + '</strong><em>' + d.l + '</em>';
    b.addEventListener('click', function () { st.day = i; render(); });
    b.addEventListener('keydown', function (e) {
      var n = null;
      if (e.key === 'ArrowRight') n = (i + 1) % DAYS.length;
      if (e.key === 'ArrowLeft') n = (i - 1 + DAYS.length) % DAYS.length;
      if (n !== null) { e.preventDefault(); st.day = n; render(); daysEl.children[n].focus(); }
    });
    daysEl.appendChild(b);
  });
  [['all', 'All tracks', '']].concat(Object.keys(TR).map(function (k) { return [k, TR[k].n, TR[k].c]; })).forEach(function (c) {
    var b = document.createElement('button');
    b.className = 'chip' + (c[0] === 'all' ? ' chip--all' : '');
    b.setAttribute('aria-pressed', c[0] === 'all' ? 'true' : 'false');
    if (c[2]) b.style.setProperty('--c', c[2]);
    b.innerHTML = (c[0] === 'all' ? '' : '<i></i>') + c[1];
    b.addEventListener('click', function () {
      st.tr = c[0];
      $$('.chip', chipsEl).forEach(function (o) { o.setAttribute('aria-pressed', o === b ? 'true' : 'false'); });
      render();
    });
    chipsEl.appendChild(b);
  });
  var qt;
  q.addEventListener('input', function () { clearTimeout(qt); qt = setTimeout(function () { st.q = q.value.trim().toLowerCase(); render(); }, 120); });
  mine.addEventListener('click', function () { st.mine = !st.mine; mine.setAttribute('aria-pressed', st.mine ? 'true' : 'false'); render(); });

  function hl(text) {
    var t = esc(text.replace(/&amp;/g, '&'));
    if (!st.q) return t;
    var i = t.toLowerCase().indexOf(esc(st.q));
    if (i < 0) return t;
    return t.slice(0, i) + '<mark>' + t.slice(i, i + esc(st.q).length) + '</mark>' + t.slice(i + esc(st.q).length);
  }
  function render() {
    var d = DAYS[st.day];
    $$('.pday', daysEl).forEach(function (b, i) { b.setAttribute('aria-selected', i === st.day ? 'true' : 'false'); b.tabIndex = i === st.day ? 0 : -1; });
    list.setAttribute('aria-labelledby', 'pd-' + d.k);
    var groups = {}, order = [], shown = 0, filtering = st.tr !== 'all' || st.q || st.mine;
    d.s.forEach(function (s, i) { if (!groups[s[0]]) { groups[s[0]] = []; order.push(s[0]); } groups[s[0]].push([s, i]); });
    var html = '';
    order.forEach(function (t) {
      var inner = '', endT = '';
      groups[t].forEach(function (p) {
        var s = p[0], id = d.k + '-' + p[1];
        if (s[2] === 'brk') { if (!filtering) inner += '<div class="ss ss--brk">' + esc(s[3]) + '</div>'; return; }
        if (st.tr !== 'all' && s[2] !== st.tr) return;
        if (st.mine && !saved[id]) return;
        if (st.q && (s[3] + ' ' + (s[5] || '') + ' ' + s[4]).toLowerCase().replace(/&amp;/g, '&').indexOf(st.q) < 0) return;
        shown++; if (!endT) endT = s[1];
        var tr = TR[s[2]], on = !!saved[id];
        inner += '<article class="ss' + (s[6] ? ' ss--wide' : '') + '" style="--c:' + tr.c + '">' +
          '<p class="ss__k"><span class="ss__tr">' + tr.n + '</span><span>' + esc(s[4]) + '</span></p>' +
          '<h4>' + hl(s[3]) + '</h4>' + (s[5] ? '<p>' + hl(s[5]) + '</p>' : '') +
          '<button class="save" data-id="' + id + '" aria-pressed="' + on + '" aria-label="' + (on ? 'Remove from' : 'Save to') + ' my agenda">' + BM + '</button></article>';
      });
      if (inner) html += '<div class="row"><div class="row__t">' + t + (endT ? '<small>until ' + endT + '</small>' : '') + '</div><div class="row__s">' + inner + '</div></div>';
    });
    if (!shown) html = '<div class="empty"><b>' + (st.mine ? 'Your agenda is empty for this day' : 'No matching sessions') + '</b>' + (st.mine ? 'Tap the bookmark on any session to save it here.' : 'Try another track, day or search term.') + '</div>';
    list.innerHTML = html;
    mineN.textContent = Object.keys(saved).length;
  }
  list.addEventListener('click', function (e) {
    var b = e.target.closest('.save'); if (!b) return;
    var id = b.getAttribute('data-id');
    if (saved[id]) delete saved[id]; else saved[id] = 1;
    try { localStorage.setItem(KEY, JSON.stringify(saved)); } catch (err) { /* ignore */ }
    var on = !!saved[id];
    b.setAttribute('aria-pressed', on); b.setAttribute('aria-label', (on ? 'Remove from' : 'Save to') + ' my agenda');
    b.classList.remove('bump'); void b.offsetWidth; b.classList.add('bump');
    mineN.textContent = Object.keys(saved).length;
    if (st.mine && !on) render();
  });
  render();

  /* ---------- currency toggle ---------- */
  $$('.cur__b').forEach(function (b) {
    b.addEventListener('click', function () {
      var c = b.getAttribute('data-cur'), sym = c === 'inr' ? '₹' : '$';
      $$('.cur__b').forEach(function (o) { var on = o === b; o.classList.toggle('is-on', on); o.setAttribute('aria-pressed', on); });
      $$('#fees td').forEach(function (td) {
        td.classList.add('fade');
        setTimeout(function () { td.textContent = sym + td.getAttribute('data-' + c); td.classList.remove('fade'); }, reduce ? 0 : 160);
      });
    });
  });

  /* ---------- map ---------- */
  $$('.map__route').forEach(function (p) { p.style.setProperty('--len', Math.ceil(p.getTotalLength()) + 1); });

  /* ---------- reveal ---------- */
  var sel = '.sh, .about__media, .about__txt, .themes, .path, .types, .guide, .spk, .gc, .bridge__intro, .pair, .student, .prog, .cme, .access, .notes, .com__g, .fees__wrap, .fees__side, .map, .travel, .tier, .become, .contact > *';
  var els = $$(sel);
  if (!reduce && 'IntersectionObserver' in window) {
    els.forEach(function (el) { el.classList.add('rv'); });
    var ro = new IntersectionObserver(function (es) {
      es.forEach(function (en) {
        if (!en.isIntersecting) return;
        var el = en.target, idx = Array.prototype.indexOf.call(el.parentNode.children, el);
        el.style.transitionDelay = Math.min(idx, 6) * 70 + 'ms';
        el.classList.add('is-in'); ro.unobserve(el);
        setTimeout(function () { el.classList.remove('rv', 'is-in'); el.style.transitionDelay = ''; }, 1400);
      });
    }, { rootMargin: '0px 0px -8% 0px' });
    els.forEach(function (el) { ro.observe(el); });
  }
  function once(el, fn) {
    if (!('IntersectionObserver' in window)) { fn(); return; }
    var o = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { fn(); o.disconnect(); } }, { threshold: 0.25 });
    o.observe(el);
  }
  once($('.trust'), function () { $$('[data-count]').forEach(countUp); });
  once(path, drawPath);
  once($('.map'), function () { $('.map').classList.add('is-drawn'); });
})();
