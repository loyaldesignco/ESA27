/*
 * Google Analytics 4 and Meta Pixel: page views, plus a lead for each free class booking. The IDs come from Sanity (Site settings → SEO defaults)
 * through window.__ESA.analytics; Shell.astro leaves this file out on noindex pages such as the waiver.
 * Runs only on the live domain (Site settings → Live site URL, with or without www), so visits to
 * localhost, previews and esa27.vercel.app are never counted.
 */
(function () {
  var C = (window.__ESA && window.__ESA.analytics) || {};
  var bare = function (h) { return String(h || '').toLowerCase().replace(/^www\./, ''); };
  if (!C.host || bare(location.hostname) !== bare(C.host)) return;

  // Page views and leads queue up at once; the trackers' own (large) files wait for the page to finish loading,
  // so they don't compete with the hero photo. They send whatever is queued when they arrive.
  function load(src) {
    var add = function () {
      var s = document.createElement('script');
      s.async = true;
      s.src = src;
      document.head.appendChild(s);
    };
    document.readyState === 'complete' ? add() : window.addEventListener('load', function () { setTimeout(add, 0); });
  }

  if (C.ga) {
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    window.gtag('config', C.ga);
    load('https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(C.ga));
  }

  if (C.pixel && !window.fbq) {
    // Meta's standard queue: calls made before fbevents.js arrives are replayed by it.
    var n = window.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); };
    if (!window._fbq) window._fbq = n;
    n.push = n;
    n.loaded = true;
    n.version = '2.0';
    n.queue = [];
    window.fbq('init', C.pixel);
    window.fbq('track', 'PageView');
    load('https://connect.facebook.net/en_US/fbevents.js');
  }

  // Called by ds/booking.js once a booking has gone through. Sends the event alone, never form details.
  window.ESALead = function () {
    if (C.ga) window.gtag('event', 'generate_lead');
    if (C.pixel) window.fbq('track', 'Lead');
  };
})();
