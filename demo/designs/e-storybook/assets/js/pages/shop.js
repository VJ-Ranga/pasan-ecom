/* shop.html — all Bookish Bundles with season filters */
(function () {
  'use strict';
  var S = window.SITE || {}, esc = window.escapeHTML, products = S.products || [], params = new URLSearchParams(location.search), season = params.get('season') || 'all';
  var chipsEl = document.getElementById('shopChips'), grid = document.getElementById('shopGrid'), count = document.getElementById('shopCount'), sortEl = document.getElementById('shopSort');
  var money = window.formatAUD;
  function stars(r) { var o = ''; for (var i = 1; i <= 5; i++) o += '<i class="' + (r >= i - 0.25 ? 'ph-fill ph-star' : (r >= i - 0.75 ? 'ph-fill ph-star-half' : 'ph-light ph-star')) + '"></i>'; return '<span class="gh-stars" aria-hidden="true">' + o + '</span>'; }
  function card(p) {
    var href = 'product.html?id=' + encodeURIComponent(p.id), im = p.images || [], sale = p.compareAt && p.compareAt > p.price;
    return '<article class="gh-card"><a class="gh-card-media" href="' + href + '" tabindex="-1" aria-hidden="true">' + (p.badge ? '<span class="gh-badge' + (sale ? ' is-sale' : '') + '">' + esc(p.badge) + '</span>' : '') +
      '<img src="' + esc(im[0] || '') + '" alt="" width="700" height="700" loading="lazy">' + (im[1] ? '<img class="gh-card-alt" src="' + esc(im[1]) + '" alt="" width="700" height="700" loading="lazy">' : '') + '<span class="gh-card-cta">Choose options</span></a>' +
      '<h2 class="gh-card-title"><a href="' + href + '">' + esc(p.name) + '</a></h2>' +
      '<p class="gh-card-rate" aria-label="Rated ' + p.rating + ' out of 5 from ' + p.reviews + ' reviews">' + stars(p.rating) + '<span>(' + p.reviews + ')</span></p>' +
      '<p class="gh-card-price">' + (sale ? '<span class="now">' + money(p.price) + '</span> <s>' + money(p.compareAt) + '</s>' : money(p.price)) + '</p><p class="gh-card-sub">or subscribe &amp; save up to 15%</p></article>';
  }
  function renderChips() { var list = [{ id: 'all', name: 'All bundles' }].concat(S.seasons || []); chipsEl.innerHTML = list.map(function (x) { return '<button type="button" class="chip" data-season="' + x.id + '" aria-pressed="' + (x.id === season) + '">' + esc(x.name) + '</button>'; }).join(''); }
  function render() { var list = products.filter(function (p) { return season === 'all' || p.season === season; }); if (sortEl.value === 'low') list.sort(function (a, b) { return a.price - b.price; }); if (sortEl.value === 'high') list.sort(function (a, b) { return b.price - a.price; }); if (sortEl.value === 'rated') list.sort(function (a, b) { return b.rating - a.rating; }); count.textContent = list.length + (list.length === 1 ? ' bundle' : ' bundles'); grid.innerHTML = list.map(card).join(''); }
  chipsEl.addEventListener('click', function (e) { var b = e.target.closest('[data-season]'); if (!b) return; season = b.getAttribute('data-season'); var u = new URL(location.href); if (season === 'all') u.searchParams.delete('season'); else u.searchParams.set('season', season); history.replaceState(null, '', u); renderChips(); render(); });
  sortEl.addEventListener('change', render); renderChips(); render();
})();
