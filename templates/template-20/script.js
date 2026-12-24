/* Template 20 – Cipher */
(function () {
  'use strict';
  var root = document.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var store = {
    get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };

  /* ---------- theme ---------- */
  var themeBtn = $('#themeBtn');
  function applyTheme(t) {
    root.setAttribute('data-theme', t);
    themeBtn.setAttribute('aria-label', t === 'dark' ? 'Switch to light theme' : 'Switch to dark theme');
    themeBtn.setAttribute('aria-pressed', t === 'dark' ? 'true' : 'false');
  }
  applyTheme(root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light');
  themeBtn.addEventListener('click', function () {
    var t = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    applyTheme(t); store.set('trustsys-theme', t);
  });

  /* ---------- header / nav ---------- */
  var hdr = $('.hdr');
  var onScroll = function () { hdr.classList.toggle('is-solid', window.scrollY > 10); };
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();
  var burger = $('#burger'), nav = $('#nav');
  function setMenu(open) {
    if (open) root.style.setProperty('--navtop', Math.max(0, hdr.getBoundingClientRect().bottom) + 'px');
    nav.classList.toggle('is-open', open);
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    document.body.style.overflow = open ? 'hidden' : '';
  }
  burger.addEventListener('click', function () { setMenu(!nav.classList.contains('is-open')); });
  $$('a', nav).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });

  var links = $$('a[href^="#"]:not(.btn)', nav);
  if ('IntersectionObserver' in window) {
    var nio = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) links.forEach(function (a) { a.classList.toggle('is-act', a.getAttribute('href') === '#' + e.target.id); });
      });
    }, { rootMargin: '-40% 0px -55% 0px' });
    links.forEach(function (a) { var s = document.getElementById(a.getAttribute('href').slice(1)); if (s) nio.observe(s); });
  }

  /* ---------- reveal ---------- */
  var rvTargets = $$('.cyc, .areas li, .badge, .kn__c, .aw__c, .attend article, .card');
  rvTargets.forEach(function (el, i) { el.classList.add('rv'); el.style.transitionDelay = (i % 3) * 70 + 'ms'; });
  if ('IntersectionObserver' in window && !reduce) {
    var rio = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); rio.unobserve(e.target); } });
    }, { threshold: 0.1 });
    rvTargets.concat($$('.badges')).forEach(function (el) { rio.observe(el); });
  } else { rvTargets.concat($$('.badges')).forEach(function (el) { el.classList.add('in'); }); }

  /* ---------- countdown ---------- */
  var cd = $('#cd');
  if (cd) {
    var target = new Date(cd.getAttribute('data-target')).getTime(), u = {};
    $$('[data-u]', cd).forEach(function (b) { u[b.getAttribute('data-u')] = b; });
    var p2 = function (n) { return n < 10 ? '0' + n : String(n); };
    var tick = function () {
      var d = Math.max(0, target - Date.now());
      u.d.textContent = p2(Math.floor(d / 864e5)); u.h.textContent = p2(Math.floor(d / 36e5) % 24);
      u.m.textContent = p2(Math.floor(d / 6e4) % 60); u.s.textContent = p2(Math.floor(d / 1e3) % 60);
    };
    tick(); setInterval(tick, 1000);
  }

  /* ---------- hex decrypt figure ---------- */
  var hex = $('#hex'), plainEl = $('#plain'), bar = $('#figBar'), state = $('#figState');
  if (hex) {
    var N = 128, cells = [], H = '0123456789abcdef';
    var rb = function () { return H[Math.random() * 16 | 0] + H[Math.random() * 16 | 0]; };
    var frag = document.createDocumentFragment();
    for (var i = 0; i < N; i++) { var s = document.createElement('span'); s.textContent = rb(); frag.appendChild(s); cells.push(s); }
    hex.appendChild(frag);
    var MSG = 'TRUSTSYS 2027 / BENGALURU / 23–26.11.2027';
    var msgHex = []; for (var j = 0; j < MSG.length; j++) msgHex.push(('0' + (MSG.charCodeAt(j) & 255).toString(16)).slice(-2));
    var run = function () {
      var step = 0, total = MSG.length;
      state.textContent = 'decrypting…'; state.classList.remove('ok');
      cells.forEach(function (c) { c.className = ''; });
      var iv = setInterval(function () {
        for (var k = 0; k < 10; k++) { var c = cells[Math.random() * N | 0]; if (!c.className) c.textContent = rb(); }
        if (step < total) {
          var idx = 16 + step * 2; if (cells[idx]) { cells[idx].textContent = msgHex[step]; cells[idx].className = 'k'; }
          if (cells[idx + 1]) { cells[idx + 1].className = 'h'; }
          step++;
          plainEl.textContent = MSG.slice(0, step);
          bar.style.width = (step / total * 100) + '%';
        } else {
          clearInterval(iv); state.textContent = 'tag ✓ verified'; state.classList.add('ok');
          setTimeout(run, 6000);
        }
      }, 90);
    };
    if (reduce) { plainEl.textContent = MSG; bar.style.width = '100%'; state.textContent = 'tag ✓ verified'; state.classList.add('ok'); }
    else run();
  }

  /* ---------- gantt + cycle status ---------- */
  var gantt = $('#gantt');
  var now = Date.now();
  var start = new Date('2026-12-01').getTime(), end = new Date('2027-12-01').getTime();
  var pct = function (d) { return Math.max(0, Math.min(100, (new Date(d).getTime() - start) / (end - start) * 100)); };
  if (gantt) {
    var months = ['Dec', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov'];
    $('.gantt__months', gantt).innerHTML = '<span>Cycle</span>' + months.map(function (m) { return '<span>' + m + '</span>'; }).join('');
    var CY = [
      ['A', '2026-12-01', '2027-01-15', '2027-03-22', '2027-03-26', '2027-04-09', '2027-05-14'],
      ['B', '2027-02-15', '2027-04-14', '2027-06-21', '2027-06-25', '2027-07-09', '2027-08-13'],
      ['C', '2027-05-10', '2027-07-07', '2027-09-13', '2027-09-17', '2027-10-01', '2027-10-29'],
      ['Event', '2027-11-23', '2027-11-23', null, null, null, '2027-11-27']
    ];
    $('.gantt__rows', gantt).innerHTML = CY.map(function (c, i) {
      var h = '<div class="g-row"><b>' + c[0] + '</b><div class="g-track">';
      h += '<span class="g-bar" style="left:' + pct(c[1]) + '%;width:' + (pct(c[6]) - pct(c[1])) + '%;animation-delay:' + i * 150 + 'ms"></span>';
      if (c[3]) {
        h += '<span class="g-seg" style="left:' + pct(c[3]) + '%;width:' + (pct(c[4]) - pct(c[3])) + '%"></span>';
        h += '<span class="g-pt g-pt--s" style="left:' + pct(c[2]) + '%" title="Submission"></span>';
        h += '<span class="g-pt g-pt--n" style="left:' + pct(c[5]) + '%" title="Notification"></span>';
        h += '<span class="g-pt" style="left:' + pct(c[6]) + '%" title="Camera-ready"></span>';
      } else {
        h += '<span class="g-seg" style="left:' + pct(c[1]) + '%;width:' + (pct(c[6]) - pct(c[1])) + '%"></span>';
      }
      return h + '</div></div>';
    }).join('');
    var today = $('.gantt__today', gantt);
    var placeToday = function () {
      var track = $('.g-track', gantt);
      var off = track.getBoundingClientRect().left - gantt.getBoundingClientRect().left + gantt.scrollLeft;
      today.style.left = (off + track.offsetWidth * pct(now) / 100) + 'px';
      today.style.display = now < start || now > end ? 'none' : '';
    };
    placeToday(); window.addEventListener('resize', placeToday);
  }
  var firstOpen = true;
  $$('.cyc').forEach(function (c) {
    var sub = new Date(c.getAttribute('data-sub') + 'T23:59:59-12:00').getTime();
    var notif = new Date(c.getAttribute('data-notif')).getTime();
    var pill = $('.pill', c), txt = 'Upcoming', cls = '';
    if (now <= sub && firstOpen) { txt = 'Open'; cls = 'open'; firstOpen = false; c.classList.add('is-open'); }
    else if (now > sub && now < notif) { txt = 'In review'; cls = 'review'; }
    else if (now >= notif) { txt = 'Decided'; }
    pill.textContent = txt; if (cls) pill.classList.add(cls);
  });

  /* ---------- identicons ---------- */
  function hash(str) { var h = 2166136261; for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  $$('[data-ident]').forEach(function (el) {
    var name = el.getAttribute('data-ident'), h = hash(name), h2 = hash(name + '#'), out = '';
    var cell = 100 / 5;
    for (var y = 0; y < 5; y++) for (var x = 0; x < 3; x++) {
      var i5 = y * 3 + x, bit = ((h >> i5) & 1) || (((h2 >> (i5 + 3)) & 3) === 0);
      if (!bit) continue;
      var acc = ((hash(name + i5) & 7) === 0);
      var fill = acc ? 'var(--accent)' : 'var(--ink)';
      out += '<rect x="' + x * cell + '" y="' + y * cell + '" width="' + cell + '" height="' + cell + '" fill="' + fill + '"/>';
      if (x < 2) out += '<rect x="' + (4 - x) * cell + '" y="' + y * cell + '" width="' + cell + '" height="' + cell + '" fill="' + fill + '"/>';
    }
    el.innerHTML = '<svg viewBox="0 0 100 100" role="img" aria-label="Identicon for ' + esc(name) + '" shape-rendering="crispEdges">' + out + '</svg>';
  });

  /* ---------- accepted papers ---------- */
  var AREAS = { sys: 'Systems', sw: 'Software', cry: 'Crypto', net: 'Network', hw: 'Hardware', ml: 'ML security', priv: 'Privacy', web: 'Web & mobile', hci: 'Usable security' };
  var P = [
    ['Ghostwrite: Recovering Keystrokes from Laptop Power Rails Through USB-C Chargers', 'S. Rao, M. Lindgren, A. Bhattacharya, J. Oduya', 'hw', 1, 'AFR'],
    ['SoK: Fifteen Years of Kernel Exploit Mitigations, Measured', 'H. Nakamura, R. D’Souza, E. Varga', 'sys', 1, 'AF'],
    ['Who Holds the Keys? A Longitudinal Study of Passkey Recovery Flows', 'F. Haddad, L. Chen, P. Iyer', 'hci', 1, 'A'],
    ['Splinter: Grammar-Aware Fuzzing of Network Protocol Parsers at Line Rate', 'K. Osei, T. Brandt, N. Rao', 'sw', 0, 'AFR'],
    ['Lattice Leaks: Timing Side Channels in Three Post-Quantum TLS Stacks', 'M. Okonkwo, J. Park, D. Ilyas', 'cry', 0, 'AF'],
    ['Poisoned Wells: Backdooring Code LLMs Through Package Documentation', 'A. Ferreira, Y. Tan, S. Kulkarni', 'ml', 0, 'AF'],
    ['Tracking the Trackers in India’s UPI App Ecosystem', 'R. Menon, P. Ghosh, L. Fischer', 'web', 0, 'A'],
    ['CapGuard: Hardware Capabilities for Legacy C Without Recompilation', 'E. Novak, B. Sharma, C. Hughes', 'sys', 0, 'AFR'],
    ['Differentially Private Telemetry That Engineers Actually Use', 'J. Morales, A. Rao, K. Lee', 'priv', 0, 'AF'],
    ['BGP Ghosts: Measuring Route Leaks That Never Reach Collectors', 'T. Achebe, W. Zhang, M. Kovač', 'net', 0, 'A'],
    ['Agents Behaving Badly: Prompt Injection Against Tool-Using LLMs in the Wild', 'P. Venkat, S. Müller, D. Ortiz', 'ml', 0, 'AF'],
    ['Rowhammer on the Edge: Bit Flips in LPDDR5 Mobile Memory', 'Y. Sato, F. Rossi, N. Das', 'hw', 0, 'AFR'],
    ['Warning Fatigue Revisited: A Field Study With 40,000 Browser Users', 'L. Andersson, M. Pillai, J. Wu', 'hci', 0, ''],
    ['Proof-Carrying Firmware Updates for Low-Power IoT Devices', 'G. Mendes, R. Iyer, H. Klein', 'web', 0, 'AF'],
    ['Mix-and-Match: Practical Anonymous Messaging for 10 Million Users', 'D. Abara, S. Chen, V. Joshi', 'priv', 0, 'AFR'],
    ['Formally Verified Parsing for X.509 Certificate Chains', 'B. Laurent, A. Krishnan, O. Weiss', 'cry', 0, 'AFR'],
    ['Container Escapes Through eBPF Verifier Confusion', 'J. Kim, R. Bose, T. Lindqvist', 'sys', 0, 'AF'],
    ['Censorship by Throttling: Detecting Bandwidth Interference at Scale', 'N. Ahmadi, P. Rao, C. Duarte', 'net', 0, 'A'],
    ['Membership Inference Against Diffusion Models With 100 Queries', 'H. Liu, A. Mensah, R. Gupta', 'ml', 0, 'AF'],
    ['Supply-Chain Typosquatting Across Nine Package Registries', 'S. Brennan, I. Qureshi, M. Sato', 'sw', 0, 'AFR'],
    ['Security Advice for Gig Workers: Interviews in Four Cities', 'A. Nair, B. Owusu, K. Schmidt', 'hci', 0, ''],
    ['Cache Timing Without Timers in WebAssembly Sandboxes', 'F. Dubois, R. Rao, Y. Cohen', 'web', 0, 'AF'],
    ['Threshold Signatures for Certificate Authorities, Deployed', 'O. Petrov, S. Iyer, J. Allen', 'cry', 0, 'A'],
    ['Fault Injection on Automotive Secure Boot With a $40 Glitcher', 'M. Weber, D. Reddy, L. Costa', 'hw', 0, 'AFR']
  ];
  var pList = $('#pList'), pSearch = $('#pSearch'), pArea = $('#pArea'), pDist = $('#pDist'), pCount = $('#pCount');
  Object.keys(AREAS).forEach(function (k) { var o = document.createElement('option'); o.value = k; o.textContent = AREAS[k]; pArea.appendChild(o); });
  var BADGE = { A: ['Available', 'a'], F: ['Functional', 'f'], R: ['Reproduced', 'r'] };
  function hl(text, q) {
    var t = esc(text); if (!q) return t;
    var qi = text.toLowerCase().indexOf(q); if (qi < 0) return t;
    return esc(text.slice(0, qi)) + '<mark>' + esc(text.slice(qi, qi + q.length)) + '</mark>' + esc(text.slice(qi + q.length));
  }
  function renderPapers() {
    var q = pSearch.value.trim().toLowerCase(), a = pArea.value, d = pDist.checked;
    var rows = P.filter(function (p) {
      return (!q || p[0].toLowerCase().indexOf(q) > -1 || p[1].toLowerCase().indexOf(q) > -1) && (!a || p[2] === a) && (!d || p[3]);
    });
    pCount.innerHTML = '<b>' + rows.length + '</b> of ' + P.length + ' papers' + (q ? ' matching “' + esc(q) + '”' : '');
    if (!rows.length) { pList.innerHTML = '<li class="plist__empty">No papers match. Try a broader search.</li>'; return; }
    pList.innerHTML = rows.map(function (p, i) {
      var tags = '<span class="tag tag--area">' + AREAS[p[2]] + '</span>';
      if (p[3]) tags += '<span class="tag tag--dist">Distinguished</span>';
      var got = p[4].split('').map(function (b) { return BADGE[b][0]; });
      tags += '<span class="ab" title="' + (got.length ? 'Artifact badges: ' + got.join(', ') : 'No artifact submitted') + '">' + ['A', 'F', 'R'].map(function (b) { return '<i' + (p[4].indexOf(b) > -1 ? ' class="on"' : '') + '>' + b + '</i>'; }).join('') + '</span>';
      return '<li class="pp" style="animation-delay:' + Math.min(i, 10) * 25 + 'ms"><span class="pp__n">#' + ('00' + (P.indexOf(p) + 1)).slice(-3) + '</span><div><p class="pp__t">' + hl(p[0], q) + '</p><p class="pp__a">' + hl(p[1], q) + '</p></div><div class="pp__m">' + tags + '</div></li>';
    }).join('');
  }
  pSearch.addEventListener('input', renderPapers);
  pArea.addEventListener('change', renderPapers);
  pDist.addEventListener('change', renderPapers);
  document.addEventListener('keydown', function (e) {
    if (e.key === '/' && document.activeElement.tagName !== 'INPUT' && document.activeElement.tagName !== 'TEXTAREA') { e.preventDefault(); pSearch.focus(); }
  });
  renderPapers();

  /* ---------- programme ---------- */
  var S = function (k, t, m, a, type) { return { k: k, t: t, m: m, a: a || '', type: type || '' }; };
  var DAYS = [
    { d: 'Tue 23 Nov', l: 'Workshops', slots: [
      ['08:00', '09:00', [S('Registration', 'Badge pick-up and breakfast', 'Foyer', '', 'brk')]],
      ['09:00', '12:30', [S('Workshop', 'SAFEML – Secure & Accountable ML', 'Hall C', 'ml'), S('Workshop', 'PQ-MIG – Post-Quantum Migration', 'Room 2', 'cry'), S('Workshop', 'FUZZWK – Fuzzing Workshop', 'Room 3', 'sw')]],
      ['13:30', '17:00', [S('Workshop', 'HWSEC – Hardware Support for Security', 'Room 4', 'hw'), S('Workshop', 'USEC-IN – Usable Security in the Global South', 'Room 5', 'hci'), S('Workshop', 'PETS-IN – Privacy for Public Infrastructure', 'Room 7', 'priv')]],
      ['17:30', '19:00', [S('Mentoring', 'Doctoral symposium posters', 'Room 8', 'hci')]]
    ]},
    { d: 'Wed 24 Nov', l: 'Day 1', slots: [
      ['08:30', '09:00', [S('Opening', 'Welcome and distinguished paper awards', 'Main Hall', '', 'plen')]],
      ['09:00', '10:00', [S('Keynote', 'Memory safety at national scale', 'Rukmini Sastry · Main Hall', '', 'plen')]],
      ['10:30', '12:00', [S('Track A', 'Kernel & hypervisor security', '4 papers · Chair: E. Novak', 'sys'), S('Track B', 'Side channels I', '4 papers · Chair: Y. Sato', 'hw'), S('Track C', 'Attacks on LLM agents', '4 papers · Chair: P. Venkat', 'ml')]],
      ['13:30', '15:00', [S('Track A', 'Fuzzing & program analysis', '4 papers', 'sw'), S('Track B', 'Post-quantum cryptography', '4 papers', 'cry'), S('Track C', 'Web tracking & measurement', '4 papers', 'web')]],
      ['15:00', '15:30', [S('Break', 'Coffee and artifact demos', 'Foyer', '', 'brk')]],
      ['16:30', '17:30', [S('Keynote', 'The side channel is the system', 'Tobias Engström · Main Hall', '', 'plen')]],
      ['18:30', '21:00', [S('Social', 'Poster reception', 'Garden Terrace', '', 'brk')]]
    ]},
    { d: 'Thu 25 Nov', l: 'Day 2', slots: [
      ['09:00', '10:00', [S('Keynote', 'Security for people who cannot afford to be breached', 'Adaeze Okafor · Main Hall', '', 'plen')]],
      ['10:30', '12:00', [S('Track A', 'Network & routing security', '4 papers', 'net'), S('Track B', 'Privacy-preserving systems', '4 papers', 'priv'), S('Track C', 'Data poisoning & backdoors', '4 papers', 'ml')]],
      ['13:30', '15:00', [S('Track A', 'Trusted execution', '4 papers', 'sys'), S('Track B', 'Authentication & passkeys', '4 papers', 'hci'), S('Track C', 'Mobile & app ecosystems', '4 papers', 'web')]],
      ['15:30', '16:15', [S('Panel', 'Disclosure norms in the age of AI-found bugs', 'Main Hall', '', 'plen')]],
      ['16:30', '17:30', [S('Keynote', 'Post-quantum in production', 'Kenji Morimoto · Main Hall', '', 'plen')]],
      ['19:30', '22:30', [S('Social', 'Symposium dinner', 'Palace Grounds', '', 'brk')]]
    ]},
    { d: 'Fri 26 Nov', l: 'Day 3', slots: [
      ['09:00', '10:00', [S('Keynote', 'Agents with root: securing LLM systems that act', 'Priya Venkataraman · Main Hall', '', 'plen')]],
      ['10:30', '12:00', [S('Track A', 'Supply chain security', '4 papers', 'sw'), S('Track B', 'Side channels II', '4 papers', 'hw'), S('Track C', 'Anonymity & censorship', '4 papers', 'net')]],
      ['13:30', '15:00', [S('Track A', 'Applied cryptography', '4 papers', 'cry'), S('Track B', 'Human factors', '4 papers', 'hci'), S('Track C', 'IoT & automotive', '4 papers', 'web')]],
      ['15:30', '16:30', [S('Keynote', 'Proofs that ship', 'Mateo Alvarez-Ruiz · Main Hall', '', 'plen')]],
      ['16:30', '17:00', [S('Closing', 'Test-of-Time award and closing remarks', 'Main Hall', '', 'plen')]]
    ]}
  ];
  var pgDays = $('#pgDays'), pgChips = $('#pgChips'), pgList = $('#pgList'), pgMine = $('#pgMine'), pgMineN = $('#pgMineN');
  var cur = 1, filt = {}, mine = false, starred = {};
  try { starred = JSON.parse(store.get('trustsys-agenda') || '{}') || {}; } catch (e) { starred = {}; }
  DAYS.forEach(function (d, i) {
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'pg__day'; b.setAttribute('role', 'tab'); b.id = 'pgd-' + i;
    b.innerHTML = '<b>' + d.d + '</b><span>' + d.l + '</span>';
    b.addEventListener('click', function () { cur = i; drawDays(); renderProg(); });
    b.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { cur = (i + (e.key === 'ArrowRight' ? 1 : -1) + DAYS.length) % DAYS.length; drawDays(); renderProg(); pgDays.children[cur].focus(); }
    });
    pgDays.appendChild(b);
  });
  function drawDays() { $$('.pg__day', pgDays).forEach(function (b, i) { b.setAttribute('aria-selected', i === cur ? 'true' : 'false'); b.setAttribute('tabindex', i === cur ? '0' : '-1'); }); }
  var allBtn = document.createElement('button');
  allBtn.type = 'button'; allBtn.className = 'chip'; allBtn.textContent = 'All areas'; allBtn.setAttribute('aria-pressed', 'true');
  allBtn.addEventListener('click', function () { filt = {}; drawChips(); renderProg(); });
  pgChips.appendChild(allBtn);
  Object.keys(AREAS).forEach(function (k) {
    var c = document.createElement('button');
    c.type = 'button'; c.className = 'chip'; c.textContent = AREAS[k]; c.setAttribute('data-k', k); c.setAttribute('aria-pressed', 'false');
    c.addEventListener('click', function () { if (filt[k]) delete filt[k]; else filt[k] = 1; drawChips(); renderProg(); });
    pgChips.appendChild(c);
  });
  function drawChips() {
    var any = Object.keys(filt).length > 0;
    allBtn.setAttribute('aria-pressed', any ? 'false' : 'true');
    $$('.chip[data-k]', pgChips).forEach(function (c) { c.setAttribute('aria-pressed', filt[c.getAttribute('data-k')] ? 'true' : 'false'); });
  }
  function countMine() { var n = Object.keys(starred).length; pgMineN.textContent = n; }
  function renderProg() {
    pgList.setAttribute('aria-labelledby', 'pgd-' + cur);
    var any = Object.keys(filt).length > 0, html = '';
    DAYS[cur].slots.forEach(function (sl, si) {
      var items = sl[2].map(function (s, j) { return { s: s, id: cur + '-' + si + '-' + j }; });
      if (mine) items = items.filter(function (it) { return starred[it.id]; });
      if (any) items = items.filter(function (it) { return !it.s.a || filt[it.s.a]; });
      if (!items.length) return;
      html += '<div class="slot"><p class="slot__t">' + sl[0] + '<small>– ' + sl[1] + '</small></p><div class="slot__s" style="--n:' + items.length + '">';
      items.forEach(function (it) {
        var s = it.s, on = !!starred[it.id];
        html += '<article class="ses' + (s.type ? ' ses--' + s.type : '') + '"><p class="ses__k">' + s.k + (s.a ? ' · ' + AREAS[s.a] : '') + '</p><h3>' + esc(s.t) + '</h3><p class="ses__m">' + esc(s.m) + '</p>' +
          (s.type === 'brk' ? '' : '<button type="button" class="star" data-id="' + it.id + '" aria-pressed="' + on + '" aria-label="' + (on ? 'Remove from' : 'Add to') + ' my agenda: ' + esc(s.t) + '">' + (on ? '★' : '☆') + '</button>') + '</article>';
      });
      html += '</div></div>';
    });
    pgList.innerHTML = html || '<p class="pg__empty">' + (mine ? 'Nothing starred on this day yet. Tap ☆ on a session to add it.' : 'No sessions match these filters.') + '</p>';
  }
  pgList.addEventListener('click', function (e) {
    var b = e.target.closest('.star'); if (!b) return;
    var id = b.getAttribute('data-id');
    if (starred[id]) delete starred[id]; else starred[id] = 1;
    store.set('trustsys-agenda', JSON.stringify(starred));
    countMine(); renderProg();
    var nb = pgList.querySelector('.star[data-id="' + id + '"]'); if (nb) nb.focus();
  });
  pgMine.addEventListener('click', function () { mine = !mine; pgMine.setAttribute('aria-pressed', mine ? 'true' : 'false'); renderProg(); });
  drawDays(); countMine(); renderProg();

  /* ---------- fees ---------- */
  var heads = ['Symposium', 'With workshops', 'Workshops'];
  $$('.fees__t tbody tr').forEach(function (tr) { $$('td', tr).forEach(function (td, i) { td.setAttribute('data-l', heads[i]); }); });
  function setPeriod(p) {
    $$('.fees__t td').forEach(function (td) { td.textContent = td.getAttribute('data-' + p); td.classList.remove('fl'); void td.offsetWidth; td.classList.add('fl'); });
    $$('.seg__b').forEach(function (b) { var on = b.getAttribute('data-p') === p; b.classList.toggle('is-on', on); b.setAttribute('aria-checked', on ? 'true' : 'false'); });
  }
  $$('.seg__b').forEach(function (b) { b.addEventListener('click', function () { setPeriod(b.getAttribute('data-p')); }); });
  setPeriod('early');
})();
