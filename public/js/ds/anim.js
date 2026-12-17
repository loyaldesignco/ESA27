/*
 * Shared motion for design-system pages (GSAP + ScrollTrigger), driven by data-a hooks:
 *   nav, heroTitle (its data-a="line" children), heroCard, heroCta, split (headline lines on scroll),
 *   rise, row, card, tile, day, town (fade and slide in on scroll), data-mag (magnetic buttons),
 *   vline/hline (hero rules drawing in), scrollLine (looping scroll cue), marquee (scroll-boosted loop).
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
  tl.from(q('nav'), {yPercent: -100, duration: 1.1}, 0)
    .from(q('vline'), {scaleY: 0, transformOrigin: 'top', duration: 1.8, stagger: 0.15, ease: 'expo.inOut'}, 0)
    .from(q('hline'), {scaleX: 0, transformOrigin: 'left', duration: 1.8, ease: 'expo.inOut'}, 0.25);
  var title = q('heroTitle')[0];
  if (title) tl.from(q('line', title), {yPercent: 118, duration: 1.4, stagger: 0.09}, 0.3);
  tl.from(q('heroCta'), {yPercent: 60, opacity: 0, duration: 1.1}, 1);
  tl.from(q('heroCard'), {yPercent: 14, opacity: 0, duration: 1.2, stagger: 0.1}, 0.7);

  // Hero cut-out: the figure wipes up into view and settles from a slight zoom, then drifts on scroll.
  var IO = 'expo.inOut', desk = matchMedia('(min-width: 992px)').matches;
  var figWrap = q('heroFigWrap'), fig = q('heroFig'), hero = q('hero')[0];
  if (figWrap.length) {
    tl.fromTo(figWrap, {clipPath: 'inset(100% 0% 0% 0%)'}, {clipPath: 'inset(0% 0% 0% 0%)', duration: 1.6, ease: IO}, 0.4).from(fig, {scale: 1.2, duration: 2}, 0.4);
    if (hero && desk) gsap.to(fig, {yPercent: 8, ease: 'none', scrollTrigger: {trigger: hero, start: 'top top', end: 'bottom top', scrub: 0.6}});
  }
  tl.from(q('corner'), {scale: 0, transformOrigin: 'top left', duration: 1.1}, 1.1);

  var sl = q('scrollLine');
  if (sl.length) gsap.timeline({repeat: -1, repeatDelay: 0.3})
    .fromTo(sl, {scaleY: 0, transformOrigin: 'top'}, {scaleY: 1, duration: 0.9, ease: IO})
    .to(sl, {scaleY: 0, transformOrigin: 'bottom', duration: 0.9, ease: IO});

  // Marquee: an endless loop that speeds up with scroll velocity and follows scroll direction.
  q('marquee').forEach(function (m) {
    var loop = gsap.to(m, {xPercent: -50, repeat: -1, duration: 34, ease: 'none'});
    loop.totalTime(loop.duration() * 200);
    ST.create({start: 0, end: 'max', onUpdate: function (st) {
      var dir = st.direction, boost = 1 + Math.min(Math.abs(st.getVelocity()) / 220, 6);
      gsap.to(loop, {timeScale: dir * boost, duration: 0.2, overwrite: true, onComplete: function () { gsap.to(loop, {timeScale: dir, duration: 1.4, ease: 'power2.out'}); }});
    }});
  });

  // Portrait panels: wipe open when scrolled to, then a slow parallax zoom.
  q('portraitWrap').forEach(function (pw) {
    var opened = false;
    var open = function () { if (opened) return; opened = true; gsap.fromTo(pw, {clipPath: 'inset(0% 0% 100% 0%)'}, {clipPath: 'inset(0% 0% 0% 0%)', duration: 1.6, ease: IO}); };
    gsap.set(pw, {clipPath: 'inset(0% 0% 100% 0%)'});
    ST.create({trigger: pw, start: 'top 85%', once: true, onEnter: open});
    setTimeout(open, 6000);
    var img = q('portrait', pw);
    if (img.length) gsap.fromTo(img, {scale: 1.2, yPercent: -5}, {scale: 1.05, yPercent: 5, ease: 'none', scrollTrigger: {trigger: pw, start: 'top bottom', end: 'bottom top', scrub: true}});
    var badge = q('badge', pw);
    if (badge.length) gsap.from(badge, {xPercent: -101, duration: 1.1, ease: E, scrollTrigger: {trigger: pw, start: 'top 50%'}});
  });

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
  reveal('town', {y: 24, opacity: 0});

  document.querySelectorAll('[data-mag]').forEach(function (el) {
    var xT = gsap.quickTo(el, 'x', {duration: 0.6, ease: 'power3'}), yT = gsap.quickTo(el, 'y', {duration: 0.6, ease: 'power3'});
    el.addEventListener('mousemove', function (e) { var b = el.getBoundingClientRect(); xT((e.clientX - b.left - b.width / 2) * 0.3); yT((e.clientY - b.top - b.height / 2) * 0.4); });
    el.addEventListener('mouseleave', function () { xT(0); yT(0); });
  });

  // Round cursor that follows the pointer and opens into a ring over links and buttons (fine pointers only).
  if (matchMedia('(pointer: fine)').matches) {
    var c = document.createElement('div');
    c.setAttribute('aria-hidden', 'true');
    c.className = 'pointer-events-none fixed top-0 left-0 z-[9999] -mt-[5px] -ml-[5px] size-2.5 rounded-full border border-primary bg-primary opacity-0';
    document.body.appendChild(c);
    var cx = gsap.quickTo(c, 'x', {duration: 0.45, ease: 'power3'}), cy = gsap.quickTo(c, 'y', {duration: 0.45, ease: 'power3'}), big = false;
    window.addEventListener('mousemove', function (e) {
      cx(e.clientX); cy(e.clientY); c.style.opacity = 1;
      var hit = !!(e.target.closest && e.target.closest('a,button,label,[role=button]'));
      if (hit !== big) {
        big = hit;
        gsap.to(c, {width: hit ? 52 : 10, height: hit ? 52 : 10, margin: hit ? '-26px 0 0 -26px' : '-5px 0 0 -5px', backgroundColor: hit ? 'transparent' : '', duration: 0.45, ease: E});
      }
    });
    document.addEventListener('mouseleave', function () { c.style.opacity = 0; });
  }

  window.addEventListener('load', function () { ST.refresh(); });
})();
