/* shop.html — collection page: ?c=<collectionId> */
(function () {
  'use strict';
  var S = window.SITE || {}, esc = window.escapeHTML;
  var products = S.products || [], colls = S.collections || [];
  var params = new URLSearchParams(location.search);
  var state = { c: params.get('c') || 'all', sort: 'featured' };
  var chipsEl = document.getElementById('shopChips'), grid = document.getElementById('shopGrid'),
      count = document.getElementById('shopCount'), sortEl = document.getElementById('shopSort');

  function productCard(p) {
    var imgs = p.images || [];
    var badge = p.soldOut ? '<span class="pc-badge sold">Sold out</span>' : (p.badge ? '<span class="pc-badge' + (/new/i.test(p.badge) ? ' new' : '') + '">' + esc(p.badge) + '</span>' : '');
    var href = 'product.html?id=' + encodeURIComponent(p.id);
    var full = Math.round(Number(p.rating) || 0);
    var stars = '<span class="stars" aria-hidden="true">' + '<i class="fa-solid fa-star"></i>'.repeat(Math.max(0, Math.min(5, full))) + '</span>';
    return '<article class="product-card">' +
      '<a class="pc-media" href="' + href + '" tabindex="-1" aria-hidden="true">' + badge +
      (imgs[0] ? '<img src="' + esc(imgs[0]) + '" alt="" width="600" height="600" loading="lazy">' : '') +
      (imgs[1] ? '<img class="pc-img2" src="' + esc(imgs[1]) + '" alt="" width="600" height="600" loading="lazy">' : '') + '</a>' +
      '<h3 class="pc-title"><a href="' + href + '">' + esc(p.name) + '</a></h3>' +
      (p.rating ? '<div class="pc-rating" aria-label="Rated ' + p.rating + ' out of 5 from ' + (p.reviews || 0) + ' reviews">' + stars + '<span>(' + (p.reviews || 0) + ')</span></div>' : '') +
      '<div class="pc-price">From ' + formatAUD(p.price) + (p.compareAt ? '<s aria-label="was ' + formatAUD(p.compareAt) + '">' + formatAUD(p.compareAt) + '</s>' : '') + '</div>' +
      '<a class="btn-cc btn-cc-outline btn-cc-sm" href="' + href + '">' + (p.soldOut ? 'View' : 'Choose options') + '</a></article>';
  }
  function curColl() { return colls.filter(function (c) { return c.id === state.c; })[0]; }
  function head() {
    var c = curColl();
    document.getElementById('collTitle').innerHTML = c ? esc(c.name) + ' <span aria-hidden="true">' + (c.emoji || '') + '</span>' : 'Shop all';
    document.getElementById('collBlurb').textContent = (c && c.blurb) || 'Boxes, bundles and cosy goodies, posted Australia-wide.';
    if (c && c.image) document.getElementById('collImg').src = c.image;
    document.title = (c ? c.name : 'Shop all') + ' | Chapter & Cup';
  }
  function chips() {
    var list = [{ id: 'all', name: 'All' }].concat(colls);
    chipsEl.innerHTML = list.map(function (c) {
      return '<button type="button" class="chip" data-k="' + esc(c.id) + '" aria-pressed="' + (c.id === state.c) + '">' + esc(c.name) + '</button>';
    }).join('');
  }
  function render() {
    var l = products.filter(function (p) { return state.c === 'all' || p.collection === state.c; });
    if (state.sort === 'low') l.sort(function (a, b) { return a.price - b.price; });
    if (state.sort === 'high') l.sort(function (a, b) { return b.price - a.price; });
    if (state.sort === 'rated') l.sort(function (a, b) { return (b.rating || 0) - (a.rating || 0) || (b.reviews || 0) - (a.reviews || 0); });
    count.textContent = l.length + (l.length === 1 ? ' product' : ' products');
    grid.innerHTML = l.length ? l.map(function (p) { return '<div class="col-6 col-md-4 col-xl-3">' + productCard(p) + '</div>'; }).join('')
      : '<div class="shop-empty col-12"><p>Nothing here yet. Try another collection.</p></div>';
  }
  chipsEl.addEventListener('click', function (e) {
    var b = e.target.closest('.chip'); if (!b) return;
    state.c = b.getAttribute('data-k');
    var u = new URL(location.href);
    if (state.c === 'all') u.searchParams.delete('c'); else u.searchParams.set('c', state.c);
    try { history.replaceState(null, '', u); } catch (x) {}
    chips(); head(); render();
  });
  sortEl.addEventListener('change', function () { state.sort = sortEl.value; render(); });
  chips(); head(); render();
})();
