/* Template 12 – Canvas */
(function () {
  'use strict';
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var root = document.documentElement;
  var mqReduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  function reduced() { return mqReduce.matches || root.classList.contains('rm'); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var pad = function (n) { return (n < 10 ? '0' : '') + n; };

  /* ---------- Display preferences ---------- */
  var PKEY = 'kaleido27-prefs', prefs = { size: '1', hc: false, dys: false, rm: false };
  try { var sp = JSON.parse(localStorage.getItem(PKEY) || 'null'); if (sp) for (var k in sp) prefs[k] = sp[k]; } catch (e) {}
  function applyPrefs() {
    root.classList.remove('fs2', 'fs3');
    if (prefs.size !== '1') root.classList.add('fs' + prefs.size);
    ['hc', 'dys', 'rm'].forEach(function (p) { root.classList.toggle(p, !!prefs[p]); });
    $$('.a11y__seg button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-size') === prefs.size)); });
    $$('.a11y .sw').forEach(function (i) { i.checked = !!prefs[i.getAttribute('data-pref')]; });
    try { localStorage.setItem(PKEY, JSON.stringify(prefs)); } catch (e) {}
  }
  applyPrefs();
  var a11yBtn = $('#a11yBtn'), a11y = $('#a11yPanel');
  function setA11y(open) { a11y.hidden = !open; a11yBtn.setAttribute('aria-expanded', String(open)); if (open) setNav(false); }
  a11yBtn.addEventListener('click', function () { setA11y(a11y.hidden); });
  $$('.a11y__seg button').forEach(function (b) { b.addEventListener('click', function () { prefs.size = b.getAttribute('data-size'); applyPrefs(); }); });
  $$('.a11y .sw').forEach(function (i) { i.addEventListener('change', function () { prefs[i.getAttribute('data-pref')] = i.checked; applyPrefs(); }); });
  document.addEventListener('click', function (e) { if (!a11y.hidden && !a11y.contains(e.target) && !a11yBtn.contains(e.target)) setA11y(false); });

  /* ---------- Header & nav ---------- */
  var hdr = $('.hdr'), nav = $('#nav'), burger = $('#burger');
  function onScroll() { hdr.classList.toggle('is-solid', window.scrollY > 30); }
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();
  function setNav(open) {
    nav.classList.toggle('is-open', open);
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  }
  burger.addEventListener('click', function () { var o = !nav.classList.contains('is-open'); setNav(o); if (o) setA11y(false); });
  $$('a', nav).forEach(function (a) { a.addEventListener('click', function () { setNav(false); }); });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    if (nav.classList.contains('is-open')) { setNav(false); burger.focus(); }
    if (!a11y.hidden) { setA11y(false); a11yBtn.focus(); }
  });
  window.addEventListener('resize', function () { if (window.innerWidth > 1140) setNav(false); });
  var navLinks = $$('.nav a');
  if ('IntersectionObserver' in window) {
    var so = new IntersectionObserver(function (es) {
      es.forEach(function (en) { if (en.isIntersecting) navLinks.forEach(function (l) { l.classList.toggle('is-active', l.getAttribute('href') === '#' + en.target.id); }); });
    }, { rootMargin: '-45% 0px -50% 0px' });
    navLinks.forEach(function (l) { var t = $(l.getAttribute('href')); if (t) so.observe(t); });
  }

  /* ---------- Deadlines & countdown (AoE = UTC-12) ---------- */
  function aoe(y, m, d) { return Date.UTC(y, m - 1, d, 23 + 12, 59); }
  var DL = [
    { w: 'Paper abstracts', d: [2027, 3, 3] },
    { w: 'Papers', d: [2027, 3, 10] },
    { w: 'Workshop & symposium proposals', d: [2027, 3, 24] },
    { w: 'Case Studies, Courses, Panels & SIGs', d: [2027, 4, 14] },
    { w: 'Student Design & Research Competitions', d: [2027, 5, 12] },
    { w: 'Doctoral Consortium', d: [2027, 6, 2] },
    { w: 'Late-Breaking Work & Interactivity', d: [2027, 6, 16] }
  ];
  var MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  var now = Date.now();
  DL.forEach(function (x) { x.ts = aoe(x.d[0], x.d[1], x.d[2]); });
  var up = DL.filter(function (x) { return x.ts > now; }).slice(0, 4);
  $('#upList').innerHTML = up.map(function (x) {
    var days = Math.ceil((x.ts - now) / 864e5), pct = Math.max(6, Math.min(100, 100 - days / 1.8));
    return '<li><span class="d-when"><span class="d-date">' + x.d[2] + ' ' + MON[x.d[1] - 1] + ' ' + x.d[0] + '</span><span class="d-left">' + days + ' days left</span></span>' +
      '<span class="d-what">' + esc(x.w) + '</span><span class="d-bar" aria-hidden="true"><i data-w="' + pct.toFixed(0) + '"></i></span></li>';
  }).join('') || '<li>All submission deadlines have passed – see you in Kochi!</li>';
  var paper = DL[1].ts, cdD = $('#cdD'), cdH = $('#cdH'), cdM = $('#cdM');
  function tick() {
    var s = Math.max(0, Math.floor((paper - Date.now()) / 1000));
    cdD.textContent = Math.floor(s / 86400); cdH.textContent = pad(Math.floor(s % 86400 / 3600)); cdM.textContent = pad(Math.floor(s % 3600 / 60));
  }
  tick(); setInterval(tick, 15000);

  // road progress (1 Sep 2026 -> 11 Oct 2027)
  var r0 = Date.UTC(2026, 8, 1), r1 = Date.UTC(2027, 9, 11);
  var roadPct = Math.max(0, Math.min(1, (now - r0) / (r1 - r0)));

  /* ---------- Subcommittees ---------- */
  var SUBS = [
    ['Accessibility & aging', 'var(--teal)', 'Technology with and for disabled people and older adults, assistive technology and inclusive design.', ['Screen readers', 'Sign languages', 'Cognitive access', 'Ageing in place']],
    ['Health & wellbeing', 'var(--rose)', 'Personal and clinical health, mental health, care work and the design of health services.', ['Digital health', 'Caregiving', 'Mental health', 'Community health']],
    ['Learning, education & families', 'var(--sun)', 'Learning technologies, children, families, classrooms and lifelong learning.', ['Children', 'EdTech', 'Literacy', 'Informal learning']],
    ['Interaction techniques & devices', 'var(--lilac)', 'Novel input and output, wearables, haptics, shape-changing and on-body interfaces.', ['Haptics', 'Wearables', 'Gesture', 'Fabrication']],
    ['Human-centred AI', 'var(--sky-d)', 'Designing, evaluating and critiquing AI-powered systems and human–AI collaboration.', ['Explainability', 'Agents', 'Co-creativity', 'Trust']],
    ['Visualisation & sensemaking', 'var(--leaf)', 'Visual analytics, data storytelling, uncertainty and visualisation literacy.', ['Visual analytics', 'Data physicalisation', 'Dashboards']],
    ['Critical, decolonial & sustainable computing', 'var(--rose)', 'Power, justice, ecology and the politics of design, including HCI4D and Global South perspectives.', ['HCI4D', 'Climate', 'Feminist HCI', 'Labour']],
    ['Games, play & immersive media', 'var(--lilac)', 'Games research, play, VR/AR/XR, social and embodied experiences.', ['Game design', 'Mixed reality', 'Esports', 'Presence']],
    ['Design & making', 'var(--sun)', 'Design research, research through design, craft, making and design methods.', ['Craft', 'Speculative design', 'Prototyping', 'Methods']]
  ];
  var subTabs = $('#subTabs');
  subTabs.removeAttribute('role');
  subTabs.innerHTML = SUBS.map(function (s, i) {
    return '<div class="sub' + (i === 0 ? ' is-open' : '') + '"><button aria-expanded="' + (i === 0) + '" aria-controls="sub' + i + '"><i style="--c:' + s[1] + '"></i>' + esc(s[0]) + '</button>' +
      '<div class="sub__body" id="sub' + i + '"><div><p>' + esc(s[2]) + '</p><ul>' + s[3].map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul></div></div></div>';
  }).join('');
  $$('.sub > button', subTabs).forEach(function (b) {
    b.addEventListener('click', function () {
      var sub = b.parentNode, open = !sub.classList.contains('is-open');
      $$('.sub', subTabs).forEach(function (o) { o.classList.remove('is-open'); $('button', o).setAttribute('aria-expanded', 'false'); });
      sub.classList.toggle('is-open', open); b.setAttribute('aria-expanded', String(open));
    });
  });

  /* ---------- Carousel ---------- */
  var car = $('#car'), prev = $('#carPrev'), next = $('#carNext'), dots = $('#carDots'), cards = $$('.spk', car);
  dots.innerHTML = cards.map(function () { return '<i></i>'; }).join('');
  function step() { return cards[1] ? cards[1].offsetLeft - cards[0].offsetLeft : car.clientWidth; }
  function updCar() {
    var max = car.scrollWidth - car.clientWidth - 2;
    prev.disabled = car.scrollLeft <= 2; next.disabled = car.scrollLeft >= max;
    var idx = Math.round(car.scrollLeft / step());
    if (car.scrollLeft >= max) idx = cards.length - 1;
    $$('i', dots).forEach(function (d, i) { d.classList.toggle('on', i === idx); });
  }
  function go(dir) { car.scrollBy({ left: dir * step(), behavior: reduced() ? 'auto' : 'smooth' }); }
  prev.addEventListener('click', function () { go(-1); });
  next.addEventListener('click', function () { go(1); });
  car.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowRight') { e.preventDefault(); go(1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1); }
  });
  car.addEventListener('scroll', function () { window.requestAnimationFrame(updCar); }, { passive: true });
  window.addEventListener('resize', updCar);
  updCar();

  /* ---------- Programme ---------- */
  var ROOMS = [['Kayal Hall', 'Plenary · 1,800'], ['Vembanad 1', '600 seats'], ['Vembanad 2', '600 seats'], ['Periyar Room', '300 seats'], ['The Studio', 'Interactivity']];
  var TL = { key: 'Keynote', pap: 'Papers', lbw: 'Posters & LBW', cas: 'Case studies & panels', ws: 'Workshop & course', int: 'Interactivity', stu: 'Student programme', soc: 'Community' };
  function A(t, e, type, title, meta, live) { return { t: t, e: e, all: { type: type, title: title, meta: meta, live: !!live } }; }
  function C(t, e, cells) { return { t: t, e: e, cells: cells.map(function (c) { return c && { type: c[0], title: c[1], meta: c[2] || '', live: !!c[3] }; }) }; }
  var P = [
    [
      A('08:30', '09:00', 'soc', 'Registration & morning chai', 'Foyer · badges, travel cards and childcare check-in'),
      C('09:00', '12:30', [['ws', 'Workshop: Designing for care work', 'Full day', 1], ['ws', 'Workshop: Speculative futures of mobility', 'Half day'], ['stu', 'Doctoral Consortium', 'Closed session'], ['ws', 'Course: Qualitative analysis with AI assistance', 'Course C01'], ['int', 'Hack day: Haptics & tangibles', 'Open to all']]),
      A('12:30', '13:30', 'soc', 'Lunch · Kerala sadya on banana leaves', 'Bolgatty Pavilion · vegan and gluten-free options'),
      C('13:30', '17:00', [['ws', 'Workshop: HCI for the Global South', 'Half day', 1], ['ws', 'Symposium: Interfaces & the climate crisis', 'Half day', 1], ['stu', 'Doctoral Consortium · mentoring', 'Closed session'], ['ws', 'Course: Prototyping voice interfaces', 'Course C02'], ['int', 'Interactivity build & open studio', 'Exhibitors only']]),
      A('17:30', '18:30', 'key', 'Doctoral keynote: The slow PhD – research careers that last', 'Elin Forsberg · Nordic Institute for Design Research', true),
      A('19:00', '21:30', 'soc', 'Welcome reception on the lawns', 'Family friendly · live music · children welcome')
    ],
    [
      A('09:00', '10:15', 'key', 'Opening keynote: Designing with forty million voters', 'Nalini Sreedharan · Centre for Public Interest Design', true),
      C('10:30', '12:00', [['pap', 'Accessibility I: Screen readers & beyond', '5 papers', 1], ['pap', 'AI as a design material', '5 papers', 1], ['cas', 'Case studies: Health services at scale', '4 case studies'], ['pap', 'Learning technologies', '5 papers'], ['int', 'Interactivity hall opens', '48 demos']]),
      A('12:00', '13:30', 'lbw', 'Lunch & Late-Breaking Work posters · session A', 'Bolgatty Pavilion · 160 posters · online poster room in parallel', true),
      C('13:30', '15:00', [['pap', 'Visualisation & sensemaking', '5 papers', 1], ['pap', 'Wearables & on-body interaction', '5 papers'], ['cas', 'Panel: Who audits the algorithm?', 'Panel', 1], ['stu', 'Student Design Competition · finalists', '6 teams'], ['int', 'Demos: Games & play', 'Live demos']]),
      A('15:00', '15:30', 'soc', 'Chai break & poster madness', 'Two-minute pitches from LBW authors'),
      C('15:30', '17:00', [['pap', 'Older adults & ageing', '5 papers', 1], ['pap', 'Privacy & everyday surveillance', '5 papers'], ['pap', 'Creativity support tools', '5 papers'], ['ws', 'Course: Accessible data visualisation', 'Course C03'], ['int', 'Demos: Shape-changing interfaces', 'Live demos']]),
      A('17:15', '18:00', 'key', 'Practice keynote: Shipping accessibility to a billion phones', 'Rohan Varghese · Kitefin Devices', true)
    ],
    [
      A('09:00', '10:15', 'key', 'Keynote: Bodies at the interface – what dance teaches us about input', 'Mateus Oliveira · Laboratory for Embodied Interaction', true),
      C('10:30', '12:00', [['pap', 'Accessibility II: Sign languages & Deaf communities', '5 papers', 1], ['pap', 'Conversational agents', '5 papers'], ['pap', 'Mobile & ubiquitous computing', '5 papers'], ['cas', 'Case studies: Designing public services', '4 case studies'], ['int', 'Demos: Fabrication & craft', 'Live demos']]),
      A('12:00', '13:30', 'lbw', 'Lunch & Late-Breaking Work posters · session B', 'Bolgatty Pavilion · 160 posters', true),
      C('13:30', '15:00', [['pap', 'Social computing & online harms', '5 papers', 1], ['pap', 'VR, AR & mixed reality', '5 papers', 1], ['stu', 'Student Research Competition · round 1', 'Posters & judging'], ['cas', 'SIG: HCI education in South Asia', 'Special interest group'], ['int', 'Interactivity open hall', 'All demos']]),
      A('15:00', '15:30', 'soc', 'Chai break', 'Quiet room open on level 2'),
      C('15:30', '17:00', [['pap', 'Critical & feminist HCI', '5 papers'], ['pap', 'Input techniques', '5 papers'], ['cas', 'Panel: Generative AI in design practice', 'Panel', 1], ['ws', 'Course: Field studies in low-connectivity settings', 'Course C04'], ['int', 'Demos: Sound & music', 'Live demos']]),
      A('17:15', '18:00', 'key', 'Art keynote: Craft, code and the politics of the handmade', 'Daniyal Hashmi · artist & creative technologist', true),
      A('19:30', '22:00', 'soc', 'Kathakali night in Fort Kochi', 'Ticketed · ferries from the venue jetty from 18:45')
    ],
    [
      A('09:00', '10:15', 'key', 'Keynote: Ageing well with machines that age with us', 'Aiko Kurosawa · Tokai University of the Arts', true),
      C('10:30', '12:00', [['pap', 'Health & wellbeing', '5 papers', 1], ['pap', 'Explainable & trustworthy AI', '5 papers', 1], ['pap', 'Sustainability & HCI', '5 papers'], ['stu', 'Student Research Competition · finals', 'Talks'], ['int', 'Demos: Robots & companions', 'Live demos']]),
      A('12:00', '13:30', 'lbw', 'Lunch & Late-Breaking Work posters · session C', 'Bolgatty Pavilion · 160 posters', true),
      C('13:30', '15:00', [['pap', 'Children & families', '5 papers', 1], ['pap', 'Automotive & mobility', '5 papers'], ['cas', 'Case studies: Fintech & financial inclusion', '4 case studies'], ['cas', 'Panel: Labour, gig work & platforms', 'Panel'], ['int', 'Interactivity: people’s choice voting', 'All demos']]),
      A('15:00', '15:30', 'soc', 'Chai break', 'Recruiting fair in the Pavilion'),
      C('15:30', '17:00', [['pap', 'Best Paper session', '4 award papers', 1], ['pap', 'Crowdsourcing & collective intelligence', '5 papers'], ['pap', 'Design methods', '5 papers'], ['ws', 'Course: Writing for HCI venues', 'Course C05'], ['int', 'Interactivity closes', 'Pack-down']]),
      A('17:15', '18:00', 'soc', 'Awards & recognition ceremony', 'Best Papers, Honourable Mentions, Student competitions', true),
      A('19:30', '22:30', 'soc', 'Conference dinner on the backwaters', 'Included for academic and industry registrations')
    ],
    [
      C('09:00', '10:30', [['pap', 'Accessibility III: Cognitive & neurodivergent users', '5 papers', 1], ['pap', 'Programming & developer tools', '5 papers'], ['pap', 'Visualisation II', '5 papers'], ['cas', 'Case studies: Agriculture & rural technology', '4 case studies'], ['stu', 'Student volunteers’ showcase', 'Lightning talks']]),
      A('10:45', '11:45', 'key', 'Closing keynote: Who gets to say ‘user’? Power, care and participation', 'Zainab Adeyinka · Open Futures Collective', true),
      A('12:00', '13:00', 'soc', 'Closing & handover to KALEIDO ’28 · farewell lunch', 'Kayal Hall and Pavilion', true),
      A('14:00', '18:00', 'soc', 'City tours: heritage walk, backwater cruise, spice market', 'Book at the registration desk')
    ]
  ];
  var pg = $('#pg'), day = 0, ft = 'all', liveOnly = false;
  function ses(s, wide, room) {
    var dim = (ft !== 'all' && s.type !== ft) || (liveOnly && !s.live);
    return '<div class="ses ses--' + s.type + (wide ? ' ses--wide' : '') + (dim ? ' is-dim' : '') + '">' +
      '<span class="ses__k">' + TL[s.type] + '</span><div><h4>' + esc(s.title) + '</h4>' + (s.meta ? '<p>' + esc(s.meta) + '</p>' : '') +
      (room ? '<span class="ses__room">' + esc(room) + '</span>' : '') + '</div>' + (s.live ? '<span class="live" title="Streamed online"><span class="sr">Streamed online</span></span>' : '') + '</div>';
  }
  function renderPg() {
    var g = '<div class="pg__grid"><div class="pg__rh">Time<small>IST</small></div>' + ROOMS.map(function (r) { return '<div class="pg__rh">' + r[0] + '<small>' + r[1] + '</small></div>'; }).join('');
    var l = '<div class="pg__list">';
    P[day].forEach(function (slot) {
      g += '<div class="pg__t">' + slot.t + '<small>– ' + slot.e + '</small></div>';
      l += '<div class="pg__slot"><h4>' + slot.t + '<small>until ' + slot.e + '</small></h4>';
      if (slot.all) {
        g += '<div class="pg__cell" style="grid-column: span 5">' + ses(slot.all, true) + '</div>';
        l += ses(slot.all, true, slot.all.type === 'soc' || slot.all.type === 'lbw' ? '' : ROOMS[0][0]);
      } else {
        slot.cells.forEach(function (c, i) {
          g += '<div class="pg__cell">' + (c ? ses(c) : '') + '</div>';
          if (c) l += ses(c, false, ROOMS[i][0]);
        });
      }
      l += '</div>';
    });
    pg.innerHTML = g + '</div>' + l + '</div>';
  }
  renderPg();
  var dayTabs = $$('#pgDays button');
  function selDay(b, focus) {
    dayTabs.forEach(function (o) { var on = o === b; o.setAttribute('aria-selected', String(on)); o.tabIndex = on ? 0 : -1; });
    day = +b.getAttribute('data-d'); renderPg();
    if (focus) b.focus();
  }
  dayTabs.forEach(function (b, i) {
    b.addEventListener('click', function () { selDay(b); });
    b.addEventListener('keydown', function (e) {
      var j = null;
      if (e.key === 'ArrowRight') j = (i + 1) % dayTabs.length;
      if (e.key === 'ArrowLeft') j = (i - 1 + dayTabs.length) % dayTabs.length;
      if (j !== null) { e.preventDefault(); selDay(dayTabs[j], true); }
    });
  });
  $$('#pgFilters button').forEach(function (b) {
    b.addEventListener('click', function () {
      ft = b.getAttribute('data-t');
      $$('#pgFilters button').forEach(function (o) { o.setAttribute('aria-pressed', String(o === b)); });
      renderPg();
    });
  });
  $('#pgLive').addEventListener('change', function (e) { liveOnly = e.target.checked; renderPg(); });

  /* ---------- Currency ---------- */
  function setCur(c) {
    $$('[data-cur]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-cur') === c)); });
    var els = $$('.plans [data-inr]');
    els.forEach(function (e) { e.classList.add('swap'); });
    setTimeout(function () {
      els.forEach(function (e) { e.textContent = e.getAttribute('data-' + c); e.classList.remove('swap'); });
      $$('.plans .cur-sym').forEach(function (s) { s.textContent = c === 'inr' ? '₹' : '$'; });
      $$('.plan__rows b').forEach(function (b) { var v = b.textContent; if (v !== '–' && v !== 'Free' && v.charAt(0) !== '₹' && v.charAt(0) !== '$') b.textContent = (c === 'inr' ? '₹ ' : '$ ') + v; });
    }, reduced() ? 0 : 160);
  }
  $$('[data-cur]').forEach(function (b) { b.addEventListener('click', function () { setCur(b.getAttribute('data-cur')); }); });
  setCur('inr');

  /* ---------- Trip route ---------- */
  var stepBtns = $$('#steps button'), segs = $$('#routeMap .seg'), stops = $$('#routeMap .st');
  function selStep(n) {
    stepBtns.forEach(function (b) { b.setAttribute('aria-pressed', String(+b.getAttribute('data-s') === n)); });
    segs.forEach(function (s, i) { s.classList.toggle('is-on', i === n - 2); s.classList.toggle('is-off', n > 1 && i !== n - 2); });
    stops.forEach(function (s, i) { s.classList.toggle('is-on', i === n - 1); });
  }
  stepBtns.forEach(function (b) { b.addEventListener('click', function () { selStep(+b.getAttribute('data-s')); }); });
  selStep(1);

  /* ---------- Reveal & counters ---------- */
  var rev = $$('.sec__head, .welcome__body > *, .deadlines, .way, .subs__intro, .sub, .road, .dates, .pg__days, .plan, .route, .steps__list li, .tcard, .inc__c, .gallery figure, .team li, .spons > *, .contact > *');
  rev.forEach(function (e, i) { e.classList.add('rv'); if (e.matches('.way, .plan, .tcard, .inc__c, .team li, .gallery figure, .steps__list li, .sub')) e.style.transitionDelay = (i % 4) * 70 + 'ms'; });
  function count(el) {
    var target = +el.getAttribute('data-count');
    if (reduced()) { el.textContent = target.toLocaleString('en-IN'); return; }
    var t0 = null;
    (function f(t) { if (!t0) t0 = t; var p = Math.min(1, (t - t0) / 1300); el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3))).toLocaleString('en-IN'); if (p < 1) requestAnimationFrame(f); })(performance.now());
  }
  function fillBars() { $$('.d-bar i').forEach(function (i) { i.style.width = i.getAttribute('data-w') + '%'; }); }
  function fillRoad() { $('#roadFill').style.width = (roadPct * 100).toFixed(1) + '%'; }
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (en) {
        if (!en.isIntersecting) return;
        en.target.classList.add('in'); io.unobserve(en.target);
        if (en.target.classList.contains('deadlines')) fillBars();
        if (en.target.classList.contains('road')) fillRoad();
      });
    }, { rootMargin: '0px 0px -8% 0px' });
    rev.forEach(function (e) { io.observe(e); });
    var co = new IntersectionObserver(function (es) { es.forEach(function (en) { if (en.isIntersecting) { count(en.target); co.unobserve(en.target); } }); });
    $$('[data-count]').forEach(function (e) { co.observe(e); });
  } else {
    rev.forEach(function (e) { e.classList.add('in'); }); fillBars(); fillRoad();
    $$('[data-count]').forEach(count);
  }
})();
