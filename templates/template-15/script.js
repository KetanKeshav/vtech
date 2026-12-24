/* Template 15 – Kinetic · vanilla JS */
(function () {
  'use strict';
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- header + nav ---------- */
  var hdr = $('.hdr'), burger = $('#burger'), nav = $('#nav');
  function onScroll() { hdr.classList.toggle('is-solid', window.scrollY > 30); }
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });
  function setNav(open) {
    document.body.classList.toggle('nav-open', open);
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  }
  burger.addEventListener('click', function () { setNav(!document.body.classList.contains('nav-open')); });
  $$('a', nav).forEach(function (a) { a.addEventListener('click', function () { setNav(false); }); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setNav(false); });

  // current section highlight
  var links = $$('.nav a[href^="#"]:not(.btn)');
  if ('IntersectionObserver' in window) {
    var secObs = new IntersectionObserver(function (es) {
      es.forEach(function (en) {
        if (en.isIntersecting) {
          links.forEach(function (l) { l.classList.toggle('is-cur', l.getAttribute('href') === '#' + en.target.id); });
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    links.forEach(function (l) { var s = $(l.getAttribute('href')); if (s) secObs.observe(s); });
  }

  /* ---------- countdown ---------- */
  var target = new Date('2027-06-14T09:00:00+05:30').getTime();
  var cells = {};
  $$('#countdown [data-u]').forEach(function (el) { cells[el.getAttribute('data-u')] = el; });
  function pad(n, l) { n = String(n); while (n.length < l) n = '0' + n; return n; }
  function tick() {
    var d = Math.max(0, target - Date.now());
    var s = Math.floor(d / 1000);
    cells.d.textContent = pad(Math.floor(s / 86400), 3);
    cells.h.textContent = pad(Math.floor(s % 86400 / 3600), 2);
    cells.m.textContent = pad(Math.floor(s % 3600 / 60), 2);
    cells.s.textContent = pad(s % 60, 2);
  }
  tick(); setInterval(tick, 1000);

  /* ---------- robot arm ---------- */
  var j1 = $('#j1'), j2 = $('#j2'), j3 = $('#j3'), trail = $('#trail');
  var fl = $('#fingerL'), fr = $('#fingerR');
  var rd = { j1: $('#r-j1'), j2: $('#r-j2'), j3: $('#r-j3'), x: $('#r-x'), y: $('#r-y') };
  function rot(px, py, cx, cy, deg) {
    var r = deg * Math.PI / 180, c = Math.cos(r), s = Math.sin(r);
    return [cx + (px - cx) * c - (py - cy) * s, cy + (px - cx) * s + (py - cy) * c];
  }
  function sgn(v) { return (v >= 0 ? '+' : '-') + pad(Math.abs(v).toFixed(1), 5) + '°'; }
  var pts = [];
  function pose(t) {
    var a1 = 14 * Math.sin(t * 0.45) + 6 * Math.sin(t * 0.9) - 4;
    var a2 = 30 + 26 * Math.sin(t * 0.6 + 1.2);
    var a3 = -26 * Math.sin(t * 0.75 + 0.4) + 14;
    var g = 4 + 4 * Math.sin(t * 1.5);
    j1.setAttribute('transform', 'rotate(' + a1.toFixed(2) + ' 300 450)');
    j2.setAttribute('transform', 'rotate(' + a2.toFixed(2) + ' 300 280)');
    j3.setAttribute('transform', 'rotate(' + a3.toFixed(2) + ' 300 140)');
    fl.setAttribute('d', 'M' + (288 - g).toFixed(1) + ' 76v-22l6-6');
    fr.setAttribute('d', 'M' + (312 + g).toFixed(1) + ' 76v-22l-6-6');
    var p = rot(300, 60, 300, 140, a3);
    p = rot(p[0], p[1], 300, 280, a2);
    p = rot(p[0], p[1], 300, 450, a1);
    rd.j1.textContent = sgn(a1); rd.j2.textContent = sgn(a2); rd.j3.textContent = sgn(a3);
    rd.x.textContent = pad(Math.round((p[0] - 300) * 4.2 + 1000), 4);
    rd.y.textContent = pad(Math.round((450 - p[1]) * 4.2), 4);
    return p;
  }
  if (reduce) { pose(2.2); }
  else {
    var t0 = performance.now(), last = 0, visible = true;
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) { visible = es[0].isIntersecting; }).observe($('.rig'));
    }
    (function loop(now) {
      if (visible) {
        var t = (now - t0) / 1000;
        var p = pose(t);
        if (now - last > 50) {
          last = now;
          pts.push(p[0].toFixed(1) + ',' + p[1].toFixed(1));
          if (pts.length > 90) pts.shift();
          trail.setAttribute('points', pts.join(' '));
        }
      }
      requestAnimationFrame(loop);
    })(t0);
  }

  /* ---------- count-up ---------- */
  function countUp(el) {
    var to = +el.getAttribute('data-count'), st = null, dur = 1600;
    if (reduce) { el.textContent = to.toLocaleString('en-IN'); return; }
    function step(ts) {
      if (!st) st = ts;
      var k = Math.min(1, (ts - st) / dur), e = 1 - Math.pow(1 - k, 3);
      el.textContent = Math.round(to * e).toLocaleString('en-IN');
      if (k < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  /* ---------- gantt ---------- */
  var g = $('#gantt');
  var gFrom = new Date(g.getAttribute('data-from')).getTime();
  var gTo = new Date(g.getAttribute('data-to')).getTime();
  function pct(d) { return Math.max(0, Math.min(100, (new Date(d).getTime() - gFrom) / (gTo - gFrom) * 100)); }
  $$('.gantt__r', g).forEach(function (r) {
    var s = pct(r.getAttribute('data-s')), e = pct(r.getAttribute('data-e'));
    var bar = $('.gantt__bar', r);
    bar.style.setProperty('--l', s + '%');
    bar.setAttribute('data-w', Math.max(e - s, 0) + '%');
    if (e - s < 0.5 && !r.classList.contains('gantt__r--conf')) r.classList.add('is-point');
    if (r.classList.contains('gantt__r--conf')) bar.setAttribute('data-w', Math.max(e - s, 2.2) + '%');
  });
  function drawGantt() {
    $$('.gantt__bar', g).forEach(function (b, i) {
      setTimeout(function () { b.style.setProperty('--wd', b.getAttribute('data-w')); }, reduce ? 0 : i * 90);
    });
    placeToday();
  }
  function placeToday() {
    var lane = $('.gantt__lane', g);
    var now = Date.now();
    var today = $('#gantt-today');
    if (now < gFrom || now > gTo) { today.style.display = 'none'; return; }
    var gr = g.getBoundingClientRect(), lr = lane.getBoundingClientRect();
    var x = (lr.left - gr.left) + lr.width * (now - gFrom) / (gTo - gFrom);
    today.style.setProperty('--t', x + 'px');
  }
  window.addEventListener('resize', placeToday);

  /* ---------- speakers filter ---------- */
  $$('[data-spk]').forEach(function (b) {
    b.addEventListener('click', function () {
      var k = b.getAttribute('data-spk');
      $$('[data-spk]').forEach(function (o) { var on = o === b; o.classList.toggle('is-on', on); o.setAttribute('aria-pressed', on); });
      $$('.spk').forEach(function (s) { s.classList.toggle('is-hidden', k !== 'all' && s.getAttribute('data-kind') !== k); });
    });
  });

  /* ---------- programme ---------- */
  var TYPES = {
    plenary: { n: 'Plenary', c: '#ff5b14' },
    keynote: { n: 'Keynote', c: '#e0a100' },
    tech: { n: 'Technical', c: '#3b82c4' },
    workshop: { n: 'Workshop / tutorial', c: '#2e9e74' },
    forum: { n: 'Forum', c: '#8a63d2' },
    challenge: { n: 'Challenge', c: '#d6336c' },
    tour: { n: 'Tech tour', c: '#0f9fb0' },
    social: { n: 'Social', c: '#5a5e66' }
  };
  var DAYS = [
    { k: 'mon', d: 'Mon', n: '14 Jun', l: 'Workshops day', s: [
      ['08:00', '', 'break', 'Registration &amp; badge collection opens', 'Foyer A'],
      ['09:00', '12:30', 'workshop', 'WS-03 · Foundation models for embodied agents', 'Hall C1', 'Full day'],
      ['09:00', '12:30', 'workshop', 'WS-07 · Tactile intelligence &amp; soft grippers', 'Hall C3', 'Full day'],
      ['09:00', '12:30', 'workshop', 'WS-11 · Robots in Indian agriculture', 'Hall C2', 'Full day'],
      ['09:00', '12:30', 'workshop', 'TU-01 · ROS 2 control from zero to real-time', 'Lab L2', 'Hands-on tutorial'],
      ['09:00', '17:00', 'forum', 'Doctoral consortium · mentoring roundtables', 'Room 204', '24 PhD candidates'],
      ['12:30', '', 'break', 'Lunch', 'Exhibition Hall 3'],
      ['14:00', '17:30', 'workshop', 'TU-04 · Differentiable simulation for control', 'Room 206', 'Tutorial'],
      ['14:00', '17:30', 'workshop', 'WS-15 · Certifying collaborative robot cells', 'Room 101', 'Half day'],
      ['14:00', '17:30', 'workshop', 'WS-09 · Learning from human video', 'Hall C1', 'Half day'],
      ['18:30', '21:00', 'social', 'Welcome reception · rooftop terrace', 'Level 4 Terrace', 'All delegates', 1]
    ]},
    { k: 'tue', d: 'Tue', n: '15 Jun', l: 'Opening day', s: [
      ['08:30', '10:00', 'plenary', 'Opening ceremony &amp; Plenary: Hands that learn', 'Main Hall 1', 'Prof. Anaya Raghunathan', 1],
      ['10:00', '', 'break', 'Coffee · Expo floor opens', 'Hall 3'],
      ['10:30', '12:30', 'tech', 'TuA1 · Dexterous manipulation I', 'Hall 1', 'T-01'],
      ['10:30', '12:30', 'tech', 'TuA2 · Legged locomotion', 'Hall 2', 'T-02'],
      ['10:30', '12:30', 'tech', 'TuA3 · Visual-inertial SLAM', 'Room 101', 'T-04'],
      ['10:30', '12:30', 'tech', 'TuA4 · Robot learning I', 'Room 102', 'T-05'],
      ['10:30', '12:30', 'tech', 'TuA5 · Safety in collaborative cells', 'Room 103', 'T-06'],
      ['10:30', '17:00', 'challenge', 'CH-01 heats · Warehouse pick-&amp;-place', 'Challenge Arena', '24 teams'],
      ['12:30', '', 'break', 'Lunch · interactive poster session A', 'Hall 3'],
      ['14:00', '15:00', 'keynote', 'Keynote: Scaling automation in Indian logistics', 'Hall 1', 'Ishaan Varadarajan'],
      ['14:00', '15:00', 'keynote', 'Keynote: Soft continuum robots inside the body', 'Hall 2', 'Dr. Helena Marchetti'],
      ['15:30', '17:30', 'tech', 'TuB1 · Agile aerial autonomy', 'Hall 1', 'T-03'],
      ['15:30', '17:30', 'tech', 'TuB2 · Surgical &amp; medical robots', 'Hall 2', 'T-07'],
      ['15:30', '17:30', 'tech', 'TuB3 · Multi-robot coordination', 'Room 101', 'T-09'],
      ['15:30', '17:30', 'tech', 'TuB4 · Digital twins &amp; commissioning', 'Room 102', 'T-08'],
      ['15:30', '17:30', 'forum', 'Start-up forum &amp; pitch day', 'Demo Stage', '20 start-ups']
    ]},
    { k: 'wed', d: 'Wed', n: '16 Jun', l: 'Keynotes &amp; forums', s: [
      ['08:30', '09:30', 'plenary', 'Plenary: Legged machines in the wild', 'Main Hall 1', 'Dr. Tobias Lindqvist', 1],
      ['10:00', '12:00', 'tech', 'WeA1 · Grasp learning', 'Hall 1', 'T-01'],
      ['10:00', '12:00', 'tech', 'WeA2 · Humanoid whole-body control', 'Hall 2', 'T-02'],
      ['10:00', '12:00', 'tech', 'WeA3 · Event cameras &amp; radar', 'Room 101', 'T-04'],
      ['10:00', '12:00', 'tech', 'WeA4 · Vision-language-action models', 'Room 102', 'T-05'],
      ['10:00', '12:00', 'forum', 'Industry forum: deploying robots at scale', 'Demo Stage', 'Panel · 6 CTOs'],
      ['10:00', '16:00', 'social', 'Career fair · 60 hiring companies', 'Hall 3 · Zone E'],
      ['12:00', '13:30', 'forum', 'Women in Robotics mentoring lunch', 'Room 206', 'Open to all'],
      ['14:00', '15:00', 'keynote', 'Keynote: World models for robots that plan', 'Hall 1', 'Prof. Kenji Nakamura-Ortiz'],
      ['14:00', '15:00', 'keynote', 'Keynote: Frugal autonomy at scale', 'Hall 2', 'Dr. Sahana Bhattacharjee'],
      ['15:30', '17:30', 'tech', 'WeB1 · Field &amp; agricultural robots', 'Hall 1', 'T-03'],
      ['15:30', '17:30', 'tech', 'WeB2 · Rehabilitation &amp; prosthetics', 'Hall 2', 'T-07'],
      ['15:30', '17:30', 'tech', 'WeB3 · Swarms &amp; task allocation', 'Room 101', 'T-09'],
      ['15:30', '17:30', 'challenge', 'CH-03 · Humanoid household tasks', 'Challenge Arena', '10 teams'],
      ['18:00', '20:00', 'forum', 'Arts in robotics · performance evening', 'Main Hall 1', 'Free for delegates']
    ]},
    { k: 'thu', d: 'Thu', n: '17 Jun', l: 'Finals &amp; awards', s: [
      ['08:30', '09:30', 'plenary', 'Plenary: Safety by design for shared workplaces', 'Main Hall 1', 'Prof. Mei Okonkwo-Tan', 1],
      ['10:00', '12:00', 'tech', 'ThA1 · Contact-rich manipulation', 'Hall 1', 'T-01'],
      ['10:00', '12:00', 'tech', 'ThA2 · Teleoperation &amp; shared autonomy', 'Hall 2', 'T-06'],
      ['10:00', '12:00', 'tech', 'ThA3 · Neural 3D perception', 'Room 101', 'T-04'],
      ['10:00', '12:00', 'tech', 'ThA4 · Warehouse &amp; logistics automation', 'Room 102', 'T-08'],
      ['10:00', '12:00', 'forum', 'Policy, safety &amp; society forum', 'Room 206', 'Regulators &amp; standards bodies'],
      ['12:00', '', 'break', 'Lunch · interactive poster session B', 'Hall 3'],
      ['13:30', '15:30', 'challenge', 'Challenge finals · live on the main stage', 'Arena + Main Hall 1', 'CH-01 to CH-05', 1],
      ['16:00', '16:45', 'keynote', 'Keynote: Repairing satellites with robots', 'Main Hall 1', 'Dr. Daniel Amankwah', 1],
      ['17:00', '18:00', 'plenary', 'Awards plenary · best paper &amp; challenge winners', 'Main Hall 1', '', 1],
      ['19:30', '22:30', 'social', 'Conference banquet', 'Lakeside Lawns', 'Ticketed', 1]
    ]},
    { k: 'fri', d: 'Fri', n: '18 Jun', l: 'Tours &amp; workshops', s: [
      ['07:30', '12:30', 'tour', 'TT-03 · Agri-robotics research farm', 'Coach bay B', '45 seats'],
      ['08:30', '12:30', 'tour', 'TT-01 · Aerospace MRO &amp; robotic inspection', 'Coach bay A', '40 seats'],
      ['09:00', '14:00', 'tour', 'TT-02 · Automotive body shop', 'Coach bay A', '60 seats'],
      ['09:30', '13:00', 'tour', 'TT-04 · Pharma logistics &amp; AMR fleets', 'Coach bay C', '50 seats'],
      ['09:00', '12:30', 'workshop', 'WS-18 · Space robotics &amp; on-orbit servicing', 'Hall C1', 'Half day'],
      ['09:00', '12:30', 'workshop', 'WS-21 · Wearable robots &amp; exoskeletons', 'Hall C2', 'Half day'],
      ['09:00', '15:00', 'forum', 'Outreach day · 600 school students', 'Challenge Arena', 'Volunteers welcome'],
      ['12:30', '', 'break', 'Lunch', 'Hall 3'],
      ['14:00', '17:00', 'workshop', 'TU-07 · GPU-parallel simulation for RL', 'Lab L2', 'Hands-on tutorial'],
      ['14:00', '17:00', 'workshop', 'WS-23 · Benchmarks that matter', 'Hall C1', 'Half day'],
      ['17:15', '18:00', 'plenary', 'Closing ceremony &amp; handover to KINETICA 2028', 'Main Hall 1', '', 1]
    ]}
  ];
  var STORE = 'kinetica27-agenda';
  var saved = {};
  try { saved = JSON.parse(localStorage.getItem(STORE) || '{}') || {}; } catch (e) { saved = {}; }
  var state = { day: 1, type: 'all', mine: false };
  var daysEl = $('#days'), panel = $('#prog-panel'), filters = $('#filters'), mineBtn = $('#mine'), mineN = $('#mine-n');
  var STAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9Z"/></svg>';

  DAYS.forEach(function (d, i) {
    var b = document.createElement('button');
    b.className = 'day'; b.setAttribute('role', 'tab'); b.id = 'day-' + d.k;
    b.setAttribute('aria-controls', 'prog-panel');
    b.innerHTML = '<small>' + d.d + '</small><strong>' + d.n + '</strong><em>' + d.l + '</em>';
    b.addEventListener('click', function () { state.day = i; render(); });
    b.addEventListener('keydown', function (e) {
      var n = null;
      if (e.key === 'ArrowRight') n = (i + 1) % DAYS.length;
      if (e.key === 'ArrowLeft') n = (i - 1 + DAYS.length) % DAYS.length;
      if (n !== null) { e.preventDefault(); state.day = n; render(); daysEl.children[n].focus(); }
    });
    daysEl.appendChild(b);
  });
  var flist = [['all', 'All sessions', '#0f1115']].concat(Object.keys(TYPES).map(function (k) { return [k, TYPES[k].n, TYPES[k].c]; }));
  flist.forEach(function (f) {
    var b = document.createElement('button');
    b.className = 'flt'; b.setAttribute('data-t', f[0]);
    b.setAttribute('aria-pressed', f[0] === 'all' ? 'true' : 'false');
    b.style.setProperty('--c', f[2]);
    b.innerHTML = (f[0] === 'all' ? '' : '<i></i>') + f[1];
    b.addEventListener('click', function () {
      state.type = f[0];
      $$('.flt', filters).forEach(function (o) { o.setAttribute('aria-pressed', o === b ? 'true' : 'false'); });
      render();
    });
    filters.appendChild(b);
  });
  mineBtn.addEventListener('click', function () {
    state.mine = !state.mine;
    mineBtn.setAttribute('aria-pressed', state.mine ? 'true' : 'false');
    render();
  });
  function countMine() { mineN.textContent = Object.keys(saved).length; }

  function render() {
    var d = DAYS[state.day];
    $$('.day', daysEl).forEach(function (b, i) {
      b.setAttribute('aria-selected', i === state.day ? 'true' : 'false');
      b.tabIndex = i === state.day ? 0 : -1;
    });
    panel.setAttribute('aria-labelledby', 'day-' + d.k);
    var slots = {}, order = [];
    d.s.forEach(function (s, idx) {
      if (!slots[s[0]]) { slots[s[0]] = []; order.push(s[0]); }
      slots[s[0]].push([s, idx]);
    });
    var html = '', shown = 0;
    order.forEach(function (t) {
      var items = '';
      slots[t].forEach(function (p) {
        var s = p[0], id = d.k + '-' + p[1];
        if (s[2] === 'break') {
          if (state.type === 'all' && !state.mine) items += '<div class="ses ses--break"><h4>' + s[3] + ' · <span class="mono">' + s[4] + '</span></h4></div>';
          return;
        }
        if (state.type !== 'all' && s[2] !== state.type) return;
        if (state.mine && !saved[id]) return;
        shown++;
        var ty = TYPES[s[2]], on = !!saved[id];
        items += '<article class="ses' + (s[6] ? ' ses--wide' : '') + '" style="--c:' + ty.c + '">' +
          '<p class="ses__k"><i>' + ty.n + '</i><span>' + s[4] + '</span>' + (s[1] && s[1] !== slots[t][0][0][1] ? '<span>until ' + s[1] + '</span>' : '') + '</p>' +
          '<h4>' + s[3] + '</h4>' + (s[5] ? '<p>' + s[5] + '</p>' : '') +
          '<button class="star" data-id="' + id + '" aria-pressed="' + on + '" aria-label="' + (on ? 'Remove from' : 'Add to') + ' my agenda">' + STAR + '</button></article>';
      });
      if (items) html += '<div class="slot"><div class="slot__t"><b>' + t + '</b>' + (slots[t][0][0][1] ? '–' + slots[t][0][0][1] : '') + '</div><div class="slot__s">' + items + '</div></div>';
    });
    if (!shown) html = '<p class="prog__empty">' + (state.mine ? 'No starred sessions on this day yet. Tap the ☆ on any session to add it to your agenda.' : 'No sessions of this type on this day.') + '</p>';
    panel.innerHTML = html;
    countMine();
  }
  panel.addEventListener('click', function (e) {
    var b = e.target.closest('.star');
    if (!b) return;
    var id = b.getAttribute('data-id');
    if (saved[id]) delete saved[id]; else saved[id] = 1;
    try { localStorage.setItem(STORE, JSON.stringify(saved)); } catch (err) { /* storage unavailable */ }
    var on = !!saved[id];
    b.setAttribute('aria-pressed', on);
    b.setAttribute('aria-label', (on ? 'Remove from' : 'Add to') + ' my agenda');
    b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop');
    countMine();
    if (state.mine && !on) render();
  });
  render();

  /* ---------- expo floor plan ---------- */
  var CATS = { arms: 'Arms &amp; cobots', amr: 'Mobile robots', vision: 'Sensors &amp; vision', soft: 'Software &amp; sim', edu: 'Research &amp; education' };
  var CDESC = {
    arms: 'Live cobot cell demo with force-limited welding and palletising.',
    amr: 'Fleet of autonomous mobile robots running a mock fulfilment route.',
    vision: '3D cameras, lidar and tactile sensors with hands-on test benches.',
    soft: 'Simulation, fleet management and digital-twin software walkthroughs.',
    edu: 'Teaching kits, open hardware and university lab showcases.'
  };
  var B = [];
  function add(id, x, y, w, h, tier, name, cat, desc) { B.push({ id: id, x: x, y: y, w: w, h: h, t: tier, n: name, c: cat, d: desc }); }
  add('P-01', 360, 30, 180, 100, 'p', 'Kestrel Motion', 'amr', 'Platinum partner. 40-robot AMR fleet sorting parcels live, plus the new K7 heavy-payload platform.');
  add('P-02', 560, 30, 180, 100, 'p', 'Novawave Systems', 'arms', 'Platinum partner. Dual-arm cobot assembling a gearbox in under 90 seconds, with open demo slots.');
  var gold = [['Nexor Robotics', 'arms'], ['AxiomDrive', 'amr'], ['PulseGrid', 'soft'], ['Ferrum &amp; Vale', 'arms'], ['Lumen Optics', 'vision'], ['Meridian AI', 'soft']];
  gold.forEach(function (gd, i) {
    add('G-0' + (i + 1), 360 + (i % 3) * 132, 160 + Math.floor(i / 3) * 86, 116, 70, 'g', gd[0], gd[1]);
  });
  var std = [['Halden Sensors', 'vision'], ['Torq.io', 'arms'], ['Bharat Actuators', 'arms'], ['Quanta Grip', 'arms'], ['Orbis Lidar', 'vision'], ['Simforge', 'soft'],
    ['Vanta Controls', 'soft'], ['Ridgeway AMR', 'amr'], ['Ostra Vision', 'vision'], ['Kinemax', 'arms'], ['Delta Labs', 'edu'], ['Polaris Drives', 'arms'],
    ['Inkwell Robotics Edu', 'edu'], ['Cobalt Fleet', 'amr'], ['Strata 3D', 'vision'], ['Helix Motion', 'arms'], ['Tessel Sim', 'soft'], ['Arcadia Labs', 'edu'],
    ['Pivot Mechatronics', 'arms'], ['Sentinel Safety', 'vision'], ['Bluefin Marine', 'amr'], ['Orion Kits', 'edu'], ['Fathom Perception', 'vision'], ['Gridlock Software', 'soft'],
    ['Sagar Automation', 'arms'], ['Nimbus Aerial', 'amr'], ['Verve Haptics', 'vision'], ['Open Robotics Lab', 'edu']];
  var si = 0;
  function sx(x, y, w, h) { var s = std[si++]; add('S-' + pad(si, 2), x, y, w, h, 's', s[0], s[1]); }
  for (var r = 0; r < 2; r++) for (var c = 0; c < 6; c++) sx(360 + c * 65, 345 + r * 58, 55, 46);
  for (r = 0; r < 2; r++) for (c = 0; c < 4; c++) sx(30 + c * 78, 290 + r * 70, 66, 54);
  for (c = 0; c < 3; c++) sx(250 + c * 62, 478, 52, 48);
  for (c = 0; c < 3; c++) sx(580 + c * 56, 478, 46, 48);
  var ups = [['Grasp.ai', 'soft'], ['TinyMotors', 'arms'], ['Krishi Bots', 'amr'], ['Neuroflex', 'vision'], ['Swarmly', 'amr'], ['Robo Saathi', 'edu'], ['Lidarly', 'vision'], ['Twin Forge', 'soft']];
  ups.forEach(function (u, i) { add('U-0' + (i + 1), 770 + (i % 2) * 106, 186 + Math.floor(i / 2) * 56, 94, 44, 'u', u[0], u[1], 'Start-up alley pod. Early-stage company showcasing a prototype and looking for pilots and partners.'); });

  var TIER = { p: 'Platinum partner', g: 'Gold exhibitor', s: 'Exhibitor', u: 'Start-up alley' };
  var bg = $('#booths'), NS = 'http://www.w3.org/2000/svg';
  B.forEach(function (b) {
    var gEl = document.createElementNS(NS, 'g');
    gEl.setAttribute('class', 'booth booth--' + b.t);
    gEl.setAttribute('tabindex', '0');
    gEl.setAttribute('role', 'button');
    gEl.setAttribute('aria-label', b.id + ', ' + b.n.replace('&amp;', 'and') + ', ' + TIER[b.t]);
    gEl.setAttribute('data-cat', b.c);
    var rc = document.createElementNS(NS, 'rect');
    rc.setAttribute('x', b.x); rc.setAttribute('y', b.y); rc.setAttribute('width', b.w); rc.setAttribute('height', b.h); rc.setAttribute('rx', 3);
    var tx = document.createElementNS(NS, 'text');
    tx.setAttribute('x', b.x + b.w / 2); tx.setAttribute('y', b.y + b.h / 2 + 4);
    tx.textContent = b.t === 'p' ? b.n.replace('&amp;', '&').toUpperCase() : b.id;
    gEl.appendChild(rc); gEl.appendChild(tx);
    bg.appendChild(gEl);
    b.el = gEl;
    function show() { showBooth(b); }
    gEl.addEventListener('mouseenter', show);
    gEl.addEventListener('focus', show);
    gEl.addEventListener('click', show);
    gEl.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); show(); } });
  });
  var card = $('#booth-card');
  function showBooth(b) {
    B.forEach(function (o) { o.el.classList.toggle('is-on', o === b); });
    card.innerHTML = '<p class="mono booth-card__k">Booth ' + b.id + ' · ' + CATS[b.c] + '</p>' +
      '<h3 class="booth-card__n">' + b.n + '</h3><p class="booth-card__d">' + (b.d || CDESC[b.c]) + '</p>' +
      '<p class="booth-card__tier mono">' + TIER[b.t] + ' · ' + (b.w * b.h / 200).toFixed(0) + ' m²</p>';
    card.classList.remove('flash'); void card.offsetWidth; card.classList.add('flash');
  }
  var catsEl = $('#expo-cats');
  [['all', 'All exhibitors']].concat(Object.keys(CATS).map(function (k) { return [k, CATS[k]]; })).forEach(function (c) {
    var b = document.createElement('button');
    b.className = 'cat'; b.innerHTML = c[1]; b.setAttribute('aria-pressed', c[0] === 'all' ? 'true' : 'false');
    b.addEventListener('click', function () {
      $$('.cat', catsEl).forEach(function (o) { o.setAttribute('aria-pressed', o === b ? 'true' : 'false'); });
      B.forEach(function (o) {
        o.el.classList.toggle('is-muted', c[0] !== 'all' && o.c !== c[0]);
        o.el.classList.toggle('is-match', c[0] !== 'all' && o.c === c[0]);
      });
    });
    catsEl.appendChild(b);
  });

  /* ---------- fees toggle ---------- */
  $$('#fees tbody tr').forEach(function (tr) {
    var tds = tr.querySelectorAll('td');
    tds[0].setAttribute('data-c', '₹'); tds[1].setAttribute('data-c', '$');
  });
  $$('[data-period]').forEach(function (b) {
    if (b.id === 'fees') return;
    b.addEventListener('click', function () {
      var p = b.getAttribute('data-period');
      $$('button[data-period]').forEach(function (o) { var on = o === b; o.classList.toggle('is-on', on); o.setAttribute('aria-pressed', on); });
      $$('#fees td b').forEach(function (v) {
        v.classList.add('swap');
        setTimeout(function () { v.textContent = v.getAttribute(p === 'early' ? 'data-e' : 'data-l'); v.classList.remove('swap'); }, reduce ? 0 : 180);
      });
    });
  });

  /* ---------- map route ---------- */
  $$('.map__route').forEach(function (p) { p.style.setProperty('--len', Math.ceil(p.getTotalLength()) + 1); });

  /* ---------- reveal & triggers ---------- */
  var rvSel = '.sh, .about__lead, .about__fig, .week, .trk, .cfp > div, .spk, .ch, .arena-fig, .prog, .ws > *, .expo__map, .tour, .com__g, .fees > *, .sup, .map, .travel, .tier, .become, .contact > *';
  var rvEls = $$(rvSel);
  if (!reduce && 'IntersectionObserver' in window) {
    rvEls.forEach(function (el) { el.classList.add('rv'); });
    var ro = new IntersectionObserver(function (es) {
      es.forEach(function (en) {
        if (!en.isIntersecting) return;
        var el = en.target, sibs = Array.prototype.indexOf.call(el.parentNode.children, el);
        el.style.transitionDelay = Math.min(sibs, 6) * 70 + 'ms';
        el.classList.add('is-in');
        ro.unobserve(el);
        setTimeout(function () { el.classList.remove('rv', 'is-in'); el.style.transitionDelay = ''; }, 1400);
      });
    }, { rootMargin: '0px 0px -8% 0px' });
    rvEls.forEach(function (el) { ro.observe(el); });
  }
  function once(el, fn) {
    if (!('IntersectionObserver' in window)) { fn(); return; }
    var o = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { fn(); o.disconnect(); } }, { threshold: 0.25 });
    o.observe(el);
  }
  once($('.stats'), function () { $$('[data-count]').forEach(countUp); });
  once(g, drawGantt);
  once($('.map'), function () { $('.map').classList.add('is-drawn'); });
})();
