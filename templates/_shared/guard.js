/*
 * Vivran Technologies – template preview guard.
 * Templates are shown only as live previews inside vivrantechnologies.in/preview.html.
 * This script:
 *   - sends anyone who opens a template directly to its preview page,
 *   - turns off right-click, text selection, copying, dragging and the usual
 *     save / view-source / dev-tools shortcuts,
 *   - stops forms and outbound links in the dummy content from doing anything.
 * It is a deterrent for casual copying, not a security boundary.
 */
(function () {
  'use strict';
  var root = document.documentElement;
  var id = root.getAttribute('data-template') || '';
  var capture = /[?&]capture\b/.test(location.search);

  // Opened on its own (not inside the preview frame): go to the preview page.
  var framed = false;
  try { framed = window.self !== window.top; } catch (e) { framed = true; }
  if (!framed && !capture) {
    location.replace('../../preview.html' + (id ? '?t=' + encodeURIComponent(id) : ''));
    return;
  }

  // No selection, no image dragging.
  var st = document.createElement('style');
  st.textContent = 'html,body{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}' +
    'input,textarea,select{-webkit-user-select:text;user-select:text}' +
    'img,svg,picture{-webkit-user-drag:none;user-drag:none;pointer-events:auto}' +
    '.vt-toast{position:fixed;left:50%;bottom:24px;transform:translateX(-50%) translateY(20px);z-index:2147483647;' +
    'padding:12px 18px;border-radius:999px;background:#100d2b;color:#fff;font:600 14px/1.2 system-ui,sans-serif;' +
    'box-shadow:0 18px 40px -14px rgba(0,0,0,.5);opacity:0;transition:opacity .25s,transform .25s;pointer-events:none}' +
    '.vt-toast.on{opacity:1;transform:translateX(-50%)}';
  (document.head || root).appendChild(st);

  var toastEl, toastT;
  function toast(msg) {
    if (!document.body) return;
    if (!toastEl) { toastEl = document.createElement('div'); toastEl.className = 'vt-toast'; toastEl.setAttribute('role', 'status'); document.body.appendChild(toastEl); }
    toastEl.textContent = msg;
    toastEl.classList.add('on');
    clearTimeout(toastT);
    toastT = setTimeout(function () { toastEl.classList.remove('on'); }, 2200);
  }

  function isField(t) { return t && t.closest && t.closest('input,textarea,select,[contenteditable]'); }

  document.addEventListener('contextmenu', function (e) { e.preventDefault(); }, true);
  document.addEventListener('dragstart', function (e) { e.preventDefault(); }, true);
  document.addEventListener('selectstart', function (e) { if (!isField(e.target)) e.preventDefault(); }, true);
  ['copy', 'cut'].forEach(function (ev) {
    document.addEventListener(ev, function (e) { if (!isField(e.target)) { e.preventDefault(); toast('This is a template preview'); } }, true);
  });
  document.addEventListener('keydown', function (e) {
    var k = (e.key || '').toLowerCase();
    var mod = e.ctrlKey || e.metaKey;
    if (k === 'f12' ||
        (mod && ['s', 'u', 'p', 'a', 'c', 'x'].indexOf(k) !== -1 && !isField(e.target)) ||
        (mod && e.shiftKey && ['i', 'j', 'c', 'k'].indexOf(k) !== -1) ||
        (e.metaKey && e.altKey && ['i', 'j', 'c', 'u'].indexOf(k) !== -1)) {
      e.preventDefault();
      e.stopPropagation();
      toast('This is a template preview');
    }
  }, true);

  // Dummy content: forms and links that leave the page do nothing.
  document.addEventListener('submit', function (e) { e.preventDefault(); toast('Forms are disabled in this preview'); }, true);
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a) return;
    var href = a.getAttribute('href') || '';
    if (href.charAt(0) === '#') return;
    e.preventDefault();
    toast('Links are disabled in this preview');
  }, true);
})();
