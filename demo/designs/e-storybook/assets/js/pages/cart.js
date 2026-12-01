(function () {
  'use strict';
  var S = window.SITE || {}, esc = window.escapeHTML, root = document.getElementById('cartRoot');
  var PK = 'cc_promo', ZK = 'cc_postcode';
  function load(k) { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } }
  function save(k, v) { try { if (v) localStorage.setItem(k, v); else localStorage.removeItem(k); } catch (e) {} }
  var promo = load(PK), postcode = load(ZK), msg = { promo: '', pc: '' };
  function find(list, v) { v = String(v == null ? '' : v).toLowerCase(); return (list || []).filter(function (x) { return String(x.id).toLowerCase() === v || String(x.name).toLowerCase() === v; })[0]; }
  function nm(list, v) { var f = find(list, v); return f ? f.name : (typeof v === 'string' ? v : ''); }

  function pkg() { return Cart.get().some(function (i) { return i.meta && i.meta.planType === 'prepaid'; }); }
  function metaList(m) {
    m = m || {}; var o = [], pur = '';
    function add(l, v) { if (v) o.push('<li>' + esc(l) + ': ' + esc(v) + '</li>'); }
    if (m.optionLabels) Object.keys(m.optionLabels).forEach(function (k) { add(k, m.optionLabels[k]); });
    if (m.extraLabels && m.extraLabels.length) add('Extras', m.extraLabels.join(', '));
    if (m.purchaseLabel) pur = '<span class="sf-tag">' + esc(m.purchaseLabel) + '</span>';
    if (m.ageRestricted) o.push('<li>18+ age confirmation at checkout</li>');
    return (o.length ? '<ul class="sf-chips">' + o.join('') + '</ul>' : '') + pur;
  }
  var STARS = function (r) { var o = ''; for (var i = 1; i <= 5; i++) o += '<i class="' + (r >= i - 0.25 ? 'ph-fill ph-star' : (r >= i - 0.75 ? 'ph-fill ph-star-half' : 'ph-light ph-star')) + '"></i>'; return '<span class="gh-stars" aria-hidden="true">' + o + '</span>'; };
  function card(p) {
    var href = 'product.html?id=' + encodeURIComponent(p.id), im = p.images || [], sale = p.compareAt && p.compareAt > p.price;
    return '<article class="gh-card"><a class="gh-card-media" href="' + href + '" tabindex="-1" aria-hidden="true">' + (p.badge ? '<span class="gh-badge' + (sale ? ' is-sale' : '') + '">' + esc(p.badge) + '</span>' : '') +
      '<img src="' + esc(im[0] || '') + '" alt="" width="700" height="700" loading="lazy">' + (im[1] ? '<img class="gh-card-alt" src="' + esc(im[1]) + '" alt="" width="700" height="700" loading="lazy">' : '') + '<span class="gh-card-cta">Choose options</span></a>' +
      '<h3 class="gh-card-title"><a href="' + href + '">' + esc(p.name) + '</a></h3><p class="gh-card-rate" aria-label="Rated ' + p.rating + ' out of 5">' + STARS(p.rating) + '<span>(' + p.reviews + ')</span></p>' +
      '<p class="gh-card-price">' + (sale ? '<span class="now">' + formatAUD(p.price) + '</span> <s>' + formatAUD(p.compareAt) + '</s>' : formatAUD(p.price)) + '</p></article>';
  }
  function discount(sub) {
    var p = (S.promos || []).filter(function (x) { return x.code === promo; })[0];
    if (!p) return 0;
    return Math.min(sub, p.type === 'percent' ? Math.round(sub * p.value) / 100 : p.value);
  }
  function ship() {
    if (pkg()) return { amt: 0, label: 'Free (subscription package)' };
    if (!/^\d{4}$/.test(postcode)) return null;
    var c = S.shipping.cost(postcode, 'standard', false);
    return { amt: c, label: formatAUD(c) + ' (' + S.shipping.zone(postcode) + ')' };
  }
  function render() {
    var items = Cart.get();
    if (!items.length) {
      root.innerHTML = '<div class="sf-empty"><i class="ph-light ph-tote-simple" aria-hidden="true"></i><h3>Your cart is empty</h3><p>Pick a bundle, then choose your book genre and your cosy drink.</p><a class="gh-btn" href="shop.html">Shop bundles</a></div>' +
        '<div class="gh-head gh-head-center sf-more"><p class="gh-script">start here</p><h2>Our bundles</h2></div><div class="gh-grid">' + (S.products || []).slice(0, 4).map(card).join('') + '</div>';
      return;
    }
    var sub = Cart.subtotal(), d = discount(sub), sh = ship(), total = sub - d + (sh ? sh.amt : 0);
    var lines = items.map(function (it, i) {
      var box = false, locked = it.meta && it.meta.planType && it.meta.planType !== 'one-off', href = 'product.html?id=' + encodeURIComponent(it.productId || '');
      return '<article class="sf-line" aria-label="' + esc(it.name) + '"><a class="sf-line-img" href="' + href + '" tabindex="-1" aria-hidden="true"><img src="' + esc(it.image) + '" alt="" width="120" height="120"></a>' +
        '<div class="sf-line-main"><h3><a href="' + href + '">' + esc(it.name) + '</a></h3><div class="sf-line-each">' + formatAUD(it.price) + (box ? '' : ' each') + ' incl. GST</div>' + metaList(it.meta) + '</div>' +
        '<div class="sf-line-end">' + (locked ? '<span class="sf-qty1">Qty 1</span>' : '<div class="qty" role="group" aria-label="Quantity for ' + esc(it.name) + '"><button type="button" data-q="' + i + '" data-d="-1" aria-label="Decrease quantity"><i class="ph-light ph-minus" aria-hidden="true"></i></button><span aria-live="polite">' + it.qty + '</span><button type="button" data-q="' + i + '" data-d="1" aria-label="Increase quantity"><i class="ph-light ph-plus" aria-hidden="true"></i></button></div>') +
        '<span class="line-price">' + formatAUD(it.price * it.qty) + '</span>' +
        '<button type="button" class="remove" data-r="' + i + '"><i class="ph-light ph-trash" aria-hidden="true"></i> Remove</button></div></article>';
    }).join('');
    var pc = pkg() ? '<p class="small mb-0"><i class="ph-light ph-truck" aria-hidden="true"></i> Free shipping on your subscription package.</p>' :
      '<label class="form-label" for="pcIn">Estimate shipping (AU postcode)</label><div class="input-group"><input id="pcIn" class="form-control" inputmode="numeric" maxlength="4" placeholder="e.g. 3000" value="' + esc(postcode) + '" autocomplete="postal-code"><button type="button" class="gh-btn gh-btn-ghost sf-sm" id="pcBtn">Check</button></div><div class="form-msg ' + (msg.pc && msg.pc.charAt(0) === '!' ? 'err' : 'ok') + '" role="status">' + esc((msg.pc || '').replace(/^!/, '')) + '</div>';
    var pr = (S.promos || []).filter(function (x) { return x.code === promo; })[0];
    root.innerHTML = '<div class="sf-cols"><div class="sf-main">' + lines + '<a class="gh-btn gh-btn-ghost" href="shop.html"><i class="ph-light ph-arrow-left" aria-hidden="true"></i> Continue shopping</a></div>' +
      '<aside class="sf-sum" aria-label="Order summary"><h3>Order summary</h3>' +
      '<div class="sum-row"><span>Subtotal</span><span>' + formatAUD(sub) + '</span></div>' +
      (d ? '<div class="sum-row discount"><span>Promo ' + esc(promo) + '</span><span>-' + formatAUD(d) + '</span></div>' : '') +
      '<div class="sum-row"><span>Shipping</span><span>' + (sh ? esc(sh.label) : 'Enter postcode') + '</span></div>' +
      '<div class="sum-row sum-total"><span>Total</span><span>' + formatAUD(total) + '</span></div>' +
      '<div class="sum-gst">Includes GST of ' + formatAUD(total / 11) + '</div>' +
      '<div class="sum-sec"><label class="form-label" for="promoIn">Promo code</label>' + (pr ? '<div class="form-msg ok" role="status"><i class="ph-light ph-tag" aria-hidden="true"></i> ' + esc(pr.code) + ': ' + esc(pr.desc) + ' <button type="button" class="gh-btn gh-btn-ghost sf-sm" id="promoX">Remove</button></div>' :
      '<div class="input-group"><input id="promoIn" class="form-control" placeholder="Enter code" autocomplete="off"><button type="button" class="gh-btn gh-btn-ghost sf-sm" id="promoBtn">Apply</button></div><div class="form-msg err" role="status">' + esc(msg.promo) + '</div>') + '</div>' +
      '<div class="sum-sec">' + pc + '</div>' +
      '<a class="gh-btn sf-full" href="checkout.html">Checkout <i class="ph-light ph-arrow-right" aria-hidden="true"></i></a>' +
      '<p class="small text-muted text-center mt-3 mb-0"><i class="ph-light ph-lock" aria-hidden="true"></i> Demo store, no payment is taken.</p></aside></div>';
  }
  root.addEventListener('click', function (e) {
    var t = e.target.closest('button'); if (!t) return;
    if (t.hasAttribute('data-q')) { var i = +t.getAttribute('data-q'); Cart.update(i, Cart.get()[i].qty + +t.getAttribute('data-d')); }
    else if (t.hasAttribute('data-r')) { Cart.remove(+t.getAttribute('data-r')); showToast('Item removed'); }
    else if (t.id === 'promoBtn') {
      var c = document.getElementById('promoIn').value.trim().toUpperCase();
      if ((S.promos || []).some(function (p) { return p.code === c; })) { promo = c; save(PK, c); msg.promo = ''; showToast('Promo applied'); }
      else msg.promo = c ? 'Sorry, that code is not valid.' : 'Please enter a code.';
      render();
    } else if (t.id === 'promoX') { promo = ''; save(PK, ''); render(); }
    else if (t.id === 'pcBtn') {
      var v = document.getElementById('pcIn').value.trim();
      if (/^\d{4}$/.test(v)) { postcode = v; save(ZK, v); msg.pc = 'Standard shipping to ' + v + ': ' + S.shipping.zone(v) + ' rate.'; }
      else msg.pc = '!Please enter a 4-digit Australian postcode.';
      render(); var f = document.getElementById('pcIn'); if (f) f.focus();
    }
  });
  root.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' && e.target.id === 'promoIn') document.getElementById('promoBtn').click();
    if (e.key === 'Enter' && e.target.id === 'pcIn') document.getElementById('pcBtn').click();
  });
  document.addEventListener('cart:change', render);
  render();
})();
