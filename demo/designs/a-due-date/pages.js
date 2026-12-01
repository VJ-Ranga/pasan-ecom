/* A - content pages */
(function () {
  'use strict';
  var S = window.SITE || {}, DD = window.DueDate, esc = window.escapeHTML, DIR = DD.DIR;
  var page = document.body.getAttribute('data-page');
  function $(id) { return document.getElementById(id); }
  function aud(n) { return 'A$' + (Math.round(n * 100) / 100).toFixed(n % 1 ? 2 : 0); }
  var P = (S.products || []).filter(function (p) { return p.id === 'book-brew-box'; })[0] || {};
  var sub = P.subscription || { rolling: { discountPct: 10 }, prepaid: [] };

  if (page === 'subscriptions') {
    var pc = '';
    var link = DIR + 'product.html?id=book-brew-box';
    function card(no, name, price, per, lines, best) {
      return '<article class="plan-c">' + (best ? '<span class="best">' + best + '</span>' : '') + '<span class="no">' + no + '</span><h3>' + name + '</h3><p class="pb">' + price + ' <small>' + per + '</small></p><ul>' + lines.map(function (l) { return '<li>' + l + '</li>'; }).join('') + '</ul><p style="margin:14px 0 0"><a class="btn alt" href="' + link + '">Choose</a></p></article>';
    }
    var disc = sub.rolling.discountPct || 10;
    pc += card('PLAN 01', 'One box', aud(P.price), 'one-off', ['Postage from A$9.95', 'No commitment']);
    pc += card('PLAN 02', 'Monthly', aud(P.price * (1 - disc / 100)), 'per box', ['Save ' + disc + '%', 'Free postage', 'Cancel any time']);
    (sub.prepaid || []).forEach(function (o, i) {
      pc += card('PLAN 0' + (i + 3), o.months + ' months', aud(o.price / o.months), 'per box', [aud(o.price) + ' paid once', 'Free postage', 'Pay in 3 available', 'Doesn\'t renew'], o.months === 6 ? 'Popular' : '');
    });
    $('plans').innerHTML = pc;
    var six = (sub.prepaid || [])[1] || { price: 299 }, t = six.price / 3;
    $('p3').innerHTML = '<li><span>6 months prepaid</span><span>' + aud(six.price) + '</span></li><li><span>Today</span><span>' + aud(t) + '</span></li><li><span>In 30 days</span><span>' + aud(t) + '</span></li><li><span>In 60 days</span><span>' + aud(t) + '</span></li>';
    var fq = (S.faq || []).filter(function (f) { return f.cat === 'Subscriptions'; }).slice(0, 4);
    $('faqSub').innerHTML = '<div class="faq">' + fq.map(function (x) { return '<details><summary>' + esc(x.q) + '</summary><p>' + esc(x.a) + '</p></details>'; }).join('') + '</div>';
  }

  if (page === 'how-it-works') {
    var vals = [['Brand-new paperback, your style', 24.99], ['Your drink (coffee, tea or hot chocolate)', 14], ['Sweet treat', 9], ['Bookmark', 8], ['Handwritten note, tissue and ribbon', 9]];
    var tot = vals.reduce(function (a, v) { return a + v[1]; }, 0);
    $('inside').innerHTML = vals.map(function (v) { return '<li><span>' + v[0] + '</span><span>' + v[1].toFixed(2) + '</span></li>'; }).join('');
    $('tot').textContent = 'A$' + tot.toFixed(2); $('price').textContent = 'A$' + (P.price || 59.95).toFixed(2);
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
