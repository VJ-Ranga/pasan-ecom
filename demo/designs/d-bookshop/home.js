(function () {
  'use strict';
  var S = window.SITE || {}, D = window.D;
  var $ = function (id) { return document.getElementById(id); };
  var prods = S.products || [];
  var months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  function fmt(d) { return d.getDate() + ' ' + months[d.getMonth()]; }
  var sd = D.shipDates();
  $('cutDate').textContent = fmt(sd.cutoff);
  $('shipDate').textContent = fmt(sd.ship);
  $('heroStamp').innerHTML = 'Order by ' + fmt(sd.cutoff).toUpperCase() + '<br>Ships ' + fmt(sd.ship).toUpperCase();

  var seasons = S.seasons || [];
  var DARK = { 4: 1 };
  $('spines').innerHTML = seasons.map(function (c, i) {
    return '<li><a class="spinechip" href="' + D.SHOP + '?season=' + encodeURIComponent(c.id) + '"' + (DARK[i % 5] ? ' data-dark' : '') + ' style="--c:' + D.pal(i) + '">' + D.esc(D.cleanName(c.name)) + '</a></li>';
  }).join('');

  var rows = seasons.map(function (c) { return [c, prods.filter(function (p) { return p.season === c.id; })]; })
    .filter(function (r) { return r[1].length; });
  $('rows').innerHTML = rows.map(function (r) {
    var c = r[0];
    return '<div class="row-block"><div class="sec-head"><div><h3>' + D.esc(D.cleanName(c.name)) + '</h3></div><a class="more" href="' + D.SHOP + '?season=' + encodeURIComponent(c.id) + '">View all<span class="sr"> ' + D.esc(D.cleanName(c.name)) + '</span></a></div>' +
      '<ul class="d-grid">' + r[1].slice(0, 4).map(function (p) { return '<li>' + D.card(p) + '</li>'; }).join('') + '</ul></div>';
  }).join('');

  var box = prods[0];
  if (box) {
    var items = (box.includes || []).map(function (t) { return D.cleanName(t); });
    $('receipt').innerHTML = items.map(function (t) { return '<li><span>' + D.esc(t) + '</span><span>incl.</span></li>'; }).join('') +
      '<li class="total"><span>' + D.esc(D.cleanName(box.name)) + '</span><span>' + D.money(box.price) + '</span></li>';
  }

  var faqs = (S.faq || []).filter(function (f) { return /how|subscri|gift|skip|shipping|delivery/i.test(f.q); }).slice(0, 6);
  $('faqList').innerHTML = faqs.map(function (f) { return '<details class="faq"><summary>' + D.esc(f.q) + '</summary><p>' + D.esc(f.a) + '</p></details>'; }).join('');
})();
