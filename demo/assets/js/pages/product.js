(function () {
  'use strict';
  var S = window.SITE || {}, esc = window.escapeHTML;
  var root = document.getElementById('pdRoot');
  // Extras are not in SITE.products; build shop-style items here (mirrors shop.js).
  var extras = (S.extras || []).filter(function (e) { return e.id !== 'gift-wrap'; }).map(function (e) {
    return { id: 'x-' + e.id, name: e.name, price: e.price, genre: 'surprise', type: 'extra', images: [e.image], description: e.desc,
      includes: ['1 x ' + e.name], _extra: true };
  });
  var all = (S.products || []).concat(extras);
  var id = new URLSearchParams(location.search).get('id');
  var p = all.filter(function (x) { return x.id === id; })[0];
  var genre = {}; (S.genres || []).forEach(function (g) { genre[g.id] = g; });

  if (!p) {
    document.title = 'Product not found | Chapter & Cup';
    document.getElementById('pdCrumb').textContent = 'Not found';
    root.innerHTML = '<div class="pd-notfound"><i class="fa-solid fa-book-open" aria-hidden="true"></i><h1>We could not find that <em class="accent">product</em></h1><p>It may have sold out or the link is out of date. Have a browse of the shop instead.</p><a class="btn-cc btn-cc-primary" href="shop.html">Back to the shop</a></div>';
    return;
  }
  document.title = p.name + ' | Chapter & Cup';
  document.getElementById('pdCrumb').textContent = p.name;

  var quarter = (Math.round(p.price / 4 * 100) / 100);
  var g = genre[p.genre];
  var opts = (p.options || []).map(function (o, i) {
    return '<div class="pd-opt"><label class="form-label" for="opt' + i + '">' + esc(o.name) + '</label><select class="form-select" id="opt' + i + '" data-opt="' + esc(o.name) + '">' +
      o.values.map(function (v) { return '<option>' + esc(v) + '</option>'; }).join('') + '</select></div>';
  }).join('');
  var thumbs = p.images.length > 1 ? '<div class="pd-thumbs" role="group" aria-label="Product images">' + p.images.map(function (src, i) {
    return '<button type="button" class="pd-thumb" data-i="' + i + '" aria-label="Show image ' + (i + 1) + '" aria-current="' + (i === 0) + '"><img src="' + esc(src) + '" alt="" width="80" height="80"></button>';
  }).join('') + '</div>' : '';

  root.innerHTML = '<div class="row g-5"><div class="col-lg-6"><img class="pd-main" id="pdMain" src="' + esc(p.images[0]) + '" alt="' + esc(p.name) + '" width="900" height="900">' + thumbs + '</div>' +
    '<div class="col-lg-6 pd-info">' + (g && p.type !== 'extra' && p.genre !== 'surprise' ? '<span class="eyebrow">' + esc(g.name) + '</span>' : '<span class="eyebrow">' + (p.type === 'extra' ? 'Cosy extra' : 'One-off box') + '</span>') +
    '<h1>' + esc(p.name) + '</h1><p class="pd-price">' + formatAUD(p.price) + ' <small>incl. GST</small></p>' +
    '<div class="pd-bnpl"><div><i class="fa-solid fa-credit-card" aria-hidden="true"></i><strong>Afterpay:</strong> or 4 interest-free payments of <strong>' + formatAUD(quarter) + '</strong></div>' +
    '<div><i class="fa-solid fa-bolt" aria-hidden="true"></i><strong>Zip:</strong> own it now, pay later with Zip</div></div>' +
    '<p>' + esc(p.description || '') + '</p>' + (p.genre === 'spicy' ? '<p class="pd-age"><i class="fa-solid fa-circle-info" aria-hidden="true"></i> Adults only (18+). You will confirm your age at checkout.</p>' : '') +
    (p.includes ? '<h2 class="h6 mb-2">What is included</h2><ul class="pd-includes">' + p.includes.map(function (i) { return '<li><i class="fa-solid fa-heart" aria-hidden="true"></i><span>' + esc(i) + '</span></li>'; }).join('') + '</ul>' : '') +
    opts +
    '<div class="pd-buy"><div class="qty" role="group" aria-label="Quantity"><button type="button" id="qMinus" aria-label="Decrease quantity"><i class="fa-solid fa-minus" aria-hidden="true"></i></button>' +
    '<input type="number" id="qty" value="1" min="1" max="99" inputmode="numeric" aria-label="Quantity"><button type="button" id="qPlus" aria-label="Increase quantity"><i class="fa-solid fa-plus" aria-hidden="true"></i></button></div>' +
    '<button type="button" class="btn-cc btn-cc-primary btn-cc-lg" id="addBtn"><i class="fa-solid fa-bag-shopping" aria-hidden="true"></i> Add to cart</button></div>' +
    '<div class="accordion pd-acc" id="pdAcc">' + [
      ['Details', '<p>' + esc(p.description || '') + '</p><p class="mb-0">All prices are in AUD and include GST. Contents may vary slightly with availability, always of equal or greater value.</p>'],
      ['Shipping', '<p class="mb-0">Posted Australia-wide with Australia Post. Standard from A$9.95 metro / A$12.95 regional, Express A$16.95. Free on subscription packages. Metro 2 to 5 business days, regional 4 to 8.</p>'],
      ['Returns', '<p class="mb-0">Damaged or not quite right? Email us within 14 days of delivery and we will make it right. Consumable items cannot be returned once opened, except where required by Australian Consumer Law.</p>']
    ].map(function (a, i) {
      return '<div class="accordion-item"><h2 class="accordion-header"><button class="accordion-button' + (i ? ' collapsed' : '') + '" type="button" data-bs-toggle="collapse" data-bs-target="#acc' + i + '" aria-expanded="' + (!i) + '" aria-controls="acc' + i + '">' + a[0] + '</button></h2>' +
        '<div id="acc' + i + '" class="accordion-collapse collapse' + (i ? '' : ' show') + '" data-bs-parent="#pdAcc"><div class="accordion-body">' + a[1] + '</div></div></div>';
    }).join('') + '</div></div></div>';

  var main = document.getElementById('pdMain'), qty = document.getElementById('qty');
  root.querySelectorAll('.pd-thumb').forEach(function (t) {
    t.addEventListener('click', function () {
      main.src = p.images[+t.getAttribute('data-i')];
      root.querySelectorAll('.pd-thumb').forEach(function (x) { x.setAttribute('aria-current', x === t); });
    });
  });
  function q() { var n = parseInt(qty.value, 10); return isNaN(n) || n < 1 ? 1 : Math.min(n, 99); }
  document.getElementById('qMinus').onclick = function () { qty.value = Math.max(1, q() - 1); };
  document.getElementById('qPlus').onclick = function () { qty.value = Math.min(99, q() + 1); };
  qty.addEventListener('change', function () { qty.value = q(); });
  document.getElementById('addBtn').onclick = function () {
    var meta = {};
    root.querySelectorAll('[data-opt]').forEach(function (s) { meta[s.getAttribute('data-opt')] = s.value; });
    Cart.add({ id: p.id, kind: 'product', name: p.name, price: p.price, qty: q(), image: p.images[0], meta: meta });
    showToast(q() + ' x ' + p.name + ' added to cart');
  };

  var rel = all.filter(function (x) { return x.id !== p.id && (x.genre === p.genre || x.type === p.type); });
  if (rel.length < 4) rel = rel.concat(all.filter(function (x) { return x.id !== p.id && rel.indexOf(x) < 0; }));
  rel = rel.slice(0, 4);
  if (rel.length) {
    document.getElementById('pdRelated').innerHTML = rel.map(function (r) {
      return '<div class="col-6 col-lg-3"><article class="card-cc"><a class="card-img" style="aspect-ratio:1/1;display:block" href="product.html?id=' + encodeURIComponent(r.id) + '" tabindex="-1" aria-hidden="true"><img src="' + esc(r.images[0]) + '" alt="" width="600" height="600" loading="lazy"></a>' +
        '<div class="card-body-cc"><h3 class="h6"><a href="product.html?id=' + encodeURIComponent(r.id) + '" style="color:inherit;text-decoration:none">' + esc(r.name) + '</a></h3><strong>' + formatAUD(r.price) + '</strong></div></article></div>';
    }).join('');
    document.getElementById('pdRelatedSec').hidden = false;
  }
})();
