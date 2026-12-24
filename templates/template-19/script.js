/* Template 19 – Gridline */
(function () {
  'use strict';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* ---------- header ---------- */
  var hdr = $('.hdr');
  function onScroll() { hdr.classList.toggle('is-solid', window.scrollY > 40); }
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();

  var burger = $('#burger'), nav = $('#nav');
  function setMenu(open) {
    nav.classList.toggle('is-open', open);
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    document.body.style.overflow = open ? 'hidden' : '';
  }
  burger.addEventListener('click', function () { setMenu(!nav.classList.contains('is-open')); });
  $$('#nav a').forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });

  /* active nav link */
  var links = $$('#nav a[href^="#"]:not(.btn)');
  var secs = links.map(function (a) { return document.getElementById(a.getAttribute('href').slice(1)); });
  if ('IntersectionObserver' in window) {
    var navIo = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) {
          links.forEach(function (a) { a.classList.toggle('is-act', a.getAttribute('href') === '#' + e.target.id); });
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    secs.forEach(function (s) { if (s) navIo.observe(s); });
  }

  /* ---------- reveal ---------- */
  var revealEls = $$('.reveal');
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: 0.12 });
    revealEls.forEach(function (el) { io.observe(el); });
  } else { revealEls.forEach(function (el) { el.classList.add('in'); }); }

  /* ---------- countdown ---------- */
  var cd = $('#countdown');
  if (cd) {
    var target = new Date(cd.getAttribute('data-target')).getTime();
    var u = {}; $$('[data-u]', cd).forEach(function (b) { u[b.getAttribute('data-u')] = b; });
    var pad = function (n, l) { n = String(n); while (n.length < l) n = '0' + n; return n; };
    var tick = function () {
      var d = Math.max(0, target - Date.now());
      u.d.textContent = pad(Math.floor(d / 864e5), 3);
      u.h.textContent = pad(Math.floor(d / 36e5) % 24, 2);
      u.m.textContent = pad(Math.floor(d / 6e4) % 60, 2);
      u.s.textContent = pad(Math.floor(d / 1e3) % 60, 2);
    };
    tick(); setInterval(tick, 1000);
  }

  /* ---------- live frequency + sparkline ---------- */
  var freqEl = $('#freq'), spark = $('#sparkline');
  if (freqEl && spark) {
    var pts = [], f = 50;
    for (var i = 0; i < 40; i++) pts.push(20 + Math.sin(i / 3) * 6);
    var draw = function () {
      spark.setAttribute('points', pts.map(function (y, i) { return (i * 200 / 39).toFixed(1) + ',' + y.toFixed(1); }).join(' '));
    };
    draw();
    if (!reduce) {
      setInterval(function () {
        f += (50 - f) * 0.35 + (Math.random() - 0.5) * 0.05;
        freqEl.textContent = f.toFixed(2);
        pts.shift(); pts.push(20 - (f - 50) * 260 + (Math.random() - 0.5) * 2);
        draw();
      }, 900);
    }
  }

  /* ---------- timeline energise ---------- */
  var tl = $('#timeline');
  if (tl) {
    var energise = function () {
      var nodes = $$('.line__node', tl), now = Date.now(), idx = 0;
      var dates = ['2026-11-15', '2027-01-10', '2027-02-28', '2027-03-15', '2027-04-10', '2027-04-30', '2027-07-25'];
      dates.forEach(function (d, i) { if (new Date(d).getTime() <= now) { idx = i; nodes[i].classList.add('done'); } });
      tl.style.setProperty('--fill', ((idx + 0.5) / nodes.length).toFixed(3));
      tl.classList.add('is-on');
    };
    if ('IntersectionObserver' in window) {
      var tio = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { energise(); tio.disconnect(); } }, { threshold: 0.4 });
      tio.observe(tl);
    } else energise();
  }

  /* ---------- tracks accordion ---------- */
  $$('#tracks .track').forEach(function (t) {
    t.addEventListener('click', function () {
      var open = !t.classList.contains('is-open');
      t.classList.toggle('is-open', open);
      t.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  });

  /* ---------- programme ---------- */
  var TYPES = {
    plenary: { n: 'Plenary', c: '#0f1513' },
    super: { n: 'Super session', c: '#e8b900' },
    panel: { n: 'Panel', c: '#e0632b' },
    paper: { n: 'Paper forum', c: '#1f8a70' },
    poster: { n: 'Poster', c: '#3fa8b5' },
    tutorial: { n: 'Tutorial', c: '#7a5cff' },
    tour: { n: 'Technical tour', c: '#2f6fd6' },
    student: { n: 'Student & YP', c: '#d6417a' },
    social: { n: 'Social', c: '#8a949f' }
  };
  var DAYS = [
    { d: 'Sun 25 Jul', l: 'Tutorials & Student Day', s: [
      ['08:30', '12:30', 'tutorial', 'Grid-forming inverter control: theory to hardware-in-the-loop', 'Hands-on with real-time digital simulators', 'Lab 2'],
      ['08:30', '12:30', 'tutorial', 'Probabilistic resource adequacy with open-source tools', 'Bring a laptop; datasets provided', 'Room 104'],
      ['09:00', '17:00', 'student', 'GridHack 24 – kick-off', 'Teams of four, open distribution data challenge', 'Innovation Hub'],
      ['13:30', '17:30', 'tutorial', 'IEC 61850 digital substations for protection engineers', 'Process bus, GOOSE and test strategies', 'Lab 2'],
      ['14:00', '16:00', 'student', 'Student Poster Contest – round one', 'UG, PG and PhD categories', 'Hall 2 Foyer'],
      ['18:30', '21:00', 'social', 'Welcome reception', 'Riverfront terrace, all registered delegates', 'Terrace']
    ]},
    { d: 'Mon 26 Jul', l: 'Opening & Super Session I', s: [
      ['08:30', '10:00', 'plenary', 'Opening plenary and keynote – Dr. Anaya Raghunathan', 'Operating at 70% instantaneous renewables', 'Plenary Hall'],
      ['10:30', '12:00', 'super', 'Super Session I – Running a 500 GW non-fossil grid', 'Four system operators, one stress test', 'Plenary Hall'],
      ['10:30', '12:00', 'paper', 'Paper forum: Market design and pricing', '8 papers · Chair: Dr. F. Qureshi', 'Room 101'],
      ['13:30', '15:00', 'panel', 'Regulators’ Roundtable – Tariffs for a prosumer nation', 'Live audience polling', 'Hall B'],
      ['13:30', '15:00', 'paper', 'Paper forum: Grid-forming control', '8 papers · Chair: Prof. M.-L. Zhou', 'Room 102'],
      ['15:30', '17:30', 'poster', 'Poster session I – Tracks T1 to T4', '180 posters with author presence', 'Hall 2'],
      ['17:30', '19:00', 'social', 'Exhibition opening and networking', 'Ribbon cutting by Diamond sponsor', 'Hall 1']
    ]},
    { d: 'Tue 27 Jul', l: 'Storage & Tours', s: [
      ['07:00', '14:00', 'tour', 'Tour A – Kutch Hybrid Renewable Park', 'Coach departs from Gate 3', 'Gate 3'],
      ['08:30', '09:30', 'plenary', 'Keynote – Prof. Erik Lindqvist', 'Grid-forming everything', 'Plenary Hall'],
      ['10:00', '11:30', 'super', 'Super Session II – Storage at scale', 'Markets, mandates and the merchant question', 'Plenary Hall'],
      ['10:00', '11:30', 'paper', 'Paper forum: Battery degradation and dispatch', '8 papers', 'Room 103'],
      ['13:00', '14:30', 'panel', 'Women in Power – Leading the transition', 'Followed by mentoring breakfast sign-up', 'Hall B'],
      ['15:00', '17:00', 'paper', 'Paper forum: HVDC and multi-terminal grids', '10 papers', 'Room 101'],
      ['19:30', '22:00', 'student', 'YP Networking Night', 'Rooftop social, riverfront', 'Skyline Deck']
    ]},
    { d: 'Wed 28 Jul', l: 'Digital Grid & Careers', s: [
      ['08:00', '13:00', 'tour', 'Tour B – ±800 kV HVDC Converter Station', 'Safety shoes required', 'Gate 3'],
      ['08:30', '09:30', 'plenary', 'Keynote – Thandiwe Mokoena', 'Building 6,000 km of HVDC', 'Plenary Hall'],
      ['10:00', '11:30', 'super', 'Super Session III – Digital substations at fleet scale', 'Process bus, interoperability, cyber posture', 'Plenary Hall'],
      ['10:00', '16:00', 'student', 'Career Fair & Job Wall', '40+ utilities and OEMs', 'Hall 1 Mezzanine'],
      ['13:30', '15:00', 'paper', 'Paper forum: Machine learning for operations', '8 papers', 'Room 104'],
      ['15:30', '17:30', 'poster', 'Poster session II – Tracks T5 to T8', '190 posters', 'Hall 2'],
      ['19:30', '22:30', 'social', 'Awards banquet', 'Best paper, student poster and fellows', 'Grand Ballroom']
    ]},
    { d: 'Thu 29 Jul', l: 'Resilience & Closing', s: [
      ['07:30', '16:30', 'tour', 'Tour D – Narmada Pumped-Storage Complex', 'Full day, meals included', 'Gate 3'],
      ['09:00', '12:00', 'tour', 'Tour C – State Load Despatch Centre', 'Limited to 40 delegates', 'Gate 3'],
      ['09:00', '10:30', 'super', 'Super Session IV – Resilience after extreme weather', 'Cyclones, heatwaves and the distribution grid', 'Plenary Hall'],
      ['11:00', '12:30', 'paper', 'Paper forum: Microgrids and rural electrification', '8 papers', 'Room 102'],
      ['13:30', '14:30', 'student', 'GridHack 24 – final pitches', 'Judged by utility CTOs', 'Hall B'],
      ['15:00', '16:00', 'plenary', 'Closing plenary and handover to PEGM 2028', '', 'Plenary Hall']
    ]}
  ];
  var dayTabs = $('#dayTabs'), chipsEl = $('#typeChips'), list = $('#progList');
  var curDay = 1, active = {};
  Object.keys(TYPES).forEach(function (k) { active[k] = true; });

  DAYS.forEach(function (d, i) {
    var b = document.createElement('button');
    b.className = 'day'; b.setAttribute('role', 'tab'); b.id = 'day-' + i;
    b.setAttribute('aria-selected', i === curDay ? 'true' : 'false');
    b.setAttribute('tabindex', i === curDay ? '0' : '-1');
    b.innerHTML = '<b>' + d.d + '</b><span>' + d.l + '</span>';
    b.addEventListener('click', function () { selectDay(i); });
    b.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        var n = (i + (e.key === 'ArrowRight' ? 1 : -1) + DAYS.length) % DAYS.length;
        selectDay(n); dayTabs.children[n].focus();
      }
    });
    dayTabs.appendChild(b);
  });
  Object.keys(TYPES).forEach(function (k) {
    var c = document.createElement('button');
    c.className = 'chip'; c.setAttribute('aria-pressed', 'true');
    c.style.setProperty('--c', TYPES[k].c);
    c.innerHTML = '<i></i>' + TYPES[k].n;
    c.addEventListener('click', function () {
      active[k] = !active[k];
      c.setAttribute('aria-pressed', active[k] ? 'true' : 'false');
      render();
    });
    chipsEl.appendChild(c);
  });
  function selectDay(i) {
    curDay = i;
    $$('.day', dayTabs).forEach(function (b, j) {
      b.setAttribute('aria-selected', j === i ? 'true' : 'false');
      b.setAttribute('tabindex', j === i ? '0' : '-1');
    });
    render();
  }
  function render() {
    list.setAttribute('aria-labelledby', 'day-' + curDay);
    var rows = DAYS[curDay].s.filter(function (s) { return active[s[2]]; });
    if (!rows.length) { list.innerHTML = '<p class="prog__empty">No sessions of the selected types on this day. Turn a filter back on.</p>'; return; }
    list.innerHTML = rows.map(function (s, i) {
      var t = TYPES[s[2]];
      return '<article class="sess" style="--c:' + t.c + ';animation-delay:' + (i * 40) + 'ms">' +
        '<p class="sess__t">' + s[0] + '<small>to ' + s[1] + '</small></p>' +
        '<div><span class="sess__type" style="--c2:' + t.c + '">' + t.n + '</span><h3>' + s[3] + '</h3>' + (s[4] ? '<p>' + s[4] + '</p>' : '') + '</div>' +
        '<span class="sess__room">' + s[5] + '</span></article>';
    }).join('');
  }
  render();

  /* ---------- floor plan ---------- */
  var svg = $('#floorSvg'), info = $('#floorInfo');
  if (svg) {
    var NS = 'http://www.w3.org/2000/svg', out = '';
    var reserved = [2, 5, 6, 11, 14, 19, 20, 23, 27, 30, 33, 34];
    out += '<rect x="1" y="1" width="598" height="338" rx="6" fill="none" stroke="rgba(255,255,255,.18)"/>';
    out += '<text class="zone" x="20" y="26">HALL 1 · NORTH ENTRANCE</text><text class="zone" x="440" y="326">CAFÉ · LOUNGE</text>';
    out += '<rect class="booth pr" data-id="D1" data-size="12 × 6 m island" data-price="Diamond package" x="230" y="120" width="140" height="80" tabindex="0" role="button" aria-label="Booth D1, premium island, reserved for Diamond"/>';
    out += '<text x="282" y="164" style="fill:#111;font-weight:800">D1</text>';
    var n = 0;
    function booth(x, y, w, h, size, price) {
      n++; var id = (n < 10 ? 'A0' : 'A') + n, rs = reserved.indexOf(n) > -1;
      out += '<rect class="booth ' + (rs ? 'rs' : 'av') + '" data-id="' + id + '" data-size="' + size + '" data-price="' + price + '" x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="2" tabindex="' + (rs ? '-1' : '0') + '" role="button" aria-label="Booth ' + id + (rs ? ', reserved' : ', available, ' + size) + '"/>';
      out += '<text x="' + (x + 5) + '" y="' + (y + 13) + '">' + id + '</text>';
    }
    for (var c = 0; c < 9; c++) booth(20 + c * 62, 42, 56, 50, '3 × 3 m shell scheme', '₹2,50,000 / $3,000');
    for (var r = 0; r < 2; r++) for (var c2 = 0; c2 < 2; c2++) booth(30 + c2 * 92, 120 + r * 92, 86, 82, '6 × 3 m Gold space', '₹4,40,000 / $5,200');
    for (var r2 = 0; r2 < 2; r2++) for (var c3 = 0; c3 < 2; c3++) booth(400 + c3 * 92, 120 + r2 * 92, 86, 82, '6 × 3 m Gold space', '₹4,40,000 / $5,200');
    for (var c4 = 0; c4 < 6; c4++) booth(20 + c4 * 62, 270, 56, 50, '2 × 2 m startup pod', '₹75,000 / $900');
    svg.innerHTML = out;
    var sel = null;
    function pick(el) {
      if (el.classList.contains('rs')) { info.innerHTML = 'Booth <b>' + el.getAttribute('data-id') + '</b> is already reserved.'; return; }
      if (sel) sel.classList.remove('sel');
      sel = el; if (!el.classList.contains('pr')) el.classList.add('sel');
      info.innerHTML = 'Booth <b>' + el.getAttribute('data-id') + '</b> · ' + el.getAttribute('data-size') + ' · <b>' + el.getAttribute('data-price') + '</b> · <a href="#contact">Hold this booth →</a>';
    }
    $$('.booth', svg).forEach(function (el) {
      el.addEventListener('click', function () { pick(el); });
      el.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(el); } });
    });
    void NS;
  }

  /* ---------- pledge ---------- */
  var pBtn = $('#pledgeBtn'), pCount = $('#pledgeCount');
  if (pBtn) {
    var KEY = 'pegm27-pledge', base = 2418, done = false;
    try { done = localStorage.getItem(KEY) === '1'; } catch (e) {}
    var setP = function () {
      pBtn.setAttribute('aria-pressed', done ? 'true' : 'false');
      pBtn.textContent = done ? ' Pledged – thank you' : 'Take the pledge';
      pCount.textContent = (base + (done ? 1 : 0)).toLocaleString('en-IN');
    };
    setP();
    pBtn.addEventListener('click', function () {
      done = !done;
      try { localStorage.setItem(KEY, done ? '1' : '0'); } catch (e) {}
      setP();
    });
  }

  /* ---------- currency toggle ---------- */
  var cells = $$('.fees__t td');
  function setCur(cur) {
    cells.forEach(function (td) {
      td.textContent = (cur === 'inr' ? '₹' : '$') + td.getAttribute('data-' + cur);
      td.classList.remove('flip'); void td.offsetWidth; td.classList.add('flip');
    });
    $$('.cur__b').forEach(function (b) {
      var on = b.getAttribute('data-cur') === cur;
      b.classList.toggle('is-on', on); b.setAttribute('aria-checked', on ? 'true' : 'false');
    });
  }
  $$('.cur__b').forEach(function (b) { b.addEventListener('click', function () { setCur(b.getAttribute('data-cur')); }); });
  setCur('inr');
})();
