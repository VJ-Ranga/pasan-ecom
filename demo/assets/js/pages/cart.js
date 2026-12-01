(function () {
  'use strict';
  var S = window.SITE || {}, esc = window.escapeHTML, root = document.getElementById('cartRoot');
  var PK = 'cc_promo', ZK = 'cc_postcode';
  function load(k) { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } }
  function save(k, v) { try { if (v) localStorage.setItem(k, v); else localStorage.removeItem(k); } catch (e) {} }
  var promo = load(PK), postcode = load(ZK), msg = { promo: '', pc: '' };
  function find(list, v) { v = String(v == null ? '' : v).toLowerCase(); return (list || []).filter(function (x) { return String(x.id).toLowerCase() === v || String(x.name).toLowerCase() === v; })[0]; }
  function nm(list, v) { var f = find(list, v); return f ? f.name : (typeof v === 'string' ? v : ''); }

  function metaList(m) {
    m = m || []; var o = [];
    function add(l, v) { if (v) o.push('<li><strong>' + l + ':</strong> ' + esc(v) + '</li>'); }
    add('Plan', m.plan && typeof m.plan === 'object' ? m.plan.name : nm(S.plans, m.plan || m.planId));
    add('Genre', nm(S.genres, m.genre || m.genreId));
    add('Drink', nm(S.drinks, m.drink || m.drinkId));
    add('Format', nm(S.coffeeFormats, m.format || m.coffeeFormat));
    var ex = Array.isArray(m.extras) ? m.extras.map(function (e) { return typeof e === 'object' ? e.name : nm(S.extras, e); }).filter(Boolean) : [];
    if (ex.length) add('Extras', ex.join(', '));
    if (m.gift) add('Gift', typeof m.gift === 'string' ? m.gift : 'Yes' + (m.giftMessage ? ' (with message)' : ''));
    Object.keys(m).forEach(function (k) { // product options such as size/colour
      if (['plan', 'planId', 'planType', 'genre', 'genreId', 'drink', 'drinkId', 'format', 'coffeeFormat', 'extras', 'gift', 'giftMessage', 'payInThree', 'months'].indexOf(k) < 0 && typeof m[k] === 'string') add(esc(k), m[k]);
    });
    return o.length ? '<ul class="meta">' + o.join('') + '</ul>' : '';
  }
  function discount(sub) {
    var p = (S.promos || []).filter(function (x) { return x.code === promo; })[0];
    if (!p) return 0;
    return Math.min(sub, p.type === 'percent' ? Math.round(sub * p.value) / 100 : p.value);
  }
  function ship() {
    if (Cart.hasPackage()) return { amt: 0, label: 'Free (subscription package)' };
    if (!/^\d{4}$/.test(postcode)) return null;
    var c = S.shipping.cost(postcode, 'standard', false);
    return { amt: c, label: formatAUD(c) + ' (' + S.shipping.zone(postcode) + ')' };
  }
  function render() {
    var items = Cart.get();
    if (!items.length) {
      root.innerHTML = '<div class="cart-empty"><i class="fa-solid fa-bag-shopping" aria-hidden="true"></i><h2>Your cart is <em class="accent">empty</em></h2><p>Nothing here yet. Build a box of your favourite book and brew, or browse our one-off bundles.</p><div class="cta"><a class="btn-cc btn-cc-primary" href="build-your-box.html">Build your box</a><a class="btn-cc btn-cc-outline" href="shop.html">Browse the shop</a></div></div>';
      return;
    }
    var sub = Cart.subtotal(), d = discount(sub), sh = ship(), total = sub - d + (sh ? sh.amt : 0);
    var lines = items.map(function (it, i) {
      var box = it.kind === 'box';
      return '<article class="cart-line" aria-label="' + esc(it.name) + '"><img src="' + esc(it.image) + '" alt="" width="120" height="120">' +
        '<div>' + (box ? '<span class="badge-box">Your box</span>' : '') + '<h2>' + esc(it.name) + '</h2><div class="text-muted small">' + formatAUD(it.price) + (box ? '' : ' each') + ' incl. GST</div>' + metaList(it.meta) + '</div>' +
        '<div class="row-end">' + (box ? '<span></span>' : '<div class="qty" role="group" aria-label="Quantity for ' + esc(it.name) + '"><button type="button" data-q="' + i + '" data-d="-1" aria-label="Decrease quantity"><i class="fa-solid fa-minus" aria-hidden="true"></i></button><span aria-live="polite">' + it.qty + '</span><button type="button" data-q="' + i + '" data-d="1" aria-label="Increase quantity"><i class="fa-solid fa-plus" aria-hidden="true"></i></button></div>') +
        '<span class="line-price">' + formatAUD(it.price * it.qty) + '</span>' +
        '<button type="button" class="remove" data-r="' + i + '"><i class="fa-regular fa-trash-can" aria-hidden="true"></i> Remove</button></div></article>';
    }).join('');
    var pc = Cart.hasPackage() ? '<p class="small mb-0"><i class="fa-solid fa-truck-fast text-success" aria-hidden="true"></i> Free shipping on your subscription package.</p>' :
      '<label class="form-label" for="pcIn">Estimate shipping (AU postcode)</label><div class="input-group"><input id="pcIn" class="form-control" inputmode="numeric" maxlength="4" placeholder="e.g. 3000" value="' + esc(postcode) + '" autocomplete="postal-code"><button type="button" class="btn-cc btn-cc-secondary btn-cc-sm" id="pcBtn">Check</button></div><div class="form-msg ' + (msg.pc && msg.pc.charAt(0) === '!' ? 'err' : 'ok') + '" role="status">' + esc((msg.pc || '').replace(/^!/, '')) + '</div>';
    var pr = (S.promos || []).filter(function (x) { return x.code === promo; })[0];
    root.innerHTML = '<div class="row g-4"><div class="col-lg-8">' + lines + '<a class="btn-cc btn-cc-ghost" href="shop.html"><i class="fa-solid fa-arrow-left" aria-hidden="true"></i> Continue shopping</a></div>' +
      '<div class="col-lg-4"><div class="sum-card"><h2>Order summary</h2>' +
      '<div class="sum-row"><span>Subtotal</span><span>' + formatAUD(sub) + '</span></div>' +
      (d ? '<div class="sum-row discount"><span>Promo ' + esc(promo) + '</span><span>-' + formatAUD(d) + '</span></div>' : '') +
      '<div class="sum-row"><span>Shipping</span><span>' + (sh ? esc(sh.label) : 'Enter postcode') + '</span></div>' +
      '<div class="sum-row sum-total"><span>Total</span><span>' + formatAUD(total) + '</span></div>' +
      '<div class="sum-gst">Includes GST of ' + formatAUD(total / 11) + '</div>' +
      '<div class="sum-sec"><label class="form-label" for="promoIn">Promo code</label>' + (pr ? '<div class="form-msg ok" role="status"><i class="fa-solid fa-tag" aria-hidden="true"></i> ' + esc(pr.code) + ': ' + esc(pr.desc) + ' <button type="button" class="btn-cc btn-cc-ghost btn-cc-sm" id="promoX">Remove</button></div>' :
      '<div class="input-group"><input id="promoIn" class="form-control" placeholder="Enter code" autocomplete="off"><button type="button" class="btn-cc btn-cc-secondary btn-cc-sm" id="promoBtn">Apply</button></div><div class="form-msg err" role="status">' + esc(msg.promo) + '</div>') + '</div>' +
      '<div class="sum-sec">' + pc + '</div>' +
      '<a class="btn-cc btn-cc-primary btn-cc-lg btn-cc-block" href="checkout.html">Checkout <i class="fa-solid fa-arrow-right" aria-hidden="true"></i></a>' +
      '<p class="small text-muted text-center mt-3 mb-0"><i class="fa-solid fa-lock" aria-hidden="true"></i> Demo store, no payment is taken.</p></div></div></div>';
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
