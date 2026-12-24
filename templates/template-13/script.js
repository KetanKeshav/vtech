/* Template 13 – Spectra */
(function () {
  'use strict';
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var capture = /[?&]capture\b/.test(location.search);
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* ---------- header ---------- */
  var hdr = $('.hdr');
  function onScroll() { hdr.classList.toggle('solid', window.scrollY > 40 || nav.classList.contains('open')); }
  var burger = $('#burger'), nav = $('#nav');
  function setNav(open) {
    nav.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    document.body.style.overflow = open ? 'hidden' : '';
    hdr.classList.toggle('menu-open', open);
    onScroll();
  }
  burger.addEventListener('click', function () { setNav(!nav.classList.contains('open')); });
  nav.addEventListener('click', function (e) { if (e.target.closest('a')) setNav(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && nav.classList.contains('open')) { setNav(false); burger.focus(); } });
  window.addEventListener('resize', function () { if (window.innerWidth > 1080 && nav.classList.contains('open')) setNav(false); });
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  /* active nav link */
  var links = $$('.nav ul a');
  if ('IntersectionObserver' in window) {
    var spy = new IntersectionObserver(function (ents) {
      ents.forEach(function (en) {
        if (!en.isIntersecting) return;
        links.forEach(function (a) { a.classList.toggle('is-active', a.getAttribute('href') === '#' + en.target.id); });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    links.forEach(function (a) { var s = $(a.getAttribute('href')); if (s) spy.observe(s); });
  }

  /* ---------- countdown ---------- */
  var cd = $('#countdown');
  if (cd) {
    var target = new Date(cd.getAttribute('data-target')).getTime();
    var u = {}; ['d', 'h', 'm', 's'].forEach(function (k) { u[k] = $('[data-u="' + k + '"]', cd); });
    var pad = function (n, l) { n = String(n); while (n.length < l) n = '0' + n; return n; };
    var tick = function () {
      var s = Math.max(0, Math.floor((target - Date.now()) / 1000));
      u.d.textContent = pad(Math.floor(s / 86400), 3);
      u.h.textContent = pad(Math.floor(s % 86400 / 3600), 2);
      u.m.textContent = pad(Math.floor(s % 3600 / 60), 2);
      u.s.textContent = pad(s % 60, 2);
    };
    tick(); setInterval(tick, 1000);
  }

  /* ---------- generative flow-field hero ---------- */
  var cv = $('#flow');
  if (cv && cv.getContext) {
    var ctx = cv.getContext('2d');
    var W = 0, H = 0, DPR = 1, parts = [], running = true, t = 0, mx = 0.7, my = 0.35;
    var hues = [258, 193, 152, 44, 339];
    var N = function () { return Math.round(Math.min(900, (W * H) / 1600)); };
    function size() {
      var r = cv.getBoundingClientRect();
      DPR = Math.min(window.devicePixelRatio || 1, 2);
      W = Math.max(1, Math.floor(r.width)); H = Math.max(1, Math.floor(r.height));
      cv.width = W * DPR; cv.height = H * DPR;
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
      ctx.clearRect(0, 0, W, H);
      parts = [];
      for (var i = 0, n = N(); i < n; i++) parts.push(spawn({}));
    }
    function spawn(p) {
      p.x = W * (0.25 + Math.random() * 0.85); p.y = Math.random() * H;
      p.life = 80 + Math.random() * 220; p.age = 0;
      var band = Math.floor((p.x / W) * hues.length) % hues.length;
      p.h = hues[Math.max(0, band)] + (Math.random() * 30 - 15);
      p.w = 0.6 + Math.random() * 1.4;
      return p;
    }
    function field(x, y) {
      var nx = x / W, ny = y / H;
      var a = Math.sin(nx * 3.1 + t * 0.0006) * 1.4 + Math.cos(ny * 4.3 - t * 0.0004) * 1.2 +
              Math.sin((nx + ny) * 6.0 + t * 0.0003) * 0.6;
      var dx = nx - mx, dy = ny - my, d = dx * dx + dy * dy;
      a += Math.atan2(dy, dx) * Math.exp(-d * 14) * 1.6;
      return a;
    }
    function frame() {
      t += 16;
      ctx.globalCompositeOperation = 'destination-out';
      ctx.fillStyle = 'rgba(0,0,0,0.035)';
      ctx.fillRect(0, 0, W, H);
      ctx.globalCompositeOperation = 'lighter';
      for (var i = 0; i < parts.length; i++) {
        var p = parts[i], a = field(p.x, p.y);
        var nx = p.x + Math.cos(a) * 2.1, ny = p.y + Math.sin(a) * 2.1;
        var k = p.age / p.life, alpha = Math.sin(k * Math.PI) * 0.34;
        ctx.strokeStyle = 'hsla(' + p.h + ',95%,62%,' + alpha.toFixed(3) + ')';
        ctx.lineWidth = p.w;
        ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(nx, ny); ctx.stroke();
        p.x = nx; p.y = ny; p.age++;
        if (p.age > p.life || p.x < -10 || p.x > W + 10 || p.y < -10 || p.y > H + 10) spawn(p);
      }
    }
    function loop() { if (running) frame(); requestAnimationFrame(loop); }
    size();
    var rt; window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(size, 200); });
    if (reduce || capture) {
      for (var f = 0; f < 260; f++) frame();
    } else {
      requestAnimationFrame(loop);
      if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { running = e[0].isIntersecting; }).observe(cv);
      document.addEventListener('visibilitychange', function () { running = !document.hidden; });
      $('.hero').addEventListener('pointermove', function (e) {
        var r = cv.getBoundingClientRect();
        mx = (e.clientX - r.left) / r.width; my = (e.clientY - r.top) / r.height;
      });
    }
  }

  /* ---------- timeline progress ---------- */
  var tl = $('#timeline');
  if (tl) {
    var now = Date.now(), items = $$('li', tl), lastPast = -1;
    items.forEach(function (li, i) {
      var d = new Date(li.getAttribute('data-date') + 'T23:59:00').getTime();
      if (d < now) { li.classList.add('is-past'); lastPast = i; }
    });
    if (items[lastPast + 1]) items[lastPast + 1].classList.add('is-next');
    tl.style.setProperty('--prog', ((lastPast + 1) / items.length * 100) + '%');
  }

  /* ---------- programme ---------- */
  var TYPES = {
    keynote: ['Keynote', '#ffffff'], papers: ['Technical Papers', '#7b5cff'], art: ['Art Gallery', '#ff4f8b'],
    etech: ['Emerging Tech', '#36d6ff'], rtl: ['Real-Time Live!', '#ffd25a'], prod: ['Production', '#ff8a3d'], courses: ['Courses', '#5dffb4']
  };
  var S = [
    [1, '08:30', '09:00', 'keynote', 'Welcome to LUMINA 2027', 'Dr. Nandini Kulkarni, Conference Chair', 'Hall A'],
    [1, '09:00', '10:15', 'keynote', 'Light You Can Hold: Holography for Everyday Displays', 'Dr. Ayaka Morimoto', 'Hall A'],
    [1, '10:45', '12:15', 'courses', 'Path Tracing in a Weekend – A Practical Introduction', 'T. Berglund, I. Sethi', 'Room 104'],
    [1, '10:45', '12:15', 'papers', 'Technical Papers Fast-Forward', 'All presenting authors', 'Hall B'],
    [1, '10:45', '12:15', 'prod', 'Building the Storm: VFX of “Monsoon Kingdom”', 'Tidepool Pictures', 'Hall C'],
    [1, '14:00', '15:30', 'papers', 'Neural Fields I: Faster, Smaller, Sharper', 'Session chair: M. Laurent', 'Hall B'],
    [1, '14:00', '17:30', 'courses', 'Gaussian Splatting from Capture to Engine', 'Kestrel Labs research team', 'Room 104'],
    [1, '14:00', '15:30', 'art', 'Art Papers: Machines That Draw Back', 'M. Okonkwo (chair)', 'Gallery Theatre'],
    [1, '16:00', '17:30', 'etech', 'Emerging Technologies – Opening Walkthrough', 'Dr. Jun Wei Tan', 'Hall 3 · ETech'],
    [1, '16:00', '17:30', 'papers', 'Light Transport & Sampling', 'Session chair: R. Varadarajan', 'Hall B'],
    [2, '09:00', '10:00', 'keynote', 'The Last Mile of Realism: Why Skin Is Still Hard', 'Prof. Rohan Varadarajan', 'Hall A'],
    [2, '10:30', '12:00', 'papers', 'Characters in Motion: Learned Controllers', 'Session chair: S. Hartmann', 'Hall B'],
    [2, '10:30', '12:00', 'prod', 'Ten Thousand Shots – Scaling a Feature Pipeline', 'Elena Strand, Northlight', 'Hall A'],
    [2, '10:30', '12:00', 'courses', 'Colour Science for Artists and Engineers', 'Dr. Anjali Menon', 'Room 104'],
    [2, '13:30', '15:00', 'papers', 'Geometry Processing & Remeshing', 'Session chair: T. Berglund', 'Hall B'],
    [2, '13:30', '15:00', 'art', 'Gallery Talks: Data as Material', 'Exhibiting artists', 'Gallery Theatre'],
    [2, '15:30', '17:00', 'etech', 'Haptics You Can Wear – Live Demos', 'Vantablue Optics, Orbis Immersive', 'Hall 3 · ETech'],
    [2, '15:30', '17:00', 'papers', 'Imaging & Computational Photography', 'Session chair: I. Sethi', 'Hall C'],
    [3, '09:00', '10:00', 'keynote', 'Rendering for the Eye, Not the Camera', 'Prof. Kwame Asante-Boateng', 'Hall A'],
    [3, '10:30', '12:00', 'papers', 'Diffusion for 3D Content Creation', 'Session chair: M. Laurent', 'Hall B'],
    [3, '10:30', '12:00', 'prod', 'Real-Time Virtual Production on a Budget', 'Polyfold Engine & partner studios', 'Hall C'],
    [3, '10:30', '12:00', 'etech', 'Light-Field Displays: Hands-On Hour', 'Vantablue Optics', 'Hall 3 · ETech'],
    [3, '13:30', '15:00', 'keynote', 'Splats, Fields and Meshes: A Unified Theory', 'Dr. Mireille Laurent', 'Hall A'],
    [3, '13:30', '17:00', 'courses', 'Shipping Neural Rendering in Production', 'Halcyon Compute engineers', 'Room 104'],
    [3, '15:30', '17:00', 'papers', 'Fluids, Cloth & Destruction', 'Session chair: D. Costa', 'Hall B'],
    [3, '15:30', '17:00', 'art', 'Art Gallery Jury Prize Presentations', 'Jury panel', 'Gallery Theatre'],
    [4, '09:00', '10:00', 'keynote', 'Making Monsoons: Weather as a Character', 'Sanjana Pillai', 'Hall A'],
    [4, '10:30', '12:00', 'papers', 'VR, AR & Perception', 'Session chair: K. Asante-Boateng', 'Hall B'],
    [4, '10:30', '12:00', 'prod', 'The Look of “Paper Moons”: Stylised Rendering at Scale', 'Quill & Pixel', 'Hall C'],
    [4, '13:30', '15:00', 'keynote', 'Play Is the Interface', 'Prof. Henrik Aaltonen', 'Hall A'],
    [4, '13:30', '15:00', 'courses', 'Procedural Worlds with Node Graphs', 'Meridian Render', 'Room 104'],
    [4, '15:30', '17:00', 'papers', 'Digital Humans & Faces', 'Session chair: P. Raman', 'Hall B'],
    [4, '18:00', '20:00', 'rtl', 'Real-Time Live! – The Showcase', 'Nine live demos · audience vote', 'Hall A'],
    [5, '09:00', '10:30', 'papers', 'Fabrication & Computational Design', 'Session chair: A. Menon', 'Hall B'],
    [5, '09:00', '10:30', 'etech', 'ETech Best-in-Show Encore', 'Award finalists', 'Hall 3 · ETech'],
    [5, '11:00', '12:30', 'papers', 'Best Paper Session', 'Award recipients', 'Hall A'],
    [5, '11:00', '12:30', 'art', 'Closing Gallery Walk', 'M. Okonkwo', 'Art Gallery'],
    [5, '14:00', '15:00', 'keynote', 'After the Headset: Spatial Computing in Public Space', 'Dr. Lucía Ferrán', 'Hall A'],
    [5, '15:00', '15:30', 'keynote', 'Awards & Closing – See You at LUMINA 2028', 'Conference Committee', 'Hall A']
  ];
  var KEY = 'lumina27-my-schedule';
  var saved = {};
  try { saved = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { saved = {}; }
  var state = { day: 1, type: 'all', q: '', mine: false };
  var sched = $('#sched'), empty = $('#empty'), count = $('#mineCount');
  var starSvg = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>';
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function idOf(s) { return s[0] + '-' + s[1] + '-' + s[4].slice(0, 18); }
  function updateCount() { count.textContent = Object.keys(saved).length; }
  function render() {
    var q = state.q.toLowerCase();
    var list = S.filter(function (s) {
      if (!state.mine && s[0] !== state.day) return false;
      if (state.mine && !saved[idOf(s)]) return false;
      if (state.type !== 'all' && s[3] !== state.type) return false;
      if (q && (s[4] + ' ' + s[5] + ' ' + s[6] + ' ' + TYPES[s[3]][0]).toLowerCase().indexOf(q) === -1) return false;
      return true;
    });
    var groups = {}, order = [];
    list.forEach(function (s) {
      var k = (state.mine ? s[0] + '|' : '') + s[1];
      if (!groups[k]) { groups[k] = []; order.push(k); }
      groups[k].push(s);
    });
    var dayNames = ['', 'Mon 09', 'Tue 10', 'Wed 11', 'Thu 12', 'Fri 13'];
    sched.innerHTML = order.map(function (k) {
      var g = groups[k], f = g[0];
      return '<div class="slot"><p class="slot__time">' + (state.mine ? '<small style="display:block;margin:0 0 4px">' + dayNames[f[0]] + ' Aug</small>' : '') + f[1] + '<small>– ' + f[2] + '</small></p><div class="slot__list">' +
        g.map(function (s, i) {
          var id = idOf(s), on = !!saved[id], ty = TYPES[s[3]];
          return '<article class="ses' + (s[3] === 'keynote' ? ' ses--keynote' : '') + '" style="--c:' + ty[1] + ';animation-delay:' + (i * 40) + 'ms">' +
            '<p class="ses__type">' + ty[0] + '</p><h3>' + esc(s[4]) + '</h3><p class="ses__who">' + esc(s[5]) + '</p>' +
            '<p class="ses__room">◉ ' + esc(s[6]) + '</p>' +
            '<button class="star" data-id="' + esc(id) + '" aria-pressed="' + on + '" aria-label="' + (on ? 'Remove from' : 'Add to') + ' My Schedule: ' + esc(s[4]) + '">' + starSvg + '</button></article>';
        }).join('') + '</div></div>';
    }).join('');
    empty.hidden = list.length > 0;
    if (!list.length && state.mine) empty.textContent = 'Your schedule is empty – tap the star on any session to save it here.';
    else empty.textContent = 'No sessions match. Try another filter, or clear your search.';
  }
  sched.addEventListener('click', function (e) {
    var b = e.target.closest('.star'); if (!b) return;
    var id = b.getAttribute('data-id');
    if (saved[id]) delete saved[id]; else saved[id] = 1;
    try { localStorage.setItem(KEY, JSON.stringify(saved)); } catch (err) { /* storage unavailable */ }
    var on = !!saved[id];
    b.setAttribute('aria-pressed', on); b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop');
    b.setAttribute('aria-label', b.getAttribute('aria-label').replace(on ? 'Add to' : 'Remove from', on ? 'Remove from' : 'Add to'));
    updateCount();
    if (state.mine && !on) render();
  });
  var dayTabs = $$('#days [role="tab"]');
  function selDay(tab) {
    dayTabs.forEach(function (t) { var on = t === tab; t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1; });
    state.day = +tab.getAttribute('data-day');
    if (state.mine) { state.mine = false; mine.setAttribute('aria-pressed', 'false'); }
    render();
  }
  dayTabs.forEach(function (t, i) {
    t.addEventListener('click', function () { selDay(t); });
    t.addEventListener('keydown', function (e) {
      var n = e.key === 'ArrowRight' ? dayTabs[(i + 1) % dayTabs.length] : e.key === 'ArrowLeft' ? dayTabs[(i - 1 + dayTabs.length) % dayTabs.length] : null;
      if (n) { e.preventDefault(); selDay(n); n.focus(); }
    });
  });
  $$('#chips .chip').forEach(function (c) {
    c.addEventListener('click', function () {
      $$('#chips .chip').forEach(function (o) { o.classList.toggle('is-on', o === c); o.setAttribute('aria-pressed', o === c); });
      state.type = c.getAttribute('data-type'); render();
    });
  });
  var qi = $('#q'), qt;
  qi.addEventListener('input', function () { clearTimeout(qt); qt = setTimeout(function () { state.q = qi.value.trim(); render(); }, 120); });
  var mine = $('#mine');
  mine.addEventListener('click', function () {
    state.mine = !state.mine; mine.setAttribute('aria-pressed', state.mine);
    dayTabs.forEach(function (t) { t.setAttribute('aria-selected', !state.mine && +t.getAttribute('data-day') === state.day); });
    render();
  });
  updateCount(); render();

  /* ---------- passes: currency + rate ---------- */
  var pstate = { cur: 'inr', rate: 'early' };
  function fmt(n, cur) {
    if (cur === 'usd') return '$' + n.toLocaleString('en-US');
    return '₹' + n.toLocaleString('en-IN');
  }
  function paint(animate) {
    $$('.pass__prices').forEach(function (ul) {
      var data = JSON.parse(ul.getAttribute('data-prices'));
      var vals = data[pstate.cur][pstate.rate];
      $$('b', ul).forEach(function (b, i) {
        if (animate && !reduce) { b.classList.add('flip'); setTimeout(function () { b.textContent = fmt(vals[i], pstate.cur); b.classList.remove('flip'); }, 180); }
        else b.textContent = fmt(vals[i], pstate.cur);
      });
    });
  }
  $$('.seg button').forEach(function (b) {
    b.addEventListener('click', function () {
      var grp = b.hasAttribute('data-cur') ? 'cur' : 'rate';
      $$('.seg button[data-' + grp + ']').forEach(function (o) { o.classList.toggle('is-on', o === b); o.setAttribute('aria-pressed', o === b); });
      pstate[grp] = b.getAttribute('data-' + grp); paint(true);
    });
  });
  paint(false);

  /* ---------- exhibition floor hover ---------- */
  function hot(id, on) {
    $$('[data-booth="' + id + '"]').forEach(function (el) { el.classList.toggle('is-hot', on); });
  }
  $$('#exList li, .booth').forEach(function (el) {
    var id = el.getAttribute('data-booth');
    el.addEventListener('mouseenter', function () { hot(id, true); });
    el.addEventListener('mouseleave', function () { hot(id, false); });
  });
  var bi = 0, booths = ['A1', 'C1', 'B1', 'A2', 'C2', 'B2'], autoT;
  function auto() { booths.forEach(function (b) { hot(b, false); }); hot(booths[bi++ % booths.length], true); }
  if (!reduce) { auto(); autoT = setInterval(auto, 2200); $('.exhib').addEventListener('mouseenter', function () { clearInterval(autoT); booths.forEach(function (b) { hot(b, false); }); }); }

  /* ---------- reveal ---------- */
  var rv = $$('.reveal, .map');
  if (reduce || capture || !('IntersectionObserver' in window)) {
    rv.forEach(function (el) { el.classList.add('in'); });
  } else {
    var io = new IntersectionObserver(function (ents) {
      ents.forEach(function (en) {
        if (!en.isIntersecting) return;
        var el = en.target, sib = el.parentElement ? $$(':scope > .reveal', el.parentElement) : [];
        var idx = sib.indexOf(el);
        el.style.setProperty('--d', Math.min(Math.max(idx, 0), 6) * 0.07 + 's');
        el.classList.add('in'); io.unobserve(el);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    rv.forEach(function (el) { io.observe(el); });
  }
})();
