/*
 * Keyboard support for the CSS-only mobile drawer (#nav-drawer). The menu opens and closes without this
 * script; it adds Enter/Space on the Menu/Close buttons, Escape to close, aria-expanded, keeps the
 * page behind out of reach while open, moves focus in and back, and pauses smooth scrolling.
 */
(function () {
  var box = document.getElementById('nav-drawer'), menu = document.getElementById('mobile-menu');
  if (!box || !menu) return;
  var page = document.querySelector('.drawer-content'), opener = document.querySelector('[aria-controls="mobile-menu"]');
  function sync() {
    var open = box.checked;
    if (opener) opener.setAttribute('aria-expanded', open ? 'true' : 'false');
    menu.inert = !open;
    if (page) page.inert = open;
    var l = window.__lenis; if (l && typeof l === 'object') open ? l.stop() : l.start();
    if (open) { var first = menu.querySelector('[data-menu-toggle]'); if (first) [60, 350].forEach(function (ms) { setTimeout(function () { if (box.checked && !menu.contains(document.activeElement)) first.focus(); }, ms); }); }
    else if (opener && menu.contains(document.activeElement)) opener.focus();
  }
  document.querySelectorAll('[data-menu-toggle]').forEach(function (t) {
    t.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); box.checked = !box.checked; sync(); }
    });
  });
  box.addEventListener('change', sync);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && box.checked) { box.checked = false; sync(); } });
  menu.querySelectorAll('a').forEach(function (a) { a.addEventListener('click', function () { box.checked = false; sync(); }); });
  addEventListener('resize', function () { if (box.checked && innerWidth >= 992) { box.checked = false; sync(); } });
  menu.inert = true;
})();
