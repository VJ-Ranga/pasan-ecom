(function () {
  'use strict';
  var S = window.SITE || {}, DD = window.DueDate, esc = window.escapeHTML, root = document.getElementById('shopRoot');
  var params = new URLSearchParams(location.search), cur = params.get('season') || '', sort = params.get('s') || 'featured';
  var seasons = S.seasons || [];
  if (cur && !seasons.some(function (c) { return c.id === cur; })) cur = '';
  var SORTS = [['featured', 'Featured'], ['low', 'Price, low to high'], ['high', 'Price, high to low'], ['rating', 'Rating']];
  function season() { return seasons.filter(function (c) { return c.id === cur; })[0]; }
  function list() {
    var l = (S.products || []).filter(function (p) { return !cur || p.season === cur; }).slice();
    if (sort === 'low') l.sort(function (a, b) { return a.price - b.price; });
    else if (sort === 'high') l.sort(function (a, b) { return b.price - a.price; });
    else if (sort === 'rating') l.sort(function (a, b) { return b.rating - a.rating || b.reviews - a.reviews; });
    return l;
  }
  function render() {
    var c = season(), l = list();
    var chips = '<a class="chip' + (!cur ? ' on' : '') + '" href="designs/a-due-date/shop.html"' + (!cur ? ' aria-current="page"' : '') + '>All bundles</a>' + seasons.map(function (x) {
      return '<a class="chip' + (x.id === cur ? ' on' : '') + '" href="designs/a-due-date/shop.html?season=' + encodeURIComponent(x.id) + '"' + (x.id === cur ? ' aria-current="page"' : '') + '>' + esc(DD.strip(x.name)) + '</a>';
    }).join('');
    root.innerHTML = '<div class="pg-head"><span class="lab">Catalogue' + (c ? ' / ' + esc(DD.strip(c.name)) : '') + '</span><h1>' + esc(c ? DD.strip(c.name) : 'Every bundle on the shelf') + '</h1><p>' + (c ? 'Bookish Bundles for ' + esc(DD.strip(c.name)) + '.' : 'Every Bookish Bundle, as a one-off gift or a 3, 6 or 12 month subscription.') + ' Prices in AUD, GST included.</p></div>' +
      '<nav class="chips" aria-label="Seasons">' + chips + '</nav>' +
      '<div class="shop-bar"><p class="count" role="status" aria-live="polite">' + l.length + (l.length === 1 ? ' bundle' : ' bundles') + '</p><div><label for="sortSel" class="lab">Sort by</label> <select id="sortSel" class="fld">' + SORTS.map(function (s) { return '<option value="' + s[0] + '"' + (s[0] === sort ? ' selected' : '') + '>' + s[1] + '</option>'; }).join('') + '</select></div></div>' +
      (l.length ? '<ul class="shelf-grid">' + l.map(function (p) {
        return '<li>' + DD.cardHTML(p, true).replace('<span class="pr">', '<span class="rt">' + DD.stars(p.rating) + '<small>' + p.rating.toFixed(1) + ' (' + p.reviews + ')</small></span><span class="pr">') + '</li>';
      }).join('') + '</ul>' : '<p class="empty-note">Nothing on this shelf yet. <a href="designs/a-due-date/shop.html">See all bundles</a>.</p>');
    document.title = (c ? DD.strip(c.name) : 'The catalogue') + ' | Chapter & Cup';
    var sel = document.getElementById('sortSel');
    sel.addEventListener('change', function (e) {
      sort = e.target.value; var u = new URL(location.href); if (sort === 'featured') u.searchParams.delete('s'); else u.searchParams.set('s', sort);
      history.replaceState(null, '', u); render(); var s2 = document.getElementById('sortSel'); if (s2) s2.focus();
    });
  }
  render();
})();
