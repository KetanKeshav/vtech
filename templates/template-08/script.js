/* Template 08 – Horizon */
(function () {
  'use strict';
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var DAY = 864e5;

  /* header state */
  var hdr = document.querySelector('.hdr');
  function onScroll() { hdr.classList.toggle('is-solid', window.scrollY > 10); }
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  /* mobile nav */
  var burger = document.getElementById('burger');
  var nav = document.getElementById('nav');
  function setNav(open) {
    nav.classList.toggle('is-open', open);
    document.body.classList.toggle('nav-open', open);
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  }
  burger.addEventListener('click', function () { setNav(!nav.classList.contains('is-open')); });
  nav.addEventListener('click', function (e) { if (e.target.closest('a')) setNav(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setNav(false); });
  window.addEventListener('resize', function () { if (window.innerWidth > 1024) setNav(false); });

  /* countdown */
  var target = new Date('2027-12-09T09:00:00+05:30').getTime();
  var cd = {};
  document.querySelectorAll('#countdown [data-u]').forEach(function (el) { cd[el.getAttribute('data-u')] = el; });
  function pad(n, l) { n = String(n); while (n.length < l) n = '0' + n; return n; }
  function tick() {
    var s = Math.max(0, Math.floor((target - Date.now()) / 1000));
    cd.d.textContent = pad(Math.floor(s / 86400), 3);
    cd.h.textContent = pad(Math.floor(s % 86400 / 3600), 2);
    cd.m.textContent = pad(Math.floor(s % 3600 / 60), 2);
  }
  tick();
  setInterval(tick, 15000);

  /* timeline: progress line + "today" marker */
  var items = Array.prototype.slice.call(document.querySelectorAll('.tl__i'));
  var prog = document.getElementById('tlProg');
  var today = document.getElementById('tlToday');
  var line = prog.parentElement;
  function placeToday() {
    var now = Date.now();
    var lineBox = line.getBoundingClientRect();
    // anchor points: start of line (90 days before first milestone) then each milestone dot
    var pts = [{ t: new Date(items[0].getAttribute('data-date')).getTime() - 90 * DAY, x: 0 }];
    items.forEach(function (li) {
      var b = li.getBoundingClientRect();
      pts.push({ t: new Date(li.getAttribute('data-date')).getTime(), x: b.left - lineBox.left + 5 });
      li.classList.toggle('is-past', new Date(li.getAttribute('data-date')).getTime() < now);
    });
    var x = 0;
    if (now <= pts[0].t) x = 0;
    else if (now >= pts[pts.length - 1].t) x = pts[pts.length - 1].x;
    else {
      for (var i = 1; i < pts.length; i++) {
        if (now <= pts[i].t) {
          var f = (now - pts[i - 1].t) / (pts[i].t - pts[i - 1].t);
          x = pts[i - 1].x + f * (pts[i].x - pts[i - 1].x);
          break;
        }
      }
    }
    x = Math.max(x, 26);
    prog.style.width = x + 'px';
    today.style.left = x + 'px';
  }
  placeToday();
  window.addEventListener('resize', placeToday);

  /* currency toggle */
  var table = document.querySelector('.ft');
  var curWrap = document.querySelector('.cur');
  var curBtns = Array.prototype.slice.call(document.querySelectorAll('.cur__b'));
  function setCur(c) {
    curBtns.forEach(function (b) {
      var on = b.getAttribute('data-cur') === c;
      b.classList.toggle('is-on', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    curWrap.classList.toggle('is-usd', c === 'usd');
    function apply() {
      table.setAttribute('data-cur', c);
      table.querySelectorAll('td[data-inr]').forEach(function (td) {
        var v = td.getAttribute('data-' + c);
        td.textContent = v;
        td.classList.toggle('na', v === '–');
      });
      table.classList.remove('swap');
    }
    if (reduce) { apply(); return; }
    table.classList.add('swap');
    setTimeout(apply, 220);
  }
  curBtns.forEach(function (b) { b.addEventListener('click', function () { setCur(b.getAttribute('data-cur')); }); });
  table.querySelectorAll('td[data-inr]').forEach(function (td) { td.classList.toggle('na', td.getAttribute('data-inr') === '–'); });

  /* reveal */
  var revs = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.classList.add('is-in');
        io.unobserve(e.target);
        if (e.target.id === 'timeline') placeToday();
      });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.06 });
    revs.forEach(function (el) { io.observe(el); });
  } else {
    revs.forEach(function (el) { el.classList.add('is-in'); });
  }

  /* active nav */
  var links = Array.prototype.slice.call(document.querySelectorAll('.nav ul a'));
  if ('IntersectionObserver' in window) {
    var io2 = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        links.forEach(function (a) { a.classList.toggle('is-active', a.getAttribute('href') === '#' + e.target.id); });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    links.forEach(function (a) { var s = document.querySelector(a.getAttribute('href')); if (s) io2.observe(s); });
  }
})();
