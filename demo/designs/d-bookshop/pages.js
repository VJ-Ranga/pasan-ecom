(function () {
  'use strict';
  var st0 = document.getElementById('stamp');
  if (st0 && window.D && D.shipDates) { var sd = D.shipDates(), M = ['JAN','FEB','MAR','APR','MAY','JUN','JUL','AUG','SEP','OCT','NOV','DEC']; st0.innerHTML = 'ORDER BY ' + sd.cutoff.getDate() + ' ' + M[sd.cutoff.getMonth()] + '<br>SHIPS ' + sd.ship.getDate() + ' ' + M[sd.ship.getMonth()]; }
  var S = window.SITE || {}, esc = D.esc;
  function slug(s) { return String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-'); }
  var g = document.getElementById('fgroups');
  if (g) {
    var items = S.faq || [], cats = [];
    items.forEach(function (f) { if (cats.indexOf(f.cat) < 0) cats.push(f.cat); });
    var cols = ['#F29AB6', '#B8A4E3', '#A9C9A4', '#F6B98A', '#B3264B'];
    g.innerHTML = cats.map(function (c, i) {
      return '<section class="fgrp" id="' + slug(c) + '" style="--c:' + cols[i % 5] + '"><h2>' + esc(c) + '</h2>' + items.filter(function (f) { return f.cat === c; }).map(function (f) {
        return '<details><summary>' + esc(f.q) + '</summary><p>' + esc(f.a) + '</p></details>';
      }).join('') + '</section>';
    }).join('');
    var q = document.getElementById('fq'), cnt = document.getElementById('fcount');
    function run() {
      var t = q.value.trim().toLowerCase(), n = 0;
      g.querySelectorAll('details').forEach(function (d) { var m = !t || d.textContent.toLowerCase().indexOf(t) > -1; d.hidden = !m; if (m) n++; if (t && m) d.open = true; });
      g.querySelectorAll('.fgrp').forEach(function (s) { s.hidden = !s.querySelector('details:not([hidden])'); });
      cnt.textContent = t ? n + (n === 1 ? ' answer' : ' answers') + ' found' : '';
    }
    q.addEventListener('input', run);
    if (location.hash) { var h = document.querySelector(location.hash); if (h) h.scrollIntoView(); }
  }
  var f = document.getElementById('cform');
  if (f) {
    var B = S.brand || {}, ig = ((B.socials || []).filter(function (s) { return /instagram/i.test(s.name); })[0] || {}).url || '#';
    document.getElementById('cwa').href = 'https://wa.me/' + (B.whatsapp || '');
    var em = document.getElementById('cem'); em.href = 'mailto:' + (B.email || ''); em.textContent = B.email || '';
    document.getElementById('cig').href = ig;
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var ok = true;
      f.querySelectorAll('[required]').forEach(function (el) {
        var bad = !el.value.trim() || (el.type === 'email' && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(el.value));
        el.setAttribute('aria-invalid', bad ? 'true' : 'false');
        var p = el.parentNode, m = p.querySelector('.err');
        if (bad) { ok = false; if (!m) { m = document.createElement('p'); m.className = 'err'; p.appendChild(m); } m.textContent = 'Please fill this in' + (el.type === 'email' ? ' with a valid email.' : '.'); }
        else if (m) m.remove();
      });
      if (!ok) { var first = f.querySelector('[aria-invalid="true"]'); if (first) first.focus(); return; }
      f.reset(); document.getElementById('cok').hidden = false;
    });
  }
})();
