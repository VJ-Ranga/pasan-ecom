(function () {
  'use strict';
  var S = window.SITE || {};
  var esc = window.escapeHTML;
  var GENRE = {}; (S.genres || []).forEach(function (g) { GENRE[g.id] = g; });
  // Extras from SITE.extras become shop items (data.js has no product-style fields for them; built here).
  var extras = (S.extras || []).filter(function (e) { return e.id !== 'gift-wrap'; }).map(function (e) {
    return { id: 'x-' + e.id, name: e.name, price: e.price, genre: 'surprise', type: 'extra', images: [e.image], description: e.desc, _extra: true };
  });
  var all = (S.products || []).concat(extras);
  var TYPE_LABEL = { bundle: 'Bundles', box: 'Boxes', extra: 'Extras' };
  var state = { filter: 'all', sort: 'featured' };
  var chipsEl = document.getElementById('shopChips'), grid = document.getElementById('shopGrid'),
      count = document.getElementById('shopCount'), sortEl = document.getElementById('shopSort');

  function chips() {
    var list = [{ k: 'all', l: 'All' }];
    Object.keys(TYPE_LABEL).forEach(function (t) {
      if (all.some(function (p) { return p.type === t; })) list.push({ k: 't:' + t, l: TYPE_LABEL[t] });
    });
    var seen = {};
    all.forEach(function (p) {
      if (p.type !== 'extra' && p.genre !== 'surprise' && !seen[p.genre] && GENRE[p.genre]) {
        seen[p.genre] = 1; list.push({ k: 'g:' + p.genre, l: GENRE[p.genre].name.replace(' (18+)', ' 18+') });
      }
    });
    chipsEl.innerHTML = list.map(function (c) {
      return '<button type="button" class="chip" data-k="' + c.k + '" aria-pressed="' + (c.k === state.filter) + '">' + esc(c.l) + '</button>';
    }).join('');
  }
  function visible() {
    var f = state.filter;
    var l = all.filter(function (p) {
      if (f === 'all') return true;
      if (f.indexOf('t:') === 0) return p.type === f.slice(2);
      return p.genre === f.slice(2);
    });
    if (state.sort === 'low') l.sort(function (a, b) { return a.price - b.price; });
    if (state.sort === 'high') l.sort(function (a, b) { return b.price - a.price; });
    return l;
  }
  function render() {
    var l = visible();
    count.textContent = l.length + (l.length === 1 ? ' product' : ' products');
    if (!l.length) { grid.innerHTML = '<div class="shop-empty col-12"><p>Nothing here yet. Try another filter.</p></div>'; return; }
    grid.innerHTML = l.map(function (p) {
      var g = GENRE[p.genre], tag = p.type === 'extra' ? 'Extra' : (g && p.genre !== 'surprise' ? g.name.replace(' (18+)', ' 18+') : (TYPE_LABEL[p.type] || '').replace(/s$/, ''));
      var href = p._extra ? 'product.html?id=' + encodeURIComponent(p.id) : 'product.html?id=' + encodeURIComponent(p.id);
      return '<div class="col-6 col-lg-4 col-xl-3"><article class="card-cc pcard">' +
        '<a class="card-img" href="' + href + '" tabindex="-1" aria-hidden="true"><img src="' + esc(p.images[0]) + '" alt="" width="600" height="600" loading="lazy">' + (tag ? '<span class="tag">' + esc(tag) + '</span>' : '') + '</a>' +
        '<div class="card-body-cc"><h3><a href="' + href + '">' + esc(p.name) + '</a></h3>' +
        '<p class="p-desc">' + esc(p.description || '') + '</p>' +
        '<div class="p-foot"><span class="price">' + formatAUD(p.price) + '<small>incl. GST</small></span>' +
        '<button type="button" class="btn-cc btn-cc-primary btn-cc-sm" data-add="' + esc(p.id) + '" aria-label="Add ' + esc(p.name) + ' to cart"><i class="fa-solid fa-bag-shopping" aria-hidden="true"></i> Add</button></div></div></article></div>';
    }).join('');
  }
  chipsEl.addEventListener('click', function (e) {
    var b = e.target.closest('.chip'); if (!b) return;
    state.filter = b.getAttribute('data-k');
    chipsEl.querySelectorAll('.chip').forEach(function (c) { c.setAttribute('aria-pressed', c === b); });
    render();
  });
  sortEl.addEventListener('change', function () { state.sort = sortEl.value; render(); });
  grid.addEventListener('click', function (e) {
    var b = e.target.closest('[data-add]'); if (!b) return;
    var p = all.filter(function (x) { return x.id === b.getAttribute('data-add'); })[0]; if (!p) return;
    Cart.add({ id: p.id, kind: 'product', name: p.name, price: p.price, qty: 1, image: p.images[0], meta: {} });
    showToast(p.name + ' added to cart');
  });
  chips(); render();
})();
