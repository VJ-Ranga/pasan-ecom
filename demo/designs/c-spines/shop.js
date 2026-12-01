(function () {
  'use strict';
  var S = window.SITE || {}, SP = window.SP, esc = SP.esc;
  var seasons = S.seasons || [], prods = S.products || [];
  var cur = new URLSearchParams(location.search).get('season') || '';
  if (cur && !seasons.some(function (s) { return s.id === cur; })) cur = '';
  var sort = 'featured';
  var $ = function (id) { return document.getElementById(id); };
  function stars(r) { var n = Math.round(r); return '<span class="stars" role="img" aria-label="Rated ' + r + ' out of 5">' + '&#9733;'.repeat(n) + '<i>' + '&#9733;'.repeat(5 - n) + '</i></span>'; }
  function chips() {
    var all = [['', 'All bundles']].concat(seasons.map(function (s) { return [s.id, SP.clean(s.name)]; }));
    $('chips').innerHTML = all.map(function (c, i) {
      var href = 'designs/c-spines/shop.html' + (c[0] ? '?season=' + encodeURIComponent(c[0]) : '');
      return '<li><a class="chip" href="' + href + '" data-s="' + esc(c[0]) + '"' + (c[0] === cur ? ' aria-current="true"' : '') + ' style="--sp:' + SP.pal(i).c + '">' + esc(c[1]) + '</a></li>';
    }).join('');
  }
  function list() {
    var l = prods.filter(function (p) { return !cur || p.season === cur; });
    if (sort === 'plh') l.sort(function (a, b) { return a.price - b.price; });
    else if (sort === 'phl') l.sort(function (a, b) { return b.price - a.price; });
    else if (sort === 'rating') l.sort(function (a, b) { return b.rating - a.rating || b.reviews - a.reviews; });
    return l;
  }
  function render() {
    var s = seasons.filter(function (x) { return x.id === cur; })[0];
    $('shopT').textContent = s ? SP.clean(s.name) : 'All bundles';
    $('shopB').textContent = s ? 'Themed Bookish Bundles for ' + SP.clean(s.name).toLowerCase() + '. One-off or 3, 6 or 12 months.' : 'Every Bookish Bundle: merch, a wrapped Blind Date with a Book and your drink of choice. One-off or subscribe for 3, 6 or 12 months.';
    document.title = (s ? SP.clean(s.name) : 'All bundles') + ' | Chapter & Cup';
    var l = list();
    $('count').textContent = l.length + (l.length === 1 ? ' bundle' : ' bundles');
    $('grid').innerHTML = l.length ? l.map(function (p, i) {
      var pal = SP.pal(prods.indexOf(p));
      return '<li class="sbook" style="--sp:' + pal.c + '"><a class="sb-img" href="designs/c-spines/product.html?id=' + encodeURIComponent(p.id) + '" tabindex="-1" aria-hidden="true"><img src="' + esc(p.images[0]) + '" alt="" width="400" height="400" loading="' + (i < 4 ? 'eager' : 'lazy') + '">' + (p.badge ? '<span class="sb-badge">' + esc(p.badge) + '</span>' : '') + '</a>' +
        '<div class="sb-txt"><h2><a href="designs/c-spines/product.html?id=' + encodeURIComponent(p.id) + '">' + esc(SP.clean(p.name)) + '</a></h2>' + stars(p.rating) + ' <span class="rv">' + p.reviews + '</span>' +
        '<p class="pr">' + (p.compareAt ? '<s>' + formatAUD(p.compareAt) + '</s> ' : '') + formatAUD(p.price) + '</p></div><span class="plank" aria-hidden="true"></span></li>';
    }).join('') : '<li class="none">Nothing on this shelf yet. <a href="designs/c-spines/shop.html">See all bundles</a>.</li>';
  }
  $('sort').addEventListener('change', function (e) { sort = e.target.value; render(); });
  $('chips').addEventListener('click', function (e) {
    var a = e.target.closest('a'); if (!a) return;
    e.preventDefault(); cur = a.getAttribute('data-s');
    history.replaceState(null, '', a.getAttribute('href')); chips(); render();
    var n = document.querySelector('#chips [aria-current]'); if (n) n.focus();
  });
  chips(); render();
})();
