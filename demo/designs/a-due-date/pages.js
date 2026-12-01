/* A - content pages */
(function () {
  'use strict';
  var S = window.SITE || {}, DD = window.DueDate, esc = window.escapeHTML, DIR = DD.DIR;
  var page = document.body.getAttribute('data-page');
  function $(id) { return document.getElementById(id); }
  var P = (S.products || [])[0] || {};

  if (page === 'how-it-works') {
    var vals = [['Brand-new paperback, your genre', 24.99], ['Your drink (coffee, tea or hot chocolate)', 14], ['Sweet treat', 9], ['Bookmark', 8], ['Handwritten note, tissue and ribbon', 9]];
    var tot = vals.reduce(function (a, v) { return a + v[1]; }, 0);
    var lo = Math.min.apply(null, (S.products || []).map(function (p) { return p.price; }));
    $('inside').innerHTML = vals.map(function (v) { return '<li><span>' + v[0] + '</span><span>' + v[1].toFixed(2) + '</span></li>'; }).join('');
    $('tot').textContent = 'A$' + tot.toFixed(2); $('price').textContent = 'from A$' + lo.toFixed(2);
  }

  if (page === 'faq') {
    var all = S.faq || [], box = $('faqAll');
    function draw(q) {
      var list = all.filter(function (f) { return !q || (f.q + ' ' + f.a + ' ' + f.cat).toLowerCase().indexOf(q) > -1; });
      var groups = {}, order = [];
      list.forEach(function (f) { if (!groups[f.cat]) { groups[f.cat] = []; order.push(f.cat); } groups[f.cat].push(f); });
      box.innerHTML = order.map(function (c) {
        return '<section class="fq-g" aria-label="' + esc(c) + '"><h2>' + esc(c) + '</h2><div class="faq">' + groups[c].map(function (x) { return '<details><summary>' + esc(x.q) + '</summary><p>' + esc(x.a) + '</p></details>'; }).join('') + '</div></section>';
      }).join('');
      $('fqn').textContent = q ? (list.length ? list.length + ' match' + (list.length > 1 ? 'es' : '') : 'No matches. Try the contact form.') : '';
    }
    $('fq').addEventListener('input', function () { draw(this.value.trim().toLowerCase()); });
    draw('');
  }

  if (page === 'contact') {
    var b = S.brand || {}, ig = (b.socials || [])[0] || {};
    $('clist').innerHTML =
      '<li><a href="https://wa.me/' + esc(b.whatsapp || '') + '"><i class="fa-brands fa-whatsapp" aria-hidden="true"></i> WhatsApp</a></li>' +
      '<li><a href="mailto:' + esc(b.email || '') + '"><i class="fa-regular fa-envelope" aria-hidden="true"></i> ' + esc(b.email || '') + '</a></li>' +
      '<li><a href="' + esc(ig.url || '#') + '"><i class="fa-brands fa-instagram" aria-hidden="true"></i> Instagram</a></li>';
    var f = $('cf');
    var rules = [['cn', 'Please add your name.'], ['ce', 'Please add a valid email.'], ['ct', 'Please choose a topic.'], ['cm', 'Please write a message.']];
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var bad = null;
      rules.forEach(function (r) {
        var el = $(r[0]), er = $(r[0] + '-e'), v = el.value.trim();
        var ok = !!v && (r[0] !== 'ce' || /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v));
        el.setAttribute('aria-invalid', ok ? 'false' : 'true');
        if (ok) { er.hidden = true; el.removeAttribute('aria-describedby'); } else { er.textContent = r[1]; er.hidden = false; el.setAttribute('aria-describedby', er.id); if (!bad) bad = el; }
      });
      if (bad) { bad.focus(); return; }
      f.reset(); var ok = $('cok'); ok.hidden = false; ok.focus();
    });
  }
})();
