/*
 * Free class booking form ([data-booking]) on design-system pages.
 * Posts to the academy's Google Form, which emails them. Google doesn't let the page read its answer, so a
 * booking it rejects still looks sent: the class names must match the form's choices exactly. Field ids and
 * class names come from Sanity (Site settings → Booking form) via window.__ESA.form.
 */
(function () {
  var CFG = (window.__ESA && window.__ESA.form) || {};
  var wrap = document.querySelector('[data-booking]');
  if (!wrap) return;
  var form = wrap.querySelector('form'), done = wrap.querySelector('[data-done]'), fail = wrap.querySelector('[data-fail]');
  if (!form) return;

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

    var toGoogle = function () { return CFG.actionUrl ? fetch(CFG.actionUrl, {method: 'POST', mode: 'no-cors', body: fd}) : Promise.reject(new Error('no google form')); };
    // Spam trap: bots fill the hidden field. Show them the normal reply and send nothing.
    var bot = !!(form.querySelector('input[name=_gotcha]') || {}).value;
    (bot ? Promise.resolve() : toGoogle())
      .then(function () {
        form.hidden = true;
        if (done) { done.hidden = false; done.focus && done.setAttribute('tabindex', '-1'); done.focus && done.focus(); }
        // Count the booking (js/analytics.js, live domain only). A tracking error must not look like a failed booking.
        try { if (!bot && window.ESALead) window.ESALead(); } catch (err) {}
      })
      .catch(function () {
        if (fail) fail.hidden = false;
        if (btn) btn.disabled = false;
      });
  });
})();
