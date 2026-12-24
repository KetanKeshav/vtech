/* Template 09 – Catalyst */
(function () {
  'use strict';
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Header state
  var hdr = document.querySelector('.hdr');
  function onScroll() { if (hdr) hdr.classList.toggle('is-solid', window.scrollY > 10); }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Mobile nav
  var burger = document.getElementById('burger');
  var nav = document.getElementById('nav');
  function setNav(open) {
    if (!burger || !nav) return;
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    nav.classList.toggle('is-open', open);
  }
  if (burger) burger.addEventListener('click', function () { setNav(burger.getAttribute('aria-expanded') !== 'true'); });
  if (nav) nav.addEventListener('click', function (e) { if (e.target.closest('a')) setNav(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setNav(false); });

  // Countdown
  var cd = document.getElementById('countdown');
  if (cd) {
    var end = new Date(cd.getAttribute('data-deadline')).getTime();
    var units = {};
    ['d', 'h', 'm', 's'].forEach(function (u) { units[u] = cd.querySelector('[data-u="' + u + '"]'); });
    var pad = function (n) { return (n < 10 ? '0' : '') + n; };
    var tick = function () {
      var diff = Math.max(0, end - Date.now());
      var s = Math.floor(diff / 1000);
      units.d.textContent = pad(Math.floor(s / 86400));
      units.h.textContent = pad(Math.floor((s % 86400) / 3600));
      units.m.textContent = pad(Math.floor((s % 3600) / 60));
      units.s.textContent = pad(s % 60);
    };
    tick();
    setInterval(tick, 1000);
  }

  // Accordion
  var acc = document.getElementById('acc');
  if (acc) {
    acc.addEventListener('click', function (e) {
      var btn = e.target.closest('.acc__btn');
      if (!btn) return;
      var item = btn.closest('.acc__item');
      var panel = document.getElementById(btn.getAttribute('aria-controls'));
      var open = btn.getAttribute('aria-expanded') === 'true';
      btn.setAttribute('aria-expanded', open ? 'false' : 'true');
      item.classList.toggle('is-open', !open);
      if (panel) panel.hidden = open;
    });
  }

  // CSS-drawn QR codes (decorative, deterministic)
  function drawQR(el) {
    var seed = parseInt(el.getAttribute('data-seed'), 10) || 1;
    var rnd = function () { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
    var N = 21, html = '';
    function finder(r, c, R, C) {
      var y = r - R, x = c - C;
      if (y < 0 || x < 0 || y > 6 || x > 6) return null;
      if (y === 0 || y === 6 || x === 0 || x === 6) return true;
      if (y >= 2 && y <= 4 && x >= 2 && x <= 4) return true;
      return false;
    }
    for (var r = 0; r < N; r++) {
      for (var c = 0; c < N; c++) {
        var f = finder(r, c, 0, 0);
        if (f === null) f = finder(r, c, 0, N - 7);
        if (f === null) f = finder(r, c, N - 7, 0);
        var on;
        if (f !== null) on = f;
        else if ((r === 7 && c < 8) || (c === 7 && r < 8) || (r === 7 && c > N - 9) || (c === N - 8 && r < 8) || (r === N - 8 && c < 8) || (c === 7 && r > N - 9)) on = false;
        else if (r === 6 || c === 6) on = (r + c) % 2 === 0;
        else on = rnd() > 0.52;
        html += on ? '<i></i>' : '<i class="o"></i>';
      }
    }
    el.innerHTML = html;
  }
  Array.prototype.forEach.call(document.querySelectorAll('.qr'), drawQR);

  // Reveal on scroll + seats bar
  var targets = document.querySelectorAll('.reveal, .seats__bar');
  if (reduce || !('IntersectionObserver' in window)) {
    Array.prototype.forEach.call(targets, function (el) { el.classList.add('is-in'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    Array.prototype.forEach.call(targets, function (el) { io.observe(el); });
  }

  // Active nav link
  var links = Array.prototype.slice.call(document.querySelectorAll('.nav a[href^="#"]:not(.btn)'));
  var secs = links.map(function (a) { return document.querySelector(a.getAttribute('href')); }).filter(Boolean);
  if ('IntersectionObserver' in window && secs.length) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        links.forEach(function (a) { a.classList.toggle('is-active', a.getAttribute('href') === '#' + en.target.id); });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    secs.forEach(function (s) { spy.observe(s); });
  }
})();
