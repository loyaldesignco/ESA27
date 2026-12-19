/*
 * Free class booking form ([data-booking]) on design-system pages.
 * Sends to Loyal Design's forms service (email to the academy + private copy in Sanity) through
 * window.ESAForms (/js/forms.js), and posts the Google Form as a backup copy. If the forms service is
 * not set up for this site, the Google Form alone counts as sent. Field ids and class names come from
 * Sanity (Site settings → Booking form) via window.__ESA.form.
 */
(function () {
  var CFG = (window.__ESA && window.__ESA.form) || {};
  var wrap = document.querySelector('[data-booking]');
  if (!wrap) return;
  var form = wrap.querySelector('form'), done = wrap.querySelector('[data-done]'), fail = wrap.querySelector('[data-fail]');
  if (!form) return;
  if (window.ESAForms) window.ESAForms.warm(form);

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!form.checkValidity()) { form.reportValidity(); return; }
    var val = function (id) { var el = form.querySelector('#' + id); return el ? el.value : ''; };
    var name = val('vu-name'), email = val('vu-email'), phone = val('vu-phone');
    var chk = form.querySelector('input[name=Class]:checked'), label = chk ? chk.value : '';
    var google = CFG.classMap && CFG.classMap[label] ? CFG.classMap[label] : label;

    var fd = new FormData();
    if (CFG.emailField) fd.append(CFG.emailField, email);
    if (CFG.nameField) fd.append(CFG.nameField, name);
    if (CFG.phoneField) fd.append(CFG.phoneField, phone);
    if (google && CFG.classField) fd.append(CFG.classField, google);

    var btn = form.querySelector('[type=submit]');
    if (btn) btn.disabled = true;
    if (fail) fail.hidden = true;

    var rows = [['form', 'Free class request'], ['name', name], ['email', email], ['phone', phone], ['Class', label]];
    var toGoogle = function () { return CFG.actionUrl ? fetch(CFG.actionUrl, {method: 'POST', mode: 'no-cors', body: fd}) : Promise.reject(new Error('no google form')); };
    var send = window.ESAForms ? window.ESAForms.send(form, rows) : Promise.resolve('off');
    // Always keep the Google Form copy; only its success decides the outcome when the service is off.
    send.then(function (r) { var g = toGoogle(); return r === 'sent' ? (g.catch(function () {}), r) : g; })
      .then(function () {
        form.hidden = true;
        if (done) { done.hidden = false; done.focus && done.setAttribute('tabindex', '-1'); done.focus && done.focus(); }
        // Count the booking (js/analytics.js, live domain only). A tracking error must not look like a failed booking.
        try { if (window.ESALead) window.ESALead(); } catch (err) {}
      })
      .catch(function () {
        if (fail) fail.hidden = false;
        if (btn) btn.disabled = false;
      });
  });
})();
