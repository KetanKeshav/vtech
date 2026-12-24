/* Template 14 – Relay */
(function () {
  'use strict';
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var capture = /[?&]capture\b/.test(location.search);
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  /* ---------- Mumbai clock ---------- */
  var clock = $('#clock');
  function tickClock() {
    var d = new Date(Date.now() + (330 + new Date().getTimezoneOffset()) * 60000);
    var h = d.getHours(), m = d.getMinutes();
    clock.textContent = (h < 10 ? '0' : '') + h + ':' + (m < 10 ? '0' : '') + m;
  }
  tickClock(); setInterval(tickClock, 15000);

  /* ---------- header, progress, nav ---------- */
  var hdr = $('.hdr'), bar = $('#progress'), nav = $('#nav'), burger = $('#burger');
  function onScroll() {
    var y = window.scrollY;
    hdr.classList.toggle('solid', y > 60 || nav.classList.contains('open'));
    var max = document.documentElement.scrollHeight - window.innerHeight;
    bar.style.transform = 'scaleX(' + (max > 0 ? Math.min(1, y / max) : 0) + ')';
  }
  function setNav(open) {
    nav.classList.toggle('open', open);
    hdr.classList.toggle('menu-open', open);
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    document.body.style.overflow = open ? 'hidden' : '';
    onScroll();
  }
  burger.addEventListener('click', function () { setNav(!nav.classList.contains('open')); });
  nav.addEventListener('click', function (e) { if (e.target.closest('a')) setNav(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && nav.classList.contains('open')) { setNav(false); burger.focus(); } });
  window.addEventListener('resize', function () { if (window.innerWidth > 1100 && nav.classList.contains('open')) setNav(false); });
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  var navLinks = $$('.nav ul a');
  if ('IntersectionObserver' in window) {
    var spy = new IntersectionObserver(function (ents) {
      ents.forEach(function (en) {
        if (en.isIntersecting) navLinks.forEach(function (a) { a.classList.toggle('is-active', a.getAttribute('href') === '#' + en.target.id); });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    navLinks.forEach(function (a) { var s = $(a.getAttribute('href')); if (s) spy.observe(s); });
  }

  /* ---------- countdown ---------- */
  var cd = $('#countdown');
  if (cd) {
    var target = new Date(cd.getAttribute('data-target')).getTime();
    var cu = {}; ['d', 'h', 'm'].forEach(function (k) { cu[k] = $('[data-u="' + k + '"]', cd); });
    var p2 = function (n) { return n < 10 ? '0' + n : String(n); };
    var tick = function () {
      var s = Math.max(0, Math.floor((target - Date.now()) / 1000));
      cu.d.textContent = Math.floor(s / 86400);
      cu.h.textContent = p2(Math.floor(s % 86400 / 3600));
      cu.m.textContent = p2(Math.floor(s % 3600 / 60));
    };
    tick(); setInterval(tick, 10000);
  }

  /* ---------- procedural skyline ---------- */
  var NS = 'http://www.w3.org/2000/svg';
  var seed = 20270607;
  function rnd() { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; }
  function rect(g, x, y, w, h, extra) {
    var r = document.createElementNS(NS, 'rect');
    r.setAttribute('x', x.toFixed(1)); r.setAttribute('y', y.toFixed(1));
    r.setAttribute('width', w.toFixed(1)); r.setAttribute('height', h.toFixed(1));
    if (extra) for (var k in extra) r.setAttribute(k, extra[k]);
    g.appendChild(r); return r;
  }
  var far = $('#far'), mid = $('#mid'), win = $('#win'), refl = $('#refl'), stars = $('#stars');
  if (far && mid) {
    var x = 0;
    while (x < 1600) { var w = 26 + rnd() * 50, h = 60 + rnd() * 150; rect(far, x, 600 - h, w, h); x += w + rnd() * 6; }
    x = 380; var midB = [];
    while (x < 1600) {
      var w2 = 34 + rnd() * 56, h2 = 90 + rnd() * 200;
      if (x > 1150 && x < 1260) h2 = Math.min(h2, 150);
      rect(mid, x, 600 - h2, w2, h2); midB.push([x, 600 - h2, w2, h2]); x += w2 + 4 + rnd() * 14;
    }
    var nearB = [[712, 380, 70, 220], [790, 440, 54, 160], [850, 330, 80, 270], [940, 470, 80, 130], [1030, 500, 60, 100], [1100, 440, 76, 160], [1240, 410, 60, 190], [1310, 370, 90, 230], [1410, 450, 70, 150], [1490, 400, 110, 200], [560, 470, 72, 130]];
    function windows(b, dens) {
      for (var yy = b[1] + 10; yy < b[1] + b[3] - 12; yy += 11) {
        for (var xx = b[0] + 7; xx < b[0] + b[2] - 7; xx += 9) {
          if (rnd() > dens) continue;
          var r = rect(win, xx, yy, 4, 5, { opacity: (0.45 + rnd() * 0.55).toFixed(2) });
          if (rnd() < 0.08) { r.setAttribute('class', 'tw'); r.style.setProperty('--t', (4 + rnd() * 8).toFixed(1) + 's'); r.style.setProperty('--dl', (-rnd() * 8).toFixed(1) + 's'); }
          if (yy > b[1] + b[3] - 80 && rnd() < 0.5 && refl) rect(refl, xx, 600 + (600 - yy) * 0.5, 4, 2);
        }
      }
    }
    midB.forEach(function (b) { windows(b, 0.18); });
    nearB.forEach(function (b) { windows(b, 0.32); });
    for (var i = 0; i < 70; i++) {
      var c = document.createElementNS(NS, 'circle');
      c.setAttribute('cx', (rnd() * 1600).toFixed(0)); c.setAttribute('cy', (rnd() * 300).toFixed(0));
      c.setAttribute('r', (0.6 + rnd() * 1.2).toFixed(1)); c.setAttribute('opacity', (0.3 + rnd() * 0.6).toFixed(2));
      c.style.setProperty('--dl', (-rnd() * 5).toFixed(1) + 's');
      stars.appendChild(c);
    }
  }
  if (reduce) { var sky = $('#sky'); if (sky && sky.pauseAnimations) sky.pauseAnimations(); }

  /* ---------- symposia / workshops / tutorials ---------- */
  var SYM = [
    ['CT', 'Communication Theory', ['Prof. Elif Kaya', 'Dr. Rahul Menon', 'Prof. Jonas Weber'], 'Information theory, coding, detection and estimation, semantic and goal-oriented communication, fundamental limits of 6G.'],
    ['WC', 'Wireless Communications', ['Prof. Ana Ribeiro', 'Dr. Sanjay Pillai', 'Prof. Min-Jun Lee'], 'Massive and cell-free MIMO, mmWave and THz, reconfigurable intelligent surfaces, integrated sensing and communication.'],
    ['SP', 'Signal Processing for Communications', ['Dr. Leila Haddad', 'Prof. Tobias Lund', 'Dr. Kavitha Rao'], 'Channel estimation, waveform design, beamforming, compressive sensing and learning-based receivers.'],
    ['NGN', 'Next-Generation Networking & Internet', ['Prof. David Mwangi', 'Dr. Ishita Banerjee', 'Prof. Paolo Conti'], 'Network slicing, SDN/NFV, intent-based networking, deterministic networking and future Internet architectures.'],
    ['MWN', 'Mobile & Wireless Networks', ['Dr. Grace Liu', 'Prof. Omar Farouk', 'Dr. Nikhil Agarwal'], 'Radio resource management, mobility, Open RAN, V2X and edge computing for mobile networks.'],
    ['ML', 'Machine Learning for Communications & Networking', ['Prof. Hannah Schulz', 'Dr. Aditya Verma', 'Prof. Kenta Ishikawa'], 'AI-native air interfaces, federated and split learning, LLMs for network operations and digital twins.'],
    ['CISS', 'Communication & Information Systems Security', ['Prof. Natalia Petrova', 'Dr. Arjun Bhat', 'Prof. Lucas Moreau'], 'Physical-layer security, post-quantum cryptography, privacy, intrusion detection and trust in 6G.'],
    ['SAT', 'Satellite & Space Communications', ['Dr. Emily Carter', 'Prof. Raghav Iyengar', 'Dr. Marco Bianchi'], 'LEO mega-constellations, NTN integration, HAPS, inter-satellite links and space-ground networking.'],
    ['ONS', 'Optical Networks & Systems', ['Prof. Sofia Andersson', 'Dr. Vivek Saxena', 'Prof. Hiroshi Tanaka'], 'Optical transport, free-space optics, optical access, photonic switching and fibre sensing.'],
    ['IoT', 'Internet of Things & Sensor Networks', ['Dr. Fatou Diallo', 'Prof. Rajesh Nair', 'Dr. Erik Johansson'], 'Massive IoT, energy harvesting, backscatter, low-power wide-area networks and industrial IoT.'],
    ['GCSN', 'Green Communication Systems & Networks', ['Prof. Laura Romero', 'Dr. Ankit Sharma', 'Prof. Chen Wei'], 'Energy-efficient networks, carbon-aware operation, sustainable data centres and green AI.'],
    ['CQRM', 'Communications QoS, Reliability & Modelling', ['Dr. Pierre Laurent', 'Prof. Meenakshi Das', 'Dr. Ben Adeyemi'], 'URLLC, network calculus, performance modelling, resilience and disaster-ready networks.'],
    ['QC', 'Quantum Communications & Networking', ['Prof. Ingrid Solberg', 'Dr. Arnav Kapoor', 'Prof. Yuto Nakamura'], 'Quantum key distribution, entanglement distribution, quantum repeaters and the quantum Internet.']
  ];
  var WS = [
    ['WS-01', 'Integrated Sensing and Communication for 6G', 'Mon 7 June'], ['WS-02', 'Non-Terrestrial Networks: Architecture to Deployment', 'Mon 7 June'],
    ['WS-03', 'Semantic and Goal-Oriented Communications', 'Mon 7 June'], ['WS-04', 'Open RAN Intelligence and Testbeds', 'Mon 7 June'],
    ['WS-05', 'Large Language Models for Networking', 'Mon 7 June'], ['WS-06', 'Communications for Climate Resilience', 'Mon 7 June'],
    ['WS-07', 'Reconfigurable Intelligent Surfaces in Practice', 'Fri 11 June'], ['WS-08', 'Digital Twins of Networks', 'Fri 11 June'],
    ['WS-09', 'Quantum Networking Testbeds', 'Fri 11 June'], ['WS-10', 'Connected and Autonomous Vehicles', 'Fri 11 June'],
    ['WS-11', 'Rural Connectivity and the Next Billion', 'Fri 11 June'], ['WS-12', 'Wireless for Healthcare and Wearables', 'Fri 11 June']
  ];
  var TU = [
    ['TU-01', 'Cell-Free Massive MIMO: Theory to Prototypes', 'Mon AM'], ['TU-02', 'Machine Learning for the Physical Layer – Hands-On', 'Mon AM'],
    ['TU-03', 'LEO Satellite Networks for Terrestrial Engineers', 'Mon PM'], ['TU-04', 'Post-Quantum Security for Network Engineers', 'Mon PM'],
    ['TU-05', 'THz Communications: Devices, Channels and Systems', 'Fri AM'], ['TU-06', 'Open RAN xApps and rApps in Practice', 'Fri AM'],
    ['TU-07', 'Network Digital Twins with Graph Neural Networks', 'Fri PM'], ['TU-08', 'Energy-Efficient 6G: Metrics and Methods', 'Fri PM']
  ];
  $('#symGrid').innerHTML = SYM.map(function (s, i) {
    return '<article class="sym" style="animation-delay:' + (i * 30) + 'ms"><div class="sym__top"><span class="sym__code">' + esc(s[0]) + '</span><h3>' + esc(s[1]) + ' Symposium</h3></div>' +
      '<div class="sym__chairs">' + s[2].map(function (n) { return '<span><b>' + esc(n) + '</b></span>'; }).join('') + '</div>' +
      '<details><summary>Scope &amp; topics</summary><p>' + esc(s[3]) + '</p></details></article>';
  }).join('') + '<article class="sym sym--cta"><h3>Selected Areas in Communications</h3><p>Interdisciplinary work that spans symposia – from communications for health to networks for space science – is welcome in the SAC track.</p><a href="#">Read the SAC call →</a></article>';
  function wl(list, note) {
    return list.map(function (w, i) {
      return '<li style="animation-delay:' + (i * 25) + 'ms"><span class="wlist__code">' + w[0] + '</span><div><b>' + esc(w[1]) + '</b><small>' + note + '</small></div><span class="wlist__day">' + w[2] + '</span></li>';
    }).join('');
  }
  $('#wsList').innerHTML = wl(WS, 'Full-day workshop · papers due 5 Feb 2027') + '<li class="wlist__more"><span class="wlist__code">+10</span><div><b>10 more workshops</b><small>See the full list and calls for papers</small></div><span class="wlist__day">View all →</span></li>';
  $('#tuList').innerHTML = wl(TU, 'Half-day tutorial · 3.5 hours') + '<li><span class="wlist__code">+8</span><div><b>8 more tutorials</b><small>Included with full registration</small></div><span class="wlist__day">View all →</span></li>';

  var tabs = $$('#cfpTabs [role="tab"]');
  function selTab(t) {
    tabs.forEach(function (o) {
      var on = o === t; o.setAttribute('aria-selected', on); o.tabIndex = on ? 0 : -1;
      $('#' + o.getAttribute('aria-controls')).hidden = !on;
    });
  }
  tabs.forEach(function (t, i) {
    t.addEventListener('click', function () { selTab(t); });
    t.addEventListener('keydown', function (e) {
      var n = e.key === 'ArrowRight' ? tabs[(i + 1) % tabs.length] : e.key === 'ArrowLeft' ? tabs[(i - 1 + tabs.length) % tabs.length] : null;
      if (n) { e.preventDefault(); selTab(n); n.focus(); }
    });
  });
  $$('.quick a[data-tab]').forEach(function (a) {
    a.addEventListener('click', function () { selTab($('#t-' + a.getAttribute('data-tab'))); });
  });

  /* ---------- programme grid ---------- */
  var ROOMS = [['Grand Ballroom', '1,800 seats'], ['Hall A', '420'], ['Hall B', '420'], ['Hall C', '300'], ['Room 201', '160'], ['Room 202', '160']];
  var K = { key: 'Keynote', sym: 'Symposium', ws: 'Workshop', tu: 'Tutorial', ind: 'Industry Forum', soc: 'Social', brk: '' };
  function S(t, e, k, title, sub) { return { t: t, e: e, span: { k: k, title: title, sub: sub } }; }
  function T(t, e, cells) { return { t: t, e: e, cells: cells }; }
  function sym(code, n, title) { return ['sym', code + '-' + n + ': ' + title, SYM.filter(function (s) { return s[0] === code; })[0][1]]; }
  var DAYS = [
    [
      S('08:00', '09:00', 'brk', 'Registration opens · Level 1 foyer'),
      T('09:00', '12:30', [['tu', 'TU-01: Cell-Free Massive MIMO', 'Half-day tutorial'], ['ws', 'WS-01: Integrated Sensing & Communication', 'Full-day workshop'], ['ws', 'WS-02: Non-Terrestrial Networks', 'Full-day workshop'], ['ws', 'WS-03: Semantic Communications', 'Full-day workshop'], ['ws', 'WS-04: Open RAN Intelligence', 'Full-day workshop'], ['tu', 'TU-02: ML for the PHY – Hands-On', 'Half-day tutorial']]),
      S('12:30', '13:30', 'brk', 'Lunch · Sea Terrace'),
      T('13:30', '17:00', [['tu', 'TU-03: LEO Networks for Terrestrial Engineers', 'Half-day tutorial'], ['ws', 'WS-01 (cont.)', 'Posters & panel'], ['ws', 'WS-02 (cont.)', 'Invited talks'], ['ws', 'WS-05: LLMs for Networking', 'Half-day workshop'], ['ws', 'WS-06: Communications for Climate Resilience', 'Half-day workshop'], ['tu', 'TU-04: Post-Quantum Security', 'Half-day tutorial']]),
      S('18:30', '21:00', 'soc', 'Welcome Reception', 'Bayfront Sea Lawn · all registered delegates')
    ],
    [
      S('08:30', '09:00', 'key', 'Opening Ceremony', 'General Chairs · [Society] President'),
      S('09:00', '10:00', 'key', 'Keynote: 6G in the Wild – Three Years of Field Trials', 'Dr. Meera Sundaram, Halden Mobile'),
      S('10:00', '10:30', 'brk', 'Coffee break · Exhibition Hall 2 opens'),
      T('10:30', '12:00', [['ind', 'Executive Panel: Monetising 6G', 'Industry Forum'], sym('WC', '01', 'Cell-Free MIMO I'), sym('CT', '01', 'Coding & Decoding'), sym('MWN', '01', 'Open RAN Control'), sym('ML', '01', 'Learning-Based Receivers'), sym('SAT', '01', 'LEO Constellations')]),
      S('12:00', '13:30', 'brk', 'Lunch · Doctoral Consortium posters'),
      S('13:30', '14:30', 'key', 'Keynote: Information Theory Meets Large Models', 'Prof. Julian Okafor'),
      T('15:30', '17:00', [['ind', 'Open RAN at Scale: Two National Rollouts', 'Industry Forum'], sym('WC', '02', 'RIS & Smart Surfaces'), sym('SP', '01', 'Channel Estimation'), sym('NGN', '01', 'Network Slicing'), sym('CISS', '01', 'Physical-Layer Security'), sym('IoT', '01', 'Massive Access')]),
      S('17:30', '18:30', 'key', 'Keynote: Spectrum for Everyone', 'Amina Bello, Global Spectrum Forum')
    ],
    [
      S('09:00', '10:00', 'key', 'Keynote: One Network, Three Altitudes', 'Dr. Yuki Takahashi, Orbitline'),
      S('10:00', '10:30', 'brk', 'Coffee break · Exhibition'),
      T('10:30', '12:00', [['ind', 'NTN: From Hype to Handset', 'Industry Forum'], sym('WC', '03', 'mmWave & THz'), sym('ML', '02', 'Federated Learning'), sym('ONS', '01', 'Optical Access'), sym('QC', '01', 'QKD Systems'), sym('GCSN', '01', 'Energy-Aware RAN')]),
      S('12:00', '13:30', 'brk', 'Lunch · Student Mentoring Lunch (Room 301)'),
      S('13:30', '14:30', 'key', 'Keynote: Networks for Monsoon Cities', 'Prof. Priya Iyer'),
      T('15:30', '17:00', [['ind', 'Startup Pitch Arena', 'Exhibition Stage'], sym('CT', '02', 'Semantic Communication'), sym('MWN', '02', 'Mobility & Handover'), sym('CQRM', '01', 'URLLC & Reliability'), sym('CISS', '02', 'Post-Quantum Networks'), sym('SAT', '02', 'NTN Integration')]),
      S('19:30', '22:30', 'soc', 'Conference Banquet & Awards', 'Gateway Ballroom, The Bayfront Grand')
    ],
    [
      S('09:00', '10:00', 'key', 'Keynote: The Self-Driving Network', 'Dr. Carlos Mendonça, Atlântica'),
      S('10:00', '10:30', 'brk', 'Coffee break · Exhibition'),
      T('10:30', '12:00', [['ind', 'AI-Native Networks: Operators & Vendors', 'Industry Forum'], sym('WC', '04', 'ISAC Waveforms'), sym('NGN', '02', 'Intent-Based Networking'), sym('SP', '02', 'Beamforming'), sym('IoT', '02', 'Backscatter & Batteryless'), sym('QC', '02', 'Quantum Repeaters')]),
      S('12:00', '13:30', 'soc', 'Women in Communications Luncheon & Panel', 'Sea Lounge · open to all'),
      S('13:30', '14:30', 'key', 'Keynote: Reconfigurable Surfaces at City Scale', 'Prof. Sun-Hee Park'),
      T('15:30', '17:00', [['ind', 'Demo Showcase & Best Demo Award', 'Industry Forum'], sym('ML', '03', 'LLMs for Operations'), sym('ONS', '02', 'Free-Space Optics'), sym('GCSN', '02', 'Carbon-Aware Networks'), sym('CQRM', '02', 'Disaster-Ready Networks'), sym('MWN', '03', 'V2X')]),
      S('17:00', '18:00', 'key', 'Keynote: Quantum-Safe and Quantum-Native', 'Dr. Thomas Krüger · followed by Best Paper Awards')
    ],
    [
      T('09:00', '12:30', [['tu', 'TU-05: THz Communications', 'Half-day tutorial'], ['ws', 'WS-07: RIS in Practice', 'Full-day workshop'], ['ws', 'WS-08: Digital Twins of Networks', 'Full-day workshop'], ['ws', 'WS-09: Quantum Networking Testbeds', 'Full-day workshop'], ['ws', 'WS-10: Connected Vehicles', 'Full-day workshop'], ['tu', 'TU-06: Open RAN xApps & rApps', 'Half-day tutorial']]),
      S('12:30', '13:30', 'brk', 'Lunch'),
      T('13:30', '17:00', [['tu', 'TU-07: Network Digital Twins with GNNs', 'Half-day tutorial'], ['ws', 'WS-07 (cont.)', 'Panel'], ['ws', 'WS-08 (cont.)', 'Demos'], ['ws', 'WS-11: Rural Connectivity', 'Half-day workshop'], ['ws', 'WS-12: Wireless for Healthcare', 'Half-day workshop'], ['tu', 'TU-08: Energy-Efficient 6G', 'Half-day tutorial']]),
      S('17:00', '17:30', 'key', 'Closing & Handover to ICONIC 2028, Lisbon', 'Grand Ballroom')
    ]
  ];
  var grid = $('#pgGrid'), active = null;
  function cellHtml(k, title, sub, i) {
    return '<div class="cell cell--' + k + '" data-k="' + k + '" style="animation-delay:' + (i * 18) + 'ms">' +
      (K[k] ? '<span class="cell__k">' + K[k] + '</span>' : '') + '<b>' + esc(title) + '</b>' + (sub ? '<small>' + esc(sub) + '</small>' : '') + '</div>';
  }
  function renderDay(d) {
    var n = 0, h = '<div class="pg__h">Time</div>' + ROOMS.map(function (r) { return '<div class="pg__h">' + r[0] + '<small>' + r[1] + (r[1].indexOf('seats') < 0 ? ' seats' : '') + '</small></div>'; }).join('');
    DAYS[d].forEach(function (row) {
      h += '<div class="pg__t">' + row.t + '<small>– ' + row.e + '</small></div>';
      if (row.span) h += '<div class="pg__c pg__c--span">' + cellHtml(row.span.k, row.span.title, row.span.sub, n++) + '</div>';
      else row.cells.forEach(function (c) { h += '<div class="pg__c">' + cellHtml(c[0], c[1], c[2], n++) + '</div>'; });
    });
    grid.innerHTML = h;
    applyFilter();
  }
  function applyFilter() {
    grid.classList.toggle('filtering', !!active);
    $$('.cell', grid).forEach(function (c) { c.classList.toggle('on', c.getAttribute('data-k') === active); });
  }
  var dayBtns = $$('#pgDays [role="tab"]');
  function selDay(b) {
    dayBtns.forEach(function (o) { var on = o === b; o.setAttribute('aria-selected', on); o.tabIndex = on ? 0 : -1; });
    renderDay(+b.getAttribute('data-day'));
  }
  dayBtns.forEach(function (b, i) {
    b.addEventListener('click', function () { selDay(b); });
    b.addEventListener('keydown', function (e) {
      var nx = e.key === 'ArrowRight' ? dayBtns[(i + 1) % dayBtns.length] : e.key === 'ArrowLeft' ? dayBtns[(i - 1 + dayBtns.length) % dayBtns.length] : null;
      if (nx) { e.preventDefault(); selDay(nx); nx.focus(); }
    });
  });
  $$('#legend button').forEach(function (b) {
    b.addEventListener('click', function () {
      var k = b.getAttribute('data-k');
      active = active === k ? null : k;
      $$('#legend button').forEach(function (o) { o.setAttribute('aria-pressed', o.getAttribute('data-k') === active); });
      applyFilter();
    });
  });
  renderDay(1);
  dayBtns.forEach(function (o, i) { o.setAttribute('aria-selected', i === 1); o.tabIndex = i === 1 ? 0 : -1; });

  /* ---------- fees currency ---------- */
  var cur = 'inr';
  function money(v) { return cur === 'inr' ? '₹' + Number(v).toLocaleString('en-IN') : 'US$' + Number(v).toLocaleString('en-US'); }
  function paint(anim) {
    $$('.reg__table td').forEach(function (td) {
      var v = td.getAttribute('data-' + cur);
      if (anim && !reduce) { td.classList.add('flip'); setTimeout(function () { td.textContent = money(v); td.classList.remove('flip'); }, 160); }
      else td.textContent = money(v);
    });
  }
  $$('.cur button').forEach(function (b) {
    b.addEventListener('click', function () {
      cur = b.getAttribute('data-cur');
      $$('.cur button').forEach(function (o) { o.classList.toggle('is-on', o === b); o.setAttribute('aria-pressed', o === b); });
      paint(true);
    });
  });
  paint(false);

  /* ---------- reveal ---------- */
  var rv = $$('.reveal');
  if (reduce || capture || !('IntersectionObserver' in window)) {
    rv.forEach(function (el) { el.classList.add('in'); });
  } else {
    var io = new IntersectionObserver(function (ents) {
      ents.forEach(function (en) {
        if (!en.isIntersecting) return;
        var el = en.target, sib = $$(':scope > .reveal', el.parentElement), idx = sib.indexOf(el);
        el.style.setProperty('--d', Math.min(Math.max(idx, 0), 6) * 0.06 + 's');
        el.classList.add('in'); io.unobserve(el);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.06 });
    rv.forEach(function (el) { io.observe(el); });
  }
})();
