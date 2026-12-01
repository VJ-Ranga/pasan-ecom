/* contact.html — validated demo form, side links from window.SITE */
(function () {
  var S = window.SITE || {};
  var form = document.getElementById('contactForm');
  var success = document.getElementById('contactSuccess');
  if (!form) return;

  /* Side links */
  var mail = document.getElementById('cEmailLink');
  if (mail && S.brand) { mail.href = 'mailto:' + S.brand.email; mail.textContent = S.brand.email; }
  var wa = document.getElementById('cWaLink');
  if (wa && S.brand) wa.href = 'https://wa.me/' + S.brand.whatsapp;
  var social = document.getElementById('socialRow');
  if (social && S.brand && S.brand.socials) {
    social.innerHTML = S.brand.socials.map(function (s) {
      return '<a href="' + s.url + '" target="_blank" rel="noopener" aria-label="' + escapeHTML(s.name) + '" title="' + escapeHTML(s.name) + '"><i class="' + s.icon + '" aria-hidden="true"></i></a>';
    }).join('');
  }

  /* Validation: Bootstrap state classes per field */
  function checkField(input) {
    var valid = input.checkValidity();
    input.classList.toggle('is-invalid', !valid);
    input.classList.toggle('is-valid', valid && input.value !== '');
    return valid;
  }
  form.querySelectorAll('input, select, textarea').forEach(function (el) {
    el.addEventListener('blur', function () { if (el.value !== '' || el.required) checkField(el); });
    el.addEventListener('input', function () { if (el.classList.contains('is-invalid')) checkField(el); });
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var ok = true, first = null;
    form.querySelectorAll('input, select, textarea').forEach(function (el) {
      if (!checkField(el)) { ok = false; if (!first) first = el; }
    });
    form.classList.add('was-validated');
    if (!ok) {
      first.focus();
      return;
    }
    /* Demo only: nothing is sent */
    form.hidden = true;
    success.hidden = false;
    success.focus && success.setAttribute('tabindex', '-1');
    success.focus();
    if (typeof showToast === 'function') showToast('Message sent. We will be in touch soon.');
  });

  document.getElementById('contactAgain').addEventListener('click', function () {
    form.reset();
    form.classList.remove('was-validated');
    form.querySelectorAll('.is-valid,.is-invalid').forEach(function (el) { el.classList.remove('is-valid', 'is-invalid'); });
    success.hidden = true;
    form.hidden = false;
    form.querySelector('input').focus();
  });
})();
