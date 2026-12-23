(() => {
  'use strict';

  const doc = document.documentElement;
  doc.classList.add('js');

  /* Header border once the page scrolls */
  const header = document.querySelector('.site-header');
  const onScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 8);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  /* Mobile navigation */
  const toggle = document.querySelector('.nav-toggle');
  const nav = document.getElementById('nav');
  const setNav = (open) => {
    toggle.setAttribute('aria-expanded', String(open));
    nav.classList.toggle('is-open', open);
  };
  toggle.addEventListener('click', () => setNav(toggle.getAttribute('aria-expanded') !== 'true'));
  nav.addEventListener('click', (e) => { if (e.target.closest('a')) setNav(false); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setNav(false); });

  /* Highlight the nav link for the section in view */
  const links = [...nav.querySelectorAll('a[href^="#"]:not(.btn)')];
  const sections = links.map((a) => document.querySelector(a.hash)).filter(Boolean);
  if ('IntersectionObserver' in window) {
    const spy = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        links.forEach((a) => a.classList.toggle('is-active', a.hash === '#' + entry.target.id));
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach((s) => spy.observe(s));

    /* Gentle reveal for section content */
    const targets = document.querySelectorAll('.section-head, .service, .pkg, .timeline li, .principle, .case, .faq-list, .form, .intro-grid > div');
    const reveal = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-in');
        reveal.unobserve(entry.target);
      });
    }, { rootMargin: '0px 0px -8% 0px' });
    targets.forEach((el) => { el.classList.add('reveal'); reveal.observe(el); });
  }

  /* Package links pre-select the event type in the form */
  const typeSelect = document.getElementById('f-type');
  if (typeSelect) document.querySelectorAll('[data-pkg]').forEach((a) => {
    a.addEventListener('click', () => {
      const wanted = a.getAttribute('data-pkg');
      [...typeSelect.options].forEach((o) => { if (o.text === wanted) typeSelect.value = o.value; });
    });
  });

  /* Enquiry form: post to the PHP handler; if the host can't run PHP,
     fall back to a pre-filled email so no enquiry is ever lost. */
  const form = document.getElementById('enquiry');
  if (form) {
  const status = form.querySelector('.form-status');
  const button = form.querySelector('button[type="submit"]');
  const TO = 'vivrantechnologies@gmail.com';

  const setStatus = (msg, kind) => {
    status.textContent = msg;
    status.className = 'form-status' + (kind ? ' ' + kind : '');
  };

  const validate = () => {
    let ok = true;
    form.querySelectorAll('[required]').forEach((input) => {
      const valid = input.value.trim() !== '' && input.checkValidity();
      input.closest('.field').classList.toggle('is-invalid', !valid);
      if (!valid && ok) { input.focus(); ok = false; }
    });
    return ok;
  };

  const mailtoFallback = (data) => {
    const body = [
      `Name: ${data.get('name')}`,
      `Email: ${data.get('email')}`,
      `Organisation: ${data.get('organisation') || '-'}`,
      `Phone: ${data.get('phone') || '-'}`,
      `Event type: ${data.get('event_type')}`,
      `Tentative dates: ${data.get('dates') || '-'}`,
      '',
      data.get('message'),
    ].join('\n');
    window.location.href = `mailto:${TO}?subject=${encodeURIComponent('Event enquiry — ' + data.get('event_type'))}&body=${encodeURIComponent(body)}`;
  };

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!validate()) { setStatus('Please fill in your name, a valid email and a short message.', 'err'); return; }

    const data = new FormData(form);
    button.disabled = true;
    setStatus('Sending…');

    try {
      const res = await fetch(form.action, { method: 'POST', body: data, headers: { Accept: 'application/json' } });
      const json = res.ok ? await res.json().catch(() => null) : null;
      if (json && json.ok) {
        form.reset();
        setStatus('Thank you — your enquiry is with us. We usually reply within one working day.', 'ok');
        return;
      }
      throw new Error('handler unavailable');
    } catch (_) {
      setStatus('Opening your email app with the details filled in…', 'ok');
      mailtoFallback(data);
    } finally {
      button.disabled = false;
    }
  });

  form.addEventListener('input', (e) => {
    const field = e.target.closest('.field');
    if (field && field.classList.contains('is-invalid') && e.target.checkValidity() && e.target.value.trim()) {
      field.classList.remove('is-invalid');
    }
  });

  }

  /* Legal pages: highlight the table-of-contents entry for the section in view */
  const toc = document.querySelector('.toc');
  if (toc && 'IntersectionObserver' in window) {
    const tocLinks = [...toc.querySelectorAll('a')];
    const tocSpy = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        tocLinks.forEach((a) => a.classList.toggle('is-active', a.hash === '#' + entry.target.id));
      });
    }, { rootMargin: '-20% 0px -70% 0px' });
    tocLinks.forEach((a) => { const t = document.querySelector(a.hash); if (t) tocSpy.observe(t); });
  }

  const year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();
})();
