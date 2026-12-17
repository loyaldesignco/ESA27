/* Shows the back-to-top button ([data-top]) once the page has scrolled most of a screen. */
(function () {
  var b = document.querySelector('[data-top]');
  if (!b) return;
  function upd() { b.toggleAttribute('data-shown', scrollY > innerHeight * 0.8); }
  addEventListener('scroll', upd, {passive: true});
  upd();
  b.addEventListener('click', function (e) {
    e.preventDefault();
    if (window.__lenis) window.__lenis.scrollTo(0, {duration: 1.4}); else scrollTo({top: 0, behavior: 'smooth'});
    var h = document.querySelector('h1');
    if (h) { h.setAttribute('tabindex', '-1'); setTimeout(function () { h.focus({preventScroll: true}); }, 900); }
  });
})();
