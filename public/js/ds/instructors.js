/*
 * Instructors page (design system).
 *  - Gallery: a daisyUI carousel (scroll-snap, swipeable). Prev/next buttons scroll it; the counter and
 *    caption follow the slide in view. Clicking a slide opens the lightbox, a native <dialog class="modal">
 *    (focus trap and Escape come from the browser). Works without GSAP and with reduced motion.
 *  - Competition record (desktop, motion allowed): the belt panels scroll sideways while the section is
 *    pinned; progress bars fill and stripes draw in. A waiting panel's swatch is darkened by an overlay
 *    under its text, so the white text only gains contrast.
 *  - Coach bios: the buttons open their <dialog> with the browser's own command="show-modal"; browsers
 *    without it get the same from here.
 *  - Count-up on the "first place finishes" number.
 * Hooks: galStage, galSlide, galIdx, galCap, galPrev, galNext, lb, lbImg, lbIdx, lbCap, lbPrev, lbNext,
 *   beltSection, beltPin, beltTrack, beltPanel, beltDim, beltStripe, beltProg, countUp.
 */
(function () {
  var q = function (k, r) { return Array.prototype.slice.call((r || document).querySelectorAll('[data-a="' + k + '"]')); };
  var pad = function (n) { return String(n).padStart(2, '0'); };
  var RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var gsap = window.gsap, ST = window.ScrollTrigger;

  // Gallery
  var stage = q('galStage')[0], slides = q('galSlide');
  if (stage && slides.length) {
    var caps = (window.__ESA && window.__ESA.galleryCaps) || [];
    var idxEl = q('galIdx')[0], capEl = q('galCap')[0], gi = 0;
    var setIdx = function (i) {
      if (i === gi) return;
      gi = i;
      if (idxEl) idxEl.textContent = pad(i + 1);
      if (capEl) capEl.textContent = caps[i] || '';
    };
    var go = function (i) {
      i = (i + slides.length) % slides.length;
      stage.scrollTo({left: slides[i].offsetLeft, behavior: RM ? 'auto' : 'smooth'});
    };
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.intersectionRatio > 0.6) setIdx(slides.indexOf(e.target)); });
    }, {root: stage, threshold: [0.6]});
    slides.forEach(function (s) { io.observe(s); });
    var pv = q('galPrev')[0], nx = q('galNext')[0];
    if (pv) pv.addEventListener('click', function () { go(gi - 1); });
    if (nx) nx.addEventListener('click', function () { go(gi + 1); });

    // Lightbox
    var lb = q('lb')[0], lbImg = q('lbImg')[0], lbIdx = q('lbIdx')[0], lbCap = q('lbCap')[0], li = 0;
    if (lb && lbImg && lb.showModal) {
      var imgs = slides.map(function (s) { return s.querySelector('img'); });
      var show = function (i) {
        li = (i + slides.length) % slides.length;
        var im = imgs[li];
        lbImg.src = im.currentSrc || im.src;
        lbImg.alt = im.alt || '';
        if (lbIdx) lbIdx.textContent = pad(li + 1);
        if (lbCap) lbCap.textContent = caps[li] || '';
        if (gsap && !RM) gsap.fromTo(lbImg, {opacity: 0, scale: 0.98}, {opacity: 1, scale: 1, duration: 0.6, ease: 'expo.out'});
      };
      slides.forEach(function (s, i) { s.addEventListener('click', function () { show(i); lb.showModal(); }); });
      q('lbPrev')[0].addEventListener('click', function () { show(li - 1); });
      q('lbNext')[0].addEventListener('click', function () { show(li + 1); });
      lb.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowLeft') show(li - 1);
        if (e.key === 'ArrowRight') show(li + 1);
      });
      lb.addEventListener('close', function () { go(li); });
    }
  }

  // Coach bios
  if (!('commandForElement' in HTMLButtonElement.prototype)) {
    document.querySelectorAll('button[command="show-modal"]').forEach(function (b) {
      var d = document.getElementById(b.getAttribute('commandfor'));
      if (d && d.showModal) b.addEventListener('click', function () { d.showModal(); });
    });
  }

  if (!gsap || !ST || RM) return;
  gsap.registerPlugin(ST);

  // Gallery wipe-in
  if (stage) gsap.fromTo(stage, {clipPath: 'inset(0% 100% 0% 0%)'}, {clipPath: 'inset(0% 0% 0% 0%)', duration: 1.6, ease: 'expo.inOut', scrollTrigger: {trigger: stage, start: 'top 80%'}});

  // Competition record
  var sec = q('beltSection')[0], pin = q('beltPin')[0], track = q('beltTrack')[0];
  var desk = matchMedia('(min-width: 992px)').matches;
  if (sec && track && desk) {
    var dist = function () { return Math.max(0, track.scrollWidth - track.parentElement.clientWidth); };
    var progs = q('beltProg'), panels = q('beltPanel');
    var btl = gsap.timeline({scrollTrigger: {trigger: sec, pin: pin, start: 'top top', end: function () { return '+=' + (dist() + 200); }, scrub: 0.8, invalidateOnRefresh: true}});
    btl.to(track, {x: function () { return -dist(); }, ease: 'none', duration: 1}, 0);
    progs.forEach(function (p, i) { btl.fromTo(p, {scaleX: 0}, {scaleX: 1, ease: 'none', duration: 1 / progs.length}, i / progs.length); });
    panels.forEach(function (p, i) {
      var st = q('beltStripe', p), at = i === 0 ? 0 : Math.max(0, (i - 0.6) / (panels.length - 1));
      if (st.length) btl.from(st, {scaleX: 0, ease: 'none', stagger: 0.02, duration: 0.12}, at);
      if (i === 0) return;
      btl.from(q('beltDim', p), {opacity: 0.65, ease: 'none', duration: 0.25}, Math.max(0, (i - 1) / (panels.length - 1)));
    });
  } else if (sec) {
    q('beltPanel').forEach(function (p) {
      gsap.from(p, {y: 40, opacity: 0, duration: 1, ease: 'expo.out', scrollTrigger: {trigger: p, start: 'top 90%'}});
      gsap.from(q('beltStripe', p), {scaleX: 0, duration: 0.6, stagger: 0.08, ease: 'expo.out', scrollTrigger: {trigger: p, start: 'top 80%'}});
    });
  }

  q('countUp').forEach(function (el) {
    var o = {v: 0}, to = +el.dataset.to;
    gsap.to(o, {v: to, duration: 1.8, ease: 'power3.out', scrollTrigger: {trigger: el, start: 'top 85%'}, onUpdate: function () { el.textContent = Math.round(o.v); }});
  });
})();
