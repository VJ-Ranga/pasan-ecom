(function () {
  'use strict';
  var S = window.SITE || {}, D = window.D;
  var cols = S.seasons || [], prods = S.products || [];
  var cur = new URLSearchParams(location.search).get('season') || '';
  if (cur && !cols.some(function (c) { return c.id === cur; })) cur = '';
  var sort = 'featured';
  var $ = function (id) { return document.getElementById(id); };
  var DARK = { 4: 1 };
  function chips() {
    var all = [['', 'All bundles']].concat(cols.map(function (c) { return [c.id, D.cleanName(c.name)]; }));
    $('chips').innerHTML = all.map(function (c, i) {
      var href = D.SHOP + (c[0] ? '?season=' + encodeURIComponent(c[0]) : '');
      return '<li><a class="spinechip" href="' + href + '" data-c="' + D.esc(c[0]) + '"' + (c[0] === cur ? ' aria-current="true"' : '') + (DARK[i % 5] ? ' data-dark' : '') + ' style="--c:' + D.pal(i) + '">' + D.esc(c[1]) + '</a></li>';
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
    var c = cols.filter(function (x) { return x.id === cur; })[0];
    $('shopT').textContent = c ? D.cleanName(c.name) : 'All bundles';
    $('shopB').textContent = c ? 'Bookish bundles for ' + D.cleanName(c.name).toLowerCase() + '. Every one can be a one-off gift or a 3, 6 or 12 month subscription.' : 'Every Bookish Bundle, as a one-off gift or a 3, 6 or 12 month subscription.';
    document.title = (c ? D.cleanName(c.name) : 'Shop') + ' | Chapter & Cup';
    var l = list();
    $('count').textContent = l.length + (l.length === 1 ? ' bundle' : ' bundles');
    $('grid').innerHTML = l.length ? l.map(function (p) { return '<li>' + D.card(p) + '</li>'; }).join('') : '<li class="none-msg">Nothing here yet. <a href="' + D.SHOP + '">See all bundles</a>.</li>';
  }
  $('sort').addEventListener('change', function (e) { sort = e.target.value; render(); });
  $('chips').addEventListener('click', function (e) {
    var a = e.target.closest('a'); if (!a) return;
    e.preventDefault(); cur = a.getAttribute('data-c');
    history.replaceState(null, '', a.getAttribute('href')); chips(); render();
    var n = document.querySelector('#chips [aria-current]'); if (n) n.focus();
  });
  chips(); render();
})();
