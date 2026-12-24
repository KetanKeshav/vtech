/* Template 01 – Meridian: interactions (vanilla JS) */
(function () {
  'use strict';
  document.documentElement.classList.add('js');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Sticky nav state + back-to-top */
  var nav = document.getElementById('nav');
  var totop = document.getElementById('totop');
  function onScroll() {
    var stuck = nav.getBoundingClientRect().top <= 0 && window.scrollY > 40;
    nav.classList.toggle('is-stuck', stuck);
    totop.classList.toggle('is-on', window.scrollY > 700);
    if (window.scrollY < 300 && links) links.forEach(function (a, i) { a.classList.toggle('is-active', i === 0); });
  }
  var links = null;
  window.addEventListener('scroll', onScroll, { passive: true });

  /* Mobile menu */
  var burger = document.getElementById('burger');
  var menu = document.getElementById('menu');
  function setMenu(open) {
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    menu.classList.toggle('is-open', open);
  }
  burger.addEventListener('click', function () { setMenu(burger.getAttribute('aria-expanded') !== 'true'); });
  menu.addEventListener('click', function (e) {
    var a = e.target.closest('a');
    if (!a) return;
    var li = a.parentElement;
    if (li.classList.contains('dd') && window.innerWidth <= 1100) {
      e.preventDefault();
      li.classList.toggle('is-open');
      return;
    }
    setMenu(false);
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });

  /* Active link on scroll */
  links = Array.prototype.slice.call(menu.querySelectorAll(':scope > ul > li > a[href^="#"]'));
  var sections = links.map(function (a) { return document.querySelector(a.getAttribute('href')); });
  if ('IntersectionObserver' in window) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        links.forEach(function (a, i) { a.classList.toggle('is-active', sections[i] === en.target); });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach(function (s) { if (s && s.id !== 'top') spy.observe(s); });
  }
  onScroll();

  /* Hero carousel */
  var slides = Array.prototype.slice.call(document.querySelectorAll('#heroSlides .slide'));
  var dotsWrap = document.getElementById('heroDots');
  var hero = document.querySelector('.hero');
  var cur = 0, timer = null;
  slides.forEach(function (s, i) {
    var b = document.createElement('button');
    b.setAttribute('role', 'tab');
    b.setAttribute('aria-label', 'Go to slide ' + (i + 1));
    b.addEventListener('click', function () { go(i); restart(); });
    dotsWrap.appendChild(b);
  });
  var dots = dotsWrap.querySelectorAll('button');
  function go(n) {
    cur = (n + slides.length) % slides.length;
    slides.forEach(function (s, i) {
      var on = i === cur;
      s.classList.toggle('is-active', on);
      s.setAttribute('aria-hidden', on ? 'false' : 'true');
      if ('inert' in s) s.inert = !on;
      dots[i].setAttribute('aria-selected', on ? 'true' : 'false');
    });
    hero.classList.toggle('on-light', slides[cur].classList.contains('slide--cfp'));
  }
  function restart() {
    clearInterval(timer);
    if (!reduce) timer = setInterval(function () { go(cur + 1); }, 7000);
  }
  document.getElementById('heroPrev').addEventListener('click', function () { go(cur - 1); restart(); });
  document.getElementById('heroNext').addEventListener('click', function () { go(cur + 1); restart(); });
  hero.addEventListener('mouseenter', function () { clearInterval(timer); });
  hero.addEventListener('mouseleave', restart);
  hero.addEventListener('focusin', function () { clearInterval(timer); });
  var sx = null;
  hero.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; }, { passive: true });
  hero.addEventListener('touchend', function (e) {
    if (sx === null) return;
    var dx = e.changedTouches[0].clientX - sx;
    if (Math.abs(dx) > 50 && !e.target.closest('.plen__row')) { go(cur + (dx < 0 ? 1 : -1)); restart(); }
    sx = null;
  });
  go(0); restart();

  /* Countdown */
  var cd = document.getElementById('countdown');
  if (cd) {
    var target = new Date(cd.getAttribute('data-target')).getTime();
    var u = {};
    ['d', 'h', 'm', 's'].forEach(function (k) { u[k] = cd.querySelector('[data-u="' + k + '"]'); });
    var pad = function (n, l) { n = String(n); while (n.length < l) n = '0' + n; return n; };
    var tick = function () {
      var diff = Math.max(0, target - Date.now());
      var s = Math.floor(diff / 1000);
      u.d.textContent = pad(Math.floor(s / 86400), 3);
      u.h.textContent = pad(Math.floor(s % 86400 / 3600), 2);
      u.m.textContent = pad(Math.floor(s % 3600 / 60), 2);
      u.s.textContent = pad(s % 60, 2);
    };
    tick(); setInterval(tick, 1000);
  }

  /* Special sessions carousel */
  document.querySelectorAll('[data-carousel]').forEach(function (c) {
    var track = c.querySelector('.carousel__track');
    var step = function () { var card = track.firstElementChild; return card.getBoundingClientRect().width + 24; };
    c.querySelector('.carousel__btn--prev').addEventListener('click', function () {
      if (track.scrollLeft <= 4) track.scrollLeft = track.scrollWidth; else track.scrollBy({ left: -step(), behavior: reduce ? 'auto' : 'smooth' });
    });
    c.querySelector('.carousel__btn--next').addEventListener('click', function () {
      if (track.scrollLeft + track.clientWidth >= track.scrollWidth - 4) track.scrollTo({ left: 0, behavior: reduce ? 'auto' : 'smooth' });
      else track.scrollBy({ left: step(), behavior: reduce ? 'auto' : 'smooth' });
    });
  });

  /* Programme tabs */
  var tabs = Array.prototype.slice.call(document.querySelectorAll('.tabs [role="tab"]'));
  function selectTab(t) {
    tabs.forEach(function (x) {
      var on = x === t;
      x.classList.toggle('is-on', on);
      x.setAttribute('aria-selected', on ? 'true' : 'false');
      x.tabIndex = on ? 0 : -1;
      document.getElementById(x.getAttribute('aria-controls')).hidden = !on;
    });
  }
  tabs.forEach(function (t, i) {
    t.addEventListener('click', function () { selectTab(t); });
    t.addEventListener('keydown', function (e) {
      var n = e.key === 'ArrowRight' ? i + 1 : e.key === 'ArrowLeft' ? i - 1 : null;
      if (n === null) return;
      var nt = tabs[(n + tabs.length) % tabs.length];
      nt.focus(); selectTab(nt);
    });
  });

  /* Reveal on scroll */
  var rev = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px' });
    rev.forEach(function (el, i) { el.style.transitionDelay = (i % 4) * 70 + 'ms'; io.observe(el); });
  } else {
    rev.forEach(function (el) { el.classList.add('is-in'); });
  }
})();
