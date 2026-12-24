(() => {
  'use strict';

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.documentElement.classList.add('js');

  /* ---------- Header: transparent over the dark hero, solid after ---------- */
  const header = $('[data-header]');
  const syncHeader = () => header.classList.toggle('is-solid', window.scrollY > 24);
  syncHeader();
  window.addEventListener('scroll', syncHeader, { passive: true });

  /* ---------- Mobile menu ---------- */
  const menuBtn = $('.menu-btn');
  const nav = $('#site-nav');
  const setMenu = (open) => {
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    nav.classList.toggle('is-open', open);
    document.body.classList.toggle('menu-open', open);
  };
  menuBtn.addEventListener('click', () => setMenu(menuBtn.getAttribute('aria-expanded') !== 'true'));
  nav.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });
  window.matchMedia('(min-width: 1241px)').addEventListener('change', (e) => { if (e.matches) setMenu(false); });

  /* ---------- Reveal on scroll ---------- */
  if ('IntersectionObserver' in window && !reduceMotion) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-in');
        io.unobserve(entry.target);
      });
    }, { rootMargin: '0px 0px -10% 0px' });
    $$('[data-reveal]').forEach((el) => io.observe(el));
    // stagger children of a [data-stagger] container
    $$('[data-stagger]').forEach((group) => {
      [...group.children].forEach((child, i) => {
        child.setAttribute('data-reveal', '');
        child.style.setProperty('--d', `${Math.min(i, 8) * 70}ms`);
        io.observe(child);
      });
    });
  }

  /* ---------- Floating cards: show once the showcase / mosaic is on screen ---------- */
  $$('.hero-mosaic, .hv').forEach((el) => {
    if (reduceMotion || !('IntersectionObserver' in window)) { el.classList.add('is-in'); return; }
    const o = new IntersectionObserver(([e]) => { if (e.isIntersecting) { el.classList.add('is-in'); o.disconnect(); } }, { threshold: 0.2 });
    o.observe(el);
  });

  /* ---------- Reading progress in the header ---------- */
  const progress = $('[data-progress]');
  if (progress) {
    let ticking = false;
    const draw = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      progress.style.setProperty('--p', max > 0 ? Math.min(1, window.scrollY / max).toFixed(4) : 0);
      ticking = false;
    };
    window.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(draw); } }, { passive: true });
    draw();
  }

  /* ---------- Process rail: fills as you scroll ---------- */
  const rail = document.querySelector('[data-rail]');
  if (rail) {
    const phases = Array.from(rail.children);
    let railTick = false;
    const drawRail = () => {
      const r = rail.getBoundingClientRect();
      const mark = window.innerHeight * 0.55;
      const f = Math.max(0, Math.min(1, (mark - r.top) / r.height));
      rail.style.setProperty('--fill', f.toFixed(4));
      phases.forEach((ph) => ph.classList.toggle('is-past', ph.getBoundingClientRect().top + 40 < mark));
      railTick = false;
    };
    window.addEventListener('scroll', () => { if (!railTick) { railTick = true; requestAnimationFrame(drawRail); } }, { passive: true });
    window.addEventListener('resize', drawRail);
    drawRail();
  }

  /* ---------- Process: conference / workshop timings ---------- */
  const tlSwitch = document.querySelector('[data-tl-switch]');
  if (tlSwitch) {
    tlSwitch.addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-mode]');
      if (!btn || btn.classList.contains('is-on')) return;
      const mode = btn.dataset.mode;
      tlSwitch.querySelectorAll('button').forEach((b) => { const on = b === btn; b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', on); });
      document.querySelectorAll('[data-conf][data-ws]').forEach((el) => {
        const v = el.dataset[mode];
        if (el.classList.contains('t')) {
          const [t, unit] = v.split('|');
          el.textContent = t;
          const sm = document.createElement('small'); sm.textContent = unit; el.appendChild(sm);
        } else el.textContent = v;
        el.classList.remove('is-swap'); void el.offsetWidth; el.classList.add('is-swap');
      });
    });
  }

  /* ---------- Process: sticky stage bar follows the timeline ---------- */
  const pbar = document.querySelector('[data-pbar]');
  if (pbar) {
    const links = Array.from(pbar.querySelectorAll('a'));
    const targets = links.map((a) => document.querySelector(a.getAttribute('href')));
    let pTick = false;
    const drawBar = () => {
      const mark = window.innerHeight * 0.45;
      let idx = -1;
      targets.forEach((t, k) => { if (t && t.getBoundingClientRect().top < mark) idx = k; });
      links.forEach((a, k) => { a.classList.toggle('is-on', k === idx); a.classList.toggle('is-past', k < idx); });
      pbar.style.setProperty('--pf', idx < 0 ? 0 : (idx / (links.length - 1)).toFixed(4));
      const r = pbar.getBoundingClientRect();
      pbar.classList.toggle('is-stuck', r.top <= parseFloat(getComputedStyle(pbar).top) + 1);
      pTick = false;
    };
    window.addEventListener('scroll', () => { if (!pTick) { pTick = true; requestAnimationFrame(drawBar); } }, { passive: true });
    window.addEventListener('resize', drawBar);
    drawBar();
  }

  /* ---------- Legal pages: reading progress in the contents, print ---------- */
  const toc = document.querySelector('[data-toc]');
  const prose = document.querySelector('.prose');
  if (toc && prose) {
    const bar = toc.querySelector('[data-toc-bar]');
    const pct = toc.querySelector('[data-toc-pct]');
    let tocTick = false;
    const drawToc = () => {
      const r = prose.getBoundingClientRect();
      const f = Math.max(0, Math.min(1, (window.innerHeight * 0.4 - r.top) / (r.height - window.innerHeight * 0.4)));
      bar.style.transform = 'scaleX(' + f.toFixed(4) + ')';
      pct.textContent = Math.round(f * 100) + '%';
      tocTick = false;
    };
    window.addEventListener('scroll', () => { if (!tocTick) { tocTick = true; requestAnimationFrame(drawToc); } }, { passive: true });
    drawToc();
  }
  /* ---------- Legal pages: reading time, clause links, search ---------- */
  if (toc && prose) {
    const words = prose.textContent.trim().split(/\s+/).length;
    const meta = $('.legal-meta');
    if (meta) { const rt = document.createElement('span'); rt.innerHTML = `Reading time <b>~${Math.max(1, Math.round(words / 220))} min</b>`; meta.appendChild(rt); }

    $$('section[id] > h2', prose).forEach((h) => {
      const id = h.parentElement.id;
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'clause-link'; b.setAttribute('aria-label', 'Copy link to this section'); b.textContent = '#';
      b.addEventListener('click', async () => {
        const url = location.href.split('#')[0] + '#' + id;
        try { await navigator.clipboard.writeText(url); b.textContent = 'Link copied'; } catch (e) { location.hash = id; b.textContent = 'Linked'; }
        b.classList.add('is-done');
        setTimeout(() => { b.textContent = '#'; b.classList.remove('is-done'); }, 1800);
      });
      h.appendChild(b);
    });

    const what = document.body.classList.contains('page-privacy') || /privacy/.test(location.pathname) ? 'policy' : 'terms';
    const box = document.createElement('div');
    box.className = 'toc-search';
    box.innerHTML = `<input type="search" placeholder="Search the ${what}" aria-label="Search the ${what}" autocomplete="off"><p class="ts-out" aria-live="polite"></p>`;
    const head = $('.toc-bar', toc) || $('.toc-h', toc);
    head.insertAdjacentElement('afterend', box);
    const input = $('input', box), out = $('.ts-out', box);
    const tocLinks = $$('ol a', toc);
    let marks = [], cur = -1, tId;
    const clear = () => {
      $$('mark.hl-q', prose).forEach((m) => { const t = document.createTextNode(m.textContent); m.replaceWith(t); });
      prose.normalize();
      tocLinks.forEach((a) => a.classList.remove('is-match', 'is-miss'));
      marks = []; cur = -1; out.textContent = '';
    };
    const search = () => {
      clear();
      const q = input.value.trim();
      if (q.length < 2) return;
      const re = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi');
      const hit = new Set();
      $$('section[id]', prose).forEach((sec) => {
        const walker = document.createTreeWalker(sec, NodeFilter.SHOW_TEXT, { acceptNode: (n) => (n.parentElement.closest('button') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT) });
        const nodes = []; while (walker.nextNode()) nodes.push(walker.currentNode);
        nodes.forEach((n) => {
          const text = n.nodeValue; re.lastIndex = 0;
          if (!re.test(text)) return;
          re.lastIndex = 0;
          const frag = document.createDocumentFragment(); let last = 0, m;
          while ((m = re.exec(text))) {
            frag.appendChild(document.createTextNode(text.slice(last, m.index)));
            const mk = document.createElement('mark'); mk.className = 'hl-q'; mk.textContent = m[0];
            frag.appendChild(mk); marks.push(mk); last = m.index + m[0].length;
          }
          frag.appendChild(document.createTextNode(text.slice(last)));
          n.replaceWith(frag); hit.add(sec.id);
        });
      });
      tocLinks.forEach((a) => a.classList.add(hit.has(a.hash.slice(1)) ? 'is-match' : 'is-miss'));
      out.textContent = marks.length ? `${marks.length} match${marks.length > 1 ? 'es' : ''} in ${hit.size} section${hit.size > 1 ? 's' : ''} · Enter for next` : 'No matches';
    };
    input.addEventListener('input', () => { clearTimeout(tId); tId = setTimeout(search, 180); });
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') { input.value = ''; clear(); }
      if (e.key === 'Enter' && marks.length) {
        e.preventDefault();
        if (marks[cur]) marks[cur].classList.remove('is-cur');
        cur = (cur + 1) % marks.length;
        marks[cur].classList.add('is-cur');
        marks[cur].scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' });
        out.textContent = `${cur + 1} of ${marks.length} · Enter for next`;
      }
    });
  }
  document.querySelectorAll('[data-print]').forEach((b) => b.addEventListener('click', () => window.print()));

  /* ---------- Packages: "What are you planning?" picker ---------- */
  const fit = document.querySelector('[data-fit]');
  if (fit) {
    const cards = Array.from(document.querySelectorAll('[data-fit-card]'));
    const msg = fit.querySelector('[data-fit-msg]');
    const grid = cards.length ? cards[0].parentElement : null;
    fit.querySelectorAll('[data-pick]').forEach((btn) => btn.addEventListener('click', () => {
      fit.querySelectorAll('[data-pick]').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      cards.forEach((c) => c.classList.toggle('is-pick', c.dataset.fitCard === btn.dataset.pick));
      if (grid) grid.classList.add('has-pick');
      msg.textContent = btn.dataset.msg;
      const target = cards.find((c) => c.dataset.fitCard === btn.dataset.pick);
      if (target && window.matchMedia('(max-width: 960px)').matches) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }));
  }

  /* ---------- Packages: template pairing tabs ---------- */
  const pair = document.querySelector('[data-pair]');
  const showPair = (key) => {
    if (!pair) return;
    pair.querySelectorAll('[data-pt]').forEach((t) => {
      const on = t.dataset.pt === key;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
    });
  };
  if (pair) {
    const tabs = Array.from(pair.querySelectorAll('[data-pt]'));
    tabs.forEach((t, i) => {
      t.tabIndex = i === 0 ? 0 : -1;
      t.addEventListener('click', () => showPair(t.dataset.pt));
      t.addEventListener('keydown', (e) => {
        if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
        e.preventDefault();
        const n = tabs[(i + (e.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length];
        showPair(n.dataset.pt); n.focus();
      });
    });
    if (fit) fit.querySelectorAll('[data-pick]').forEach((b) => b.addEventListener('click', () => showPair(b.dataset.pick)));
  }

  /* ---------- Compare table: one package at a time on phones ---------- */
  const cmpSwitch = document.querySelector('[data-cmp-switch]');
  if (cmpSwitch) {
    const wrap = document.querySelector('.cmp-wrap');
    cmpSwitch.querySelectorAll('button').forEach((btn) => btn.addEventListener('click', () => {
      cmpSwitch.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      wrap.dataset.show = btn.dataset.col;
    }));
  }

  /* ---------- Pointer spotlight on cards ---------- */
  if (window.matchMedia('(hover: hover)').matches) {
    $$('.tile, .pkg, .pk, .ad, .pstat, .sm, .principle, .factor, .type, .value, .addon, .svc-panel, .phase, .seg-card, .side-card, .loop-card, .st').forEach((card) => {
      card.classList.add('spot');
      card.addEventListener('pointermove', (e) => {
        const r = card.getBoundingClientRect();
        card.style.setProperty('--mx', `${e.clientX - r.left}px`);
        card.style.setProperty('--my', `${e.clientY - r.top}px`);
      });
    });
  }

  /* ---------- Home hero: live "control room" ---------- */
  const hv = $('[data-hero-visual]');
  if (hv) {
    const inr = new Intl.NumberFormat('en-IN');
    const toasts = $$('.hv-toast', hv);
    const amountEl = $('[data-hv-amount]', hv);
    const deltaEl = $('[data-hv-delta]', hv);
    const viewersEl = $('[data-hv-viewers]', hv);
    const checkedEl = $('[data-hv-checked]', hv);
    const ring = $('[data-hv-ring]', hv);
    const bars = $$('[data-hv-bars] i', hv);
    let amount = 1842600, checked = 412, viewers = 142, step = 0;
    const fees = { pay: 4720, pay2: 10080 };

    const setRing = () => ring.style.setProperty('--off', String(100 - (checked / 620) * 100));
    const layout = () => toasts.forEach((t, i) => {
      const pos = (i - step + toasts.length * 100) % toasts.length;
      t.classList.toggle('is-0', pos === 0);
      t.classList.toggle('is-1', pos === 1);
      t.classList.toggle('is-out', pos === toasts.length - 1);
    });
    const tick = () => {
      const current = toasts[step % toasts.length];
      const fee = fees[current.dataset.toast];
      if (fee) {
        amount += fee;
        amountEl.textContent = inr.format(amount);
        deltaEl.textContent = '+₹' + inr.format(fee);
        deltaEl.classList.remove('bump'); void deltaEl.offsetWidth; deltaEl.classList.add('bump');
        bars.push(bars.shift());
        bars.forEach((b, i) => b.style.setProperty('--h', `${Math.min(100, 28 + i * 6 + Math.random() * 10)}%`));
      }
      checked = Math.min(618, checked + 2 + Math.floor(Math.random() * 4));
      checkedEl.textContent = checked;
      setRing();
      viewers = Math.max(120, viewers + Math.floor(Math.random() * 9) - 3);
      viewersEl.textContent = viewers;
    };

    layout();
    if (reduceMotion) {
      setRing();
    } else {
      // start once visible; pause while the hero is off screen or the tab is hidden
      let timer = null;
      const play = () => { if (!timer) timer = setInterval(() => { step += 1; layout(); tick(); }, 2800); };
      const stop = () => { clearInterval(timer); timer = null; };
      new IntersectionObserver(([e]) => {
        if (e.isIntersecting) { setTimeout(setRing, 500); play(); } else stop();
      }).observe(hv);
      document.addEventListener('visibilitychange', () => (document.hidden ? stop() : play()));

      // depth parallax: layers drift against the pointer
      const heroEl = hv.closest('.hero');
      if (window.matchMedia('(hover: hover)').matches) {
        heroEl.addEventListener('pointermove', (e) => {
          const r = heroEl.getBoundingClientRect();
          hv.style.setProperty('--px', ((e.clientX - r.left) / r.width - 0.5).toFixed(3));
          hv.style.setProperty('--py', ((e.clientY - r.top) / r.height - 0.5).toFixed(3));
        });
        heroEl.addEventListener('pointerleave', () => { hv.style.setProperty('--px', 0); hv.style.setProperty('--py', 0); });
      }
    }
  }

  /* ---------- Count-up numbers ---------- */
  const counters = $$('[data-count]');
  if (counters.length && 'IntersectionObserver' in window) {
    const fmt = new Intl.NumberFormat('en-IN');
    const run = (el) => {
      const end = Number(el.dataset.count);
      if (reduceMotion) { el.textContent = fmt.format(end); return; }
      const start = performance.now();
      const dur = 1400;
      const tick = (now) => {
        const p = Math.min(1, (now - start) / dur);
        const eased = 1 - Math.pow(1 - p, 3);
        el.textContent = fmt.format(Math.round(end * eased));
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    };
    const co = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        run(entry.target);
        co.unobserve(entry.target);
      });
    }, { threshold: .6 });
    counters.forEach((el) => co.observe(el));
  }

  /* ---------- QR-style pattern (decorative) ---------- */
  $$('.qr[data-seed]').forEach((qr) => {
    let seed = Number(qr.dataset.seed) || 7;
    const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const n = 11;
    const finder = (r, c) => {
      const inBox = (r0, c0) => r >= r0 && r < r0 + 3 && c >= c0 && c < c0 + 3;
      return inBox(0, 0) || inBox(0, n - 3) || inBox(n - 3, 0);
    };
    let html = '';
    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) {
        const on = finder(r, c) || rand() > .48;
        html += `<i${on ? '' : ' class="o"'}></i>`;
      }
    }
    qr.innerHTML = html;
  });

  /* ---------- Marquee: duplicate content for a seamless loop ---------- */
  $$('.marquee-items, .gallery-items').forEach((track) => { track.innerHTML += track.innerHTML; });

  /* ---------- Feature explorer (home) ---------- */
  const explore = $('[data-explore]');
  if (explore) {
    const tabs = $$('.ex-tab', explore);
    const panels = $$('.ex-panel', explore);
    const DURATION = 7000;
    let index = 0, timer = null, userChose = false;

    const show = (i, focus = false) => {
      index = (i + tabs.length) % tabs.length;
      tabs.forEach((t, k) => {
        const on = k === index;
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
        t.classList.remove('is-timing');
      });
      panels.forEach((p, k) => {
        const on = k === index;
        if (on) { p.hidden = false; requestAnimationFrame(() => p.classList.add('is-active')); }
        else { p.classList.remove('is-active'); setTimeout(() => { if (!p.classList.contains('is-active')) p.hidden = true; }, 700); }
      });
      if (focus) tabs[index].focus();
      if (!userChose && !reduceMotion) {
        void tabs[index].offsetWidth;
        tabs[index].style.setProperty('--ex-ms', DURATION + 'ms');
        tabs[index].classList.add('is-timing');
      }
    };
    const stop = () => { clearInterval(timer); timer = null; tabs.forEach((t) => t.classList.remove('is-timing')); };
    const play = () => {
      if (userChose || reduceMotion || timer) return;
      show(index);
      timer = setInterval(() => show(index + 1), DURATION);
    };

    tabs.forEach((t, k) => {
      t.addEventListener('click', () => { userChose = true; stop(); show(k); });
      t.addEventListener('keydown', (e) => {
        const keys = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 };
        if (keys[e.key]) { e.preventDefault(); userChose = true; stop(); show(index + keys[e.key], true); }
      });
    });
    explore.addEventListener('pointerenter', () => { if (timer) { clearInterval(timer); timer = null; tabs[index].classList.add('is-paused'); } });
    explore.addEventListener('pointerleave', () => { tabs[index].classList.remove('is-paused'); if (!userChose && !reduceMotion) { timer = setInterval(() => show(index + 1), DURATION); show(index); } });

    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([e]) => (e.isIntersecting ? play() : stop()), { threshold: 0.35 }).observe(explore);
    }
  }

  /* ---------- Sticky in-page navigation (services, legal) ---------- */
  const spyGroups = [$('.jump'), $('.toc')].filter(Boolean);
  spyGroups.forEach((group) => {
    const links = $$('a[href^="#"]', group);
    const targets = links.map((a) => document.getElementById(a.hash.slice(1))).filter(Boolean);
    const spy = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        links.forEach((a) => {
          const on = a.hash === '#' + entry.target.id;
          a.classList.toggle('is-active', on);
          if (on && group.classList.contains('jump')) {
            const row = a.parentElement;
            row.scrollTo({ left: a.offsetLeft - row.clientWidth / 2 + a.clientWidth / 2, behavior: reduceMotion ? 'auto' : 'smooth' });
          }
        });
      });
    }, { rootMargin: '-35% 0px -60% 0px' });
    targets.forEach((t) => spy.observe(t));
  });

  /* ---------- Services: build your stack ---------- */
  const stack = $('[data-stack]');
  if (stack) {
    const tiles = $$('.st', stack);
    const n = $('[data-stack-n]'), meter = $('[data-stack-meter]'), msg = $('[data-stack-msg]'), go = $('[data-stack-go]');
    const drawStack = () => {
      const on = tiles.filter((t) => t.getAttribute('aria-pressed') === 'true');
      n.textContent = on.length;
      meter.style.transform = `scaleX(${on.length / tiles.length})`;
      stack.classList.toggle('has-pick', on.length > 0);
      msg.textContent = on.length === 0 ? 'Tap the services you\'d like help with.'
        : on.length === tiles.length ? 'The full stack. One team, start to finish.'
        : on.map((t) => $('b', t).textContent).join(' · ');
      go.href = on.length ? 'contact.html?service=' + encodeURIComponent(on.map((t) => t.dataset.val).join(',')) : 'contact.html';
    };
    tiles.forEach((t) => t.addEventListener('click', () => { t.setAttribute('aria-pressed', t.getAttribute('aria-pressed') !== 'true'); drawStack(); }));
    const all = $('[data-stack-all]');
    if (all) all.addEventListener('click', () => {
      const every = tiles.every((t) => t.getAttribute('aria-pressed') === 'true');
      tiles.forEach((t, k) => setTimeout(() => { t.setAttribute('aria-pressed', String(!every)); drawStack(); }, reduceMotion ? 0 : k * 60));
    });
    drawStack();
  }

  /* ---------- Packages: quote request builder ---------- */
  const qb = $('[data-qb]');
  if (qb) {
    const BASE = {
      'Workshop & FDP': ['One-page event website', 'Registration with UPI & invoices', 'Seat limits, waitlists & attendance', 'Verifiable e-certificates', 'Registration & payment reports'],
      'National conference': ['Multi-page website & event identity', 'Category-wise registration & invoices', 'Submission system & reviewer reminders', 'Programme schedule & chair sheets', 'QR badges & check-in desk', 'Verifiable e-certificates'],
      'International conference': ['Everything in National', 'INR + USD payments', 'Camera-ready, copyright & PDF eXpress', 'Hybrid sessions & live streaming', 'Proceedings files for the publisher', 'Financial closing report'],
    };
    const EXTRA = {
      hybrid: ['Hybrid sessions & live streaming', 'add', 'add', 'in', 'Hybrid & streaming'],
      usd: ['USD payments for foreign delegates', 'none', 'add', 'in', ''],
      camera: ['Camera-ready, copyright & PDF eXpress', 'none', 'add', 'in', 'Paper submission'],
      qr: ['QR badges & check-in desk', 'add', 'in', 'in', 'On-site support'],
      design: ['Custom design & event identity', 'add', 'in', 'in', 'Design & print'],
      finance: ['Financial closing report', 'none', 'add', 'in', 'Finance & reporting'],
    };
    const COL = { 'Workshop & FDP': 1, 'National conference': 2, 'International conference': 3 };
    const title = $('[data-qb-title]', qb), facts = $('[data-qb-facts]', qb), rows = $('[data-qb-rows]', qb), hint = $('[data-qb-hint]', qb), go = $('[data-qb-go]', qb);
    const val = (n) => (qb.querySelector(`input[name="${n}"]:checked`) || {}).value;
    const esc = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;');
    const drawQb = () => {
      const pkg = val('qb-pkg'), del = val('qb-del'), pap = val('qb-pap'), days = val('qb-days'), halls = val('qb-halls');
      const xs = $$('input[name="qb-x"]:checked', qb).map((x) => x.value);
      title.textContent = pkg;
      facts.textContent = `${del} delegates · ${pap === 'None' ? 'no papers' : pap + ' papers'} · ${days} · ${halls}`;
      const list = BASE[pkg].map((t) => [t, 'in', 'Included']);
      const services = new Set();
      let ask = false;
      xs.forEach((x) => {
        const e = EXTRA[x], st = e[COL[pkg]];
        if (e[4]) services.add(e[4]);
        if (st === 'add') list.push([e[0], 'add', 'Add-on']);
        else if (st === 'none') { list.push([e[0], 'ask', 'Ask us']); ask = true; }
      });
      if (halls !== '1 hall') list.push([`Hall support across ${halls.replace(' parallel', '')}`, 'sc', 'Scoped']);
      rows.innerHTML = list.map(([t, c, l]) => `<li>${esc(t)}<em class="${c}">${l}</em></li>`).join('');
      let h = '';
      if (pkg === 'Workshop & FDP' && pap !== 'None') h = 'Peer-reviewed papers usually mean the National package, which includes the submission system and reviewer reminders.';
      else if (pkg === 'Workshop & FDP' && (del === '300–800' || del === '800+')) h = 'The Workshop package suits up to about 300 delegates. For more, we\'d usually start from National.';
      else if (ask) h = 'Items marked "Ask us" sit outside this package, but we can usually include them in your quote.';
      else if (pkg !== 'International conference' && xs.length >= 4) h = 'With this many extras, the International package may work out simpler. We\'ll compare both in your quote.';
      hint.hidden = !h; hint.textContent = h;
      const details = [`Quote request: ${pkg}`, `Delegates: ${del}`, `Papers: ${pap}`, `Days: ${days}`, `Halls: ${halls}`, xs.length ? `Extras: ${xs.map((x) => EXTRA[x][0]).join(', ')}` : ''].filter(Boolean).join('\n');
      const q = new URLSearchParams({ package: pkg, delegates: del, details });
      if (services.size) q.set('service', [...services].join(','));
      go.href = 'contact.html?' + q.toString();
    };
    qb.addEventListener('change', drawQb);
    drawQb();
  }

  /* ---------- Templates: filter the gallery ---------- */
  const tfilter = $('[data-tfilter]');
  if (tfilter) {
    const cards = $$('.tpl-card');
    $$('button', tfilter).forEach((b) => b.addEventListener('click', () => {
      $$('button', tfilter).forEach((x) => { x.classList.toggle('is-on', x === b); x.setAttribute('aria-pressed', String(x === b)); });
      const f = b.dataset.f;
      cards.forEach((c) => { c.hidden = !(f === 'all' || c.dataset.group === f); if (!c.hidden) c.classList.add('is-in'); });
    }));
  }

  /* ---------- About: copy firm details for vendor forms ---------- */
  const copyBtn = $('[data-copy-firm]');
  if (copyBtn) {
    const label = $('span', copyBtn);
    copyBtn.addEventListener('click', async () => {
      const rows = $$('.facts dl').map((dl) => {
        const dts = $$('dt', dl), dds = $$('dd', dl);
        return dts.map((dt, k) => [dt.textContent.trim(), dds[k].textContent.trim().replace(/\s+/g, ' ')]).filter(([t]) => t !== 'WhatsApp').map(([t, v]) => `${t}: ${v}`).join('\n');
      }).join('\n');
      let ok = false;
      try { await navigator.clipboard.writeText(rows); ok = true; } catch (e) { ok = false; }
      label.textContent = ok ? 'Copied – paste into your vendor form' : 'Select and copy the details above';
      copyBtn.classList.toggle('is-done', ok);
      setTimeout(() => { label.textContent = 'Copy firm details'; copyBtn.classList.remove('is-done'); }, 3200);
    });
  }

  /* ---------- Enquiry form ---------- */
  const form = $('#enquiry');
  if (form) {
    const status = $('.form-status', form);
    const button = $('button[type="submit"]', form);
    const TO = 'vivrantechnologies@gmail.com';

    // Pre-select from ?package= or ?service= links
    const params = new URLSearchParams(location.search);
    const pkg = params.get('package');
    if (pkg) { const r = $(`input[name="event_type"][value="${CSS.escape(pkg)}"]`, form); if (r) r.checked = true; }
    const svc = params.get('service');
    const del = params.get('delegates');
    if (del) { const r = $(`input[name="delegates"][value="${CSS.escape(del)}"]`, form); if (r) r.checked = true; }
    const details = params.get('details');
    if (details && form.elements.message && !form.elements.message.value) form.elements.message.value = details;
    if (svc) svc.split(',').forEach((v) => { const box = $(`input[name="services"][value="${CSS.escape(v.trim())}"]`, form); if (box) box.checked = true; });

    // Completion ring for the three required fields
    const ring = $('[data-ring]');
    const req = $$('[required]', form);
    const drawRing = () => {
      if (!ring) return;
      const done = req.filter((i) => i.value.trim() !== '' && i.checkValidity()).length;
      ring.style.setProperty('--p', (done / req.length).toFixed(3));
      $('[data-ring-n]', ring).textContent = done + '/' + req.length;
      ring.classList.toggle('is-done', done === req.length);
    };
    form.addEventListener('input', drawRing);
    form.addEventListener('reset', () => setTimeout(drawRing, 0));
    drawRing();

    // Send the same details on WhatsApp
    const waBtn = $('[data-wa-send]', form);
    if (waBtn) waBtn.addEventListener('click', () => {
      const d = new FormData(form);
      const lines = [
        'Hello Vivran Technologies, I would like to discuss an event.',
        d.get('name') ? `Name: ${d.get('name')}` : '',
        d.get('organisation') ? `Institution: ${d.get('organisation')}` : '',
        `Event type: ${d.get('event_type') || '-'}`,
        d.get('dates') ? `Dates: ${d.get('dates')}` : '',
        d.get('delegates') ? `Delegates: ${d.get('delegates')}` : '',
        d.getAll('services').length ? `Services: ${d.getAll('services').join(', ')}` : '',
        d.get('message') ? `\n${d.get('message')}` : '',
      ].filter(Boolean);
      window.open('https://wa.me/918904732462?text=' + encodeURIComponent(lines.join('\n')), '_blank', 'noopener');
    });

    const setStatus = (msg, kind = '') => { status.textContent = msg; status.className = 'form-status' + (kind ? ' ' + kind : ''); };

    const validate = () => {
      let first = null;
      $$('[required]', form).forEach((input) => {
        const ok = input.value.trim() !== '' && input.checkValidity();
        input.closest('.field').classList.toggle('is-invalid', !ok);
        if (!ok && !first) first = input;
      });
      if (first) first.focus();
      return !first;
    };

    form.addEventListener('input', (e) => {
      const field = e.target.closest('.field');
      if (field && field.classList.contains('is-invalid') && e.target.value.trim() && e.target.checkValidity()) field.classList.remove('is-invalid');
    });

    const mailtoFallback = (data) => {
      const lines = [
        `Name: ${data.get('name')}`,
        `Email: ${data.get('email')}`,
        `Phone: ${data.get('phone') || '-'}`,
        `Institution: ${data.get('organisation') || '-'}`,
        `Event type: ${data.get('event_type') || '-'}`,
        `Tentative dates: ${data.get('dates') || '-'}`,
        `Expected delegates: ${data.get('delegates') || '-'}`,
        `Services: ${data.getAll('services').join(', ') || '-'}`,
        '',
        data.get('message'),
      ];
      location.href = `mailto:${TO}?subject=${encodeURIComponent('Event enquiry – ' + data.get('event_type'))}&body=${encodeURIComponent(lines.join('\n'))}`;
    };

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!validate()) { setStatus('Please add your name, a valid email and a short message.', 'err'); return; }
      const data = new FormData(form);
      // send selected services as one readable line for the PHP handler
      data.set('services_list', data.getAll('services').join(', '));
      button.disabled = true;
      setStatus('Sending…');
      try {
        const res = await fetch(form.action, { method: 'POST', body: data, headers: { Accept: 'application/json' } });
        const json = res.ok ? await res.json().catch(() => null) : null;
        if (json && json.ok) {
          form.reset();
          setStatus('Thank you – your enquiry is with us. We usually reply within one working day.', 'ok');
          return;
        }
        throw new Error('handler unavailable');
      } catch (_) {
        setStatus('Opening your email app with everything filled in…', 'ok');
        mailtoFallback(data);
      } finally {
        button.disabled = false;
      }
    });
  }

  /* ---------- Footer year ---------- */
  $$('[data-year]').forEach((el) => { el.textContent = new Date().getFullYear(); });
})();
