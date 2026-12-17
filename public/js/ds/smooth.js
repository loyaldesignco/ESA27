/* Smooth scrolling (Lenis), tied to GSAP's ticker so ScrollTrigger stays in sync. Off with reduced motion. */
window.addEventListener('load', function () {
  if (!window.Lenis || window.__lenis || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var l = new Lenis({duration: 1.15, easing: function (t) { return Math.min(1, 1.001 - Math.pow(2, -10 * t)); }, smoothWheel: true});
  window.__lenis = l;
  if (window.gsap && window.ScrollTrigger) {
    l.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(function (t) { l.raf(t * 1000); });
    gsap.ticker.lagSmoothing(0);
  } else {
    (function r(t) { l.raf(t); requestAnimationFrame(r); })(performance.now());
  }
});
