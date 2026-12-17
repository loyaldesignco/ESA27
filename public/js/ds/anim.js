/*
 * Shared motion for design-system pages (GSAP + ScrollTrigger), driven by data-a hooks:
 *   nav, heroTitle (its data-a="line" children), heroCard, heroCta, split (headline lines on scroll),
 *   rise, row, card, tile, day (fade and slide in on scroll), data-mag (magnetic buttons).
 * Reveals use opacity, not autoAlpha: content waiting to animate stays visible to the keyboard and
 * screen readers, so Tab never skips it. Nothing runs with prefers-reduced-motion.
 */
(function () {
  if (!window.gsap || !window.ScrollTrigger) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var gsap = window.gsap, ST = window.ScrollTrigger;
  gsap.registerPlugin(ST);
  var q = function (k, r) { return Array.prototype.slice.call((r || document).querySelectorAll('[data-a="' + k + '"]')); };
  var E = 'expo.out';

  var tl = gsap.timeline({defaults: {ease: E}});
  tl.from(q('nav'), {yPercent: -100, duration: 1.1}, 0);
  var title = q('heroTitle')[0];
  if (title) tl.from(q('line', title), {yPercent: 118, duration: 1.4, stagger: 0.09}, 0.3);
  tl.from(q('heroCta'), {yPercent: 60, opacity: 0, duration: 1.1}, 1);
  tl.from(q('heroCard'), {yPercent: 14, opacity: 0, duration: 1.2, stagger: 0.1}, 0.7);

  q('split').forEach(function (h) {
    gsap.from(q('line', h), {yPercent: 118, duration: 1.3, stagger: 0.09, ease: E, scrollTrigger: {trigger: h, start: 'top 86%'}});
  });

  function reveal(k, from) {
    var els = q(k);
    if (!els.length) return;
    gsap.set(els, from);
    ST.batch(els, {start: 'top 92%', once: true, onEnter: function (b) {
      gsap.to(b, {y: 0, yPercent: 0, opacity: 1, duration: 1.1, stagger: 0.08, ease: E});
    }});
  }
  reveal('rise', {y: 36, opacity: 0});
  reveal('row', {y: 24, opacity: 0});
  reveal('card', {y: 48, opacity: 0});
  reveal('tile', {y: 30, opacity: 0});
  reveal('day', {yPercent: 12, opacity: 0});

  document.querySelectorAll('[data-mag]').forEach(function (el) {
    var xT = gsap.quickTo(el, 'x', {duration: 0.6, ease: 'power3'}), yT = gsap.quickTo(el, 'y', {duration: 0.6, ease: 'power3'});
    el.addEventListener('mousemove', function (e) { var b = el.getBoundingClientRect(); xT((e.clientX - b.left - b.width / 2) * 0.3); yT((e.clientY - b.top - b.height / 2) * 0.4); });
    el.addEventListener('mouseleave', function () { xT(0); yT(0); });
  });

  // Square cursor that follows the pointer and opens up over links and buttons (fine pointers only).
  if (matchMedia('(pointer: fine)').matches) {
    var c = document.createElement('div');
    c.setAttribute('aria-hidden', 'true');
    c.className = 'pointer-events-none fixed top-0 left-0 z-[9999] -mt-[5px] -ml-[5px] size-2.5 border border-primary bg-primary opacity-0';
    document.body.appendChild(c);
    var cx = gsap.quickTo(c, 'x', {duration: 0.45, ease: 'power3'}), cy = gsap.quickTo(c, 'y', {duration: 0.45, ease: 'power3'}), big = false;
    window.addEventListener('mousemove', function (e) {
      cx(e.clientX); cy(e.clientY); c.style.opacity = 1;
      var hit = !!(e.target.closest && e.target.closest('a,button,label,[role=button]'));
      if (hit !== big) {
        big = hit;
        gsap.to(c, {width: hit ? 52 : 10, height: hit ? 52 : 10, margin: hit ? '-26px 0 0 -26px' : '-5px 0 0 -5px', backgroundColor: hit ? 'transparent' : '', rotate: hit ? 45 : 0, duration: 0.45, ease: E});
      }
    });
    document.addEventListener('mouseleave', function () { c.style.opacity = 0; });
  }

  window.addEventListener('load', function () { ST.refresh(); });
})();
