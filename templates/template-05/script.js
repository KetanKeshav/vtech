/* Template 05 – "Pulse" interactions (vanilla JS) */
(function () {
  'use strict';
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* Header: transparent -> solid */
  var hdr = $('.hdr');
  function onScroll() { hdr.classList.toggle('is-solid', window.scrollY > 24); }
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  /* Mobile nav */
  var burger = $('#burger'), nav = $('#nav');
  function setNav(open) {
    nav.classList.toggle('is-open', open);
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    hdr.classList.toggle('is-solid', open || window.scrollY > 24);
  }
  burger.addEventListener('click', function () { setNav(!nav.classList.contains('is-open')); });
  $$('a', nav).forEach(function (a) { a.addEventListener('click', function () { setNav(false); }); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setNav(false); });

  /* Typing effect */
  var typed = $('#typed');
  if (typed) {
    var txt = typed.getAttribute('data-text') || '';
    if (reduce) { typed.textContent = txt; }
    else {
      var i = 0;
      (function step() {
        typed.textContent = txt.slice(0, i++);
        if (i <= txt.length) setTimeout(step, 38 + Math.random() * 50);
      })();
    }
  }

  /* Countdown */
  var target = new Date('2027-12-09T09:30:00+05:30').getTime();
  var cfpEnd = new Date('2027-07-15T23:59:00-12:00').getTime();
  var units = {};
  $$('#clock [data-u]').forEach(function (b) { units[b.getAttribute('data-u')] = b; });
  function pad(n, l) { n = String(n); while (n.length < l) n = '0' + n; return n; }
  function tick() {
    var now = Date.now();
    var d = Math.max(0, target - now);
    var days = Math.floor(d / 864e5), h = Math.floor(d / 36e5) % 24, m = Math.floor(d / 6e4) % 60, s = Math.floor(d / 1e3) % 60;
    if (units.d) units.d.textContent = pad(days, 3);
    if (units.h) units.h.textContent = pad(h, 2);
    if (units.m) units.m.textContent = pad(m, 2);
    if (units.s) units.s.textContent = pad(s, 2);
    var cd = $('#cfpDays');
    if (cd) cd.textContent = Math.max(0, Math.ceil((cfpEnd - now) / 864e5));
  }
  tick();
  setInterval(tick, 1000);

  /* Day tabs */
  var tabs = $$('.day');
  function activate(tab) {
    tabs.forEach(function (t) {
      var on = t === tab;
      t.classList.toggle('is-on', on);
      t.setAttribute('aria-selected', on ? 'true' : 'false');
      t.tabIndex = on ? 0 : -1;
      var p = document.getElementById(t.getAttribute('aria-controls'));
      if (p) { p.hidden = !on; p.classList.toggle('is-on', on); }
    });
  }
  tabs.forEach(function (t, idx) {
    t.addEventListener('click', function () { activate(t); });
    t.addEventListener('keydown', function (e) {
      var n = null;
      if (e.key === 'ArrowRight') n = tabs[(idx + 1) % tabs.length];
      if (e.key === 'ArrowLeft') n = tabs[(idx - 1 + tabs.length) % tabs.length];
      if (n) { e.preventDefault(); n.focus(); activate(n); }
    });
  });

  /* Counters */
  function count(el) {
    var to = +el.getAttribute('data-to'), suf = el.getAttribute('data-suffix') || '';
    if (reduce) { el.textContent = to.toLocaleString('en-IN') + suf; return; }
    var t0 = null, dur = 1400;
    function f(ts) {
      if (!t0) t0 = ts;
      var p = Math.min(1, (ts - t0) / dur), e = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(to * e).toLocaleString('en-IN') + suf;
      if (p < 1) requestAnimationFrame(f);
    }
    requestAnimationFrame(f);
  }

  /* Reveal on scroll */
  var els = $$('.reveal');
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var el = en.target;
        var sib = el.parentElement ? $$(':scope > .reveal', el.parentElement) : [];
        var k = Math.max(0, sib.indexOf(el));
        el.style.transitionDelay = Math.min(k, 6) * 60 + 'ms';
        el.classList.add('in');
        var c = $('.count', el); if (c) count(c);
        io.unobserve(el);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    els.forEach(function (el) { io.observe(el); });
  } else {
    els.forEach(function (el) { el.classList.add('in'); var c = $('.count', el); if (c) count(c); });
  }

  /* Pointer glow on cards */
  $$('.card').forEach(function (c) {
    c.addEventListener('pointermove', function (e) {
      var r = c.getBoundingClientRect();
      c.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      c.style.setProperty('--my', (e.clientY - r.top) + 'px');
    });
  });

  /* Active nav link */
  var links = $$('.nav a[href^="#"]:not(.nav__cta)');
  var secs = links.map(function (a) { return document.querySelector(a.getAttribute('href')); }).filter(Boolean);
  if ('IntersectionObserver' in window) {
    var so = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          links.forEach(function (a) { a.classList.toggle('is-active', a.getAttribute('href') === '#' + en.target.id); });
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    secs.forEach(function (s) { so.observe(s); });
  }
})();
