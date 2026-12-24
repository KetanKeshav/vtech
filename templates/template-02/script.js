/* Template 02 – Orbit: interactions (vanilla JS) */
(function () {
  'use strict';
  document.documentElement.classList.add('js');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* Header: transparent -> solid */
  var hdr = $('#hdr');
  var links = [];
  function onScroll() {
    hdr.classList.toggle('is-solid', window.scrollY > 60);
    if (window.scrollY < 300) links.forEach(function (a, i) { a.classList.toggle('is-active', i === 0); });
  }
  window.addEventListener('scroll', onScroll, { passive: true });

  /* Mobile menu */
  var burger = $('#burger'), menu = $('#menu');
  function setMenu(open) {
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    menu.classList.toggle('is-open', open);
    hdr.classList.toggle('is-open', open);
  }
  burger.addEventListener('click', function () { setMenu(burger.getAttribute('aria-expanded') !== 'true'); });
  menu.addEventListener('click', function (e) {
    var a = e.target.closest('a');
    if (!a) return;
    var li = a.parentElement;
    if (li.classList.contains('dd') && window.innerWidth <= 1120) { e.preventDefault(); li.classList.toggle('is-open'); return; }
    setMenu(false);
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });

  /* Scroll spy */
  links = $$(':scope > ul > li > a[href^="#"]', menu);
  if ('IntersectionObserver' in window) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        links.forEach(function (a) { a.classList.toggle('is-active', a.getAttribute('href') === '#' + en.target.id); });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    links.forEach(function (a) { var s = $(a.getAttribute('href')); if (s && s.id !== 'top') spy.observe(s); });
  }
  onScroll();

  /* Hero slideshow */
  var hero = $('.hero');
  var imgs = $$('#heroBg img');
  var segWrap = $('#heroSegs'), nowEl = $('#heroNow'), pauseBtn = $('#heroPause');
  var DUR = 6000, cur = 0, timer = null, paused = reduce;
  hero.style.setProperty('--dur', DUR / 1000 + 's');
  imgs.forEach(function (img, i) {
    var b = document.createElement('button');
    b.setAttribute('aria-label', 'Show slide ' + (i + 1));
    b.addEventListener('click', function () { show(i); schedule(); });
    segWrap.appendChild(b);
  });
  var segs = $$('button', segWrap);
  function load(img) { if (img.dataset.src) { img.src = img.dataset.src; img.removeAttribute('data-src'); } }
  function show(n) {
    cur = (n + imgs.length) % imgs.length;
    load(imgs[cur]); load(imgs[(cur + 1) % imgs.length]);
    imgs.forEach(function (img, i) { img.classList.toggle('is-on', i === cur); });
    segs.forEach(function (s, i) {
      s.classList.remove('is-on');
      s.classList.toggle('is-done', i < cur);
      s.setAttribute('aria-current', i === cur ? 'true' : 'false');
    });
    void segs[cur].offsetWidth; // restart progress animation
    segs[cur].classList.add('is-on');
    nowEl.textContent = (cur < 9 ? '0' : '') + (cur + 1);
  }
  function schedule() {
    clearTimeout(timer);
    if (!paused) timer = setTimeout(function () { show(cur + 1); schedule(); }, DUR);
  }
  function setPaused(p) {
    paused = p;
    hero.classList.toggle('is-paused', p);
    pauseBtn.setAttribute('aria-pressed', p ? 'true' : 'false');
    pauseBtn.setAttribute('aria-label', p ? 'Play slideshow' : 'Pause slideshow');
    if (p) clearTimeout(timer); else { show(cur); schedule(); }
  }
  pauseBtn.addEventListener('click', function () { setPaused(!paused); });
  show(0);
  if (reduce) setPaused(true); else schedule();
  document.addEventListener('visibilitychange', function () { if (document.hidden) clearTimeout(timer); else if (!paused) { show(cur); schedule(); } });

  /* Countdown */
  var cd = $('#countdown');
  if (cd) {
    var target = new Date(cd.getAttribute('data-target')).getTime();
    var u = {};
    ['d', 'h', 'm', 's'].forEach(function (k) { u[k] = $('[data-u="' + k + '"]', cd); });
    var pad = function (n, l) { n = String(n); while (n.length < l) n = '0' + n; return n; };
    var tick = function () {
      var s = Math.floor(Math.max(0, target - Date.now()) / 1000);
      u.d.textContent = pad(Math.floor(s / 86400), 3);
      u.h.textContent = pad(Math.floor(s % 86400 / 3600), 2);
      u.m.textContent = pad(Math.floor(s % 3600 / 60), 2);
      u.s.textContent = pad(s % 60, 2);
    };
    tick(); setInterval(tick, 1000);
  }

  /* Animated counters */
  var nums = $$('[data-count]');
  function fmt(n) { return n.toLocaleString('en-US'); }
  function run(el) {
    var end = +el.getAttribute('data-count'), suf = el.getAttribute('data-suffix') || '';
    if (reduce) { el.textContent = fmt(end) + suf; return; }
    var t0 = null;
    function step(t) {
      if (!t0) t0 = t;
      var p = Math.min(1, (t - t0) / 1800), e = 1 - Math.pow(1 - p, 3);
      el.textContent = fmt(Math.round(end * e)) + (p === 1 ? suf : '');
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  if ('IntersectionObserver' in window) {
    var cio = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { run(en.target); cio.unobserve(en.target); } });
    }, { threshold: .4 });
    nums.forEach(function (n) { cio.observe(n); });
  } else nums.forEach(run);

  /* Programme tabs */
  var tabs = $$('.ptabs [role="tab"]');
  function sel(t) {
    tabs.forEach(function (x) {
      var on = x === t;
      x.classList.toggle('is-on', on);
      x.setAttribute('aria-selected', on ? 'true' : 'false');
      x.tabIndex = on ? 0 : -1;
      document.getElementById(x.getAttribute('aria-controls')).hidden = !on;
    });
  }
  tabs.forEach(function (t, i) {
    t.addEventListener('click', function () { sel(t); });
    t.addEventListener('keydown', function (e) {
      var n = e.key === 'ArrowRight' ? i + 1 : e.key === 'ArrowLeft' ? i - 1 : null;
      if (n === null) return;
      var nt = tabs[(n + tabs.length) % tabs.length]; nt.focus(); sel(nt);
    });
  });

  /* Gallery */
  var gMain = $('#galMain'), gCap = $('#galCap');
  $$('.gal__thumbs button').forEach(function (b, i, all) {
    b.addEventListener('click', function () {
      all.forEach(function (x) { x.classList.toggle('is-on', x === b); });
      gMain.style.opacity = 0;
      setTimeout(function () {
        gMain.src = b.getAttribute('data-src');
        gMain.alt = b.getAttribute('data-cap');
        gCap.textContent = b.getAttribute('data-cap');
        gMain.style.opacity = 1;
      }, reduce ? 0 : 250);
    });
  });

  /* Video card (preview only) */
  var vp = $('.video__play');
  if (vp) vp.addEventListener('click', function () { vp.animate && !reduce && vp.animate([{ transform: 'translate(-50%,-50%) scale(1)' }, { transform: 'translate(-50%,-50%) scale(.9)' }, { transform: 'translate(-50%,-50%) scale(1)' }], { duration: 300 }); });

  /* Reveal */
  var rev = $$('.reveal');
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -8% 0px' });
    rev.forEach(function (el, i) { el.style.transitionDelay = (i % 4) * 80 + 'ms'; io.observe(el); });
  } else rev.forEach(function (el) { el.classList.add('is-in'); });
})();
