/*
 * Live schedule for design-system pages. The classes are already in the page (rendered from Sanity at
 * build time); this only works out "now" in Baldwin's time zone and, every minute:
 *  - fills the "Up next" card ([data-live="today|name|group|time|when|countdown"])
 *  - marks each class [data-cls][data-day][data-h] with data-state="past" (started today) or "next"
 *  - marks today's column in the week grid ([data-week-day]) with aria-current="date"
 *  - on first run, opens today's tab ([data-tab-day]); Sunday opens Monday
 */
(function () {
  var DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  var TZ = 'America/New_York';
  var S = (window.__ESA && window.__ESA.schedule) || {};
  var opened = false;

  function nowInBaldwin() {
    var parts = {};
    new Intl.DateTimeFormat('en-US', {timeZone: TZ, weekday: 'short', hour: 'numeric', minute: 'numeric', hourCycle: 'h23', month: 'long', day: 'numeric'})
      .formatToParts(new Date()).forEach(function (p) { parts[p.type] = p.value; });
    var dow = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(parts.weekday);
    return {dow: dow, h: (+parts.hour % 24) + (+parts.minute) / 60, date: parts.month + ' ' + parts.day};
  }
  function fmt(h) {
    var hh = Math.floor(h), mm = Math.round((h - hh) * 60);
    return (hh % 12 || 12) + ':' + String(mm).padStart(2, '0') + ' ' + (hh >= 12 ? 'PM' : 'AM');
  }

  function live() {
    var now = nowInBaldwin(), next = null;
    for (var off = 0; off < 8 && !next; off++) {
      var dow = (now.dow + off) % 7, day = S[dow] || [];
      for (var i = 0; i < day.length; i++) {
        if (off === 0 && day[i][0] <= now.h) continue;
        next = {h: day[i][0], name: day[i][1], group: day[i][2], off: off, dow: dow};
        break;
      }
    }
    var mins = next ? Math.round((next.off * 24 + next.h - now.h) * 60) : 0;
    var vals = {
      today: DAYS[now.dow] + ' \u00b7 ' + now.date,
      name: next ? next.name : 'See the schedule',
      group: next ? next.group : 'All levels',
      time: next ? fmt(next.h) : '',
      when: next ? (next.off === 0 ? 'Today' : next.off === 1 ? 'Tomorrow' : DAYS[next.dow]) : '',
      countdown: !next ? '' : mins < 60 ? 'in ' + mins + 'm' : mins < 1440 ? 'in ' + Math.floor(mins / 60) + 'h ' + (mins % 60) + 'm' : 'in ' + Math.round(mins / 1440) + 'd'
    };
    Object.keys(vals).forEach(function (k) {
      document.querySelectorAll('[data-live="' + k + '"]').forEach(function (el) { el.textContent = vals[k]; });
    });

    document.querySelectorAll('[data-cls]').forEach(function (el) {
      var d = +el.getAttribute('data-day'), h = +el.getAttribute('data-h');
      var state = next && d === next.dow && Math.abs(h - next.h) < 1e-6 ? 'next' : d === now.dow && h <= now.h ? 'past' : '';
      if (state) el.setAttribute('data-state', state); else el.removeAttribute('data-state');
    });
    document.querySelectorAll('[data-week-day]').forEach(function (el) {
      if (+el.getAttribute('data-week-day') === now.dow) el.setAttribute('aria-current', 'date'); else el.removeAttribute('aria-current');
    });
    if (!opened) {
      opened = true;
      var tab = document.querySelector('[data-tab-day="' + (now.dow || 1) + '"]');
      if (tab) tab.checked = true;
    }
  }

  live();
  setInterval(live, 60000);
})();
