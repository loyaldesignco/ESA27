/*
 * Black belts (design system). The grid is rendered at build time from Sanity. Degrees roll over on
 * each promotion anniversary, so in the browser this recalculates every card from window.SouzaRoster
 * (/js/roster.js): degree, rank line, stripes and order. Filtering is CSS only (radio buttons +
 * group-has), so nothing here is needed for it. Also adds ItemList structured data.
 */
(function () {
  var R = window.SouzaRoster, grid = document.querySelector('[data-bb-grid]');
  if (!R || !grid) return;
  var L = R.list(), cards = {};
  Array.prototype.forEach.call(grid.children, function (c) { cards[c.getAttribute('data-name')] = c; });
  L.forEach(function (p) {
    var c = cards[p.name];
    if (!c) return;
    c.setAttribute('data-deg', p.degree);
    var rank = c.querySelector('[data-rank]');
    if (rank) rank.textContent = p.short;
    var tab = c.querySelector('[data-tab]');
    if (tab && tab.children.length !== p.degree) {
      tab.innerHTML = new Array(p.degree + 1).join('<span data-a="beltStripe" class="w-1.5 origin-bottom bg-base-100"></span>');
    }
    grid.appendChild(c);
  });
  var ld = document.createElement('script');
  ld.type = 'application/ld+json';
  ld.textContent = JSON.stringify({'@context': 'https://schema.org', '@type': 'ItemList', name: 'Black belts promoted at Emerson Souza Brazilian Jiu-Jitsu, Baldwin NY', numberOfItems: L.length,
    itemListElement: L.map(function (p, i) { return {'@type': 'ListItem', position: i + 1, item: {'@type': 'Person', name: p.name, award: p.rank}}; })});
  document.head.appendChild(ld);

  if (!window.gsap || !window.ScrollTrigger || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  document.querySelectorAll('[data-a="beltStripe"]').forEach(function (s) {
    window.gsap.from(s, {scaleY: 0, duration: 0.8, ease: 'expo.out', scrollTrigger: {trigger: s, start: 'top 92%'}});
  });
})();
