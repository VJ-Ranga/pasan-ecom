(function () {
  'use strict';
  var S = window.SITE || {}, SP = window.SP, esc = SP.esc, root = document.getElementById('cartRoot');
  var PK = 'cc_promo', ZK = 'cc_postcode', P = 'designs/c-spines/';
  function load(k) { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } }
  function save(k, v) { try { if (v) localStorage.setItem(k, v); else localStorage.removeItem(k); } catch (e) {} }
  var promo = load(PK), postcode = load(ZK), msg = { promo: '', pc: '' };
  function pkg() { return Cart.get().some(function (i) { return i.meta && i.meta.planType === 'prepaid'; }); }
  function promoObj() { return (S.promos || []).filter(function (x) { return x.code === promo; })[0]; }
  function metaList(m) {
    m = m || {}; var o = [];
    function add(l, v) { if (v) o.push('<li><b>' + esc(SP.clean(l)) + ':</b> ' + esc(SP.clean(v)) + '</li>'); }
    if (m.optionLabels) Object.keys(m.optionLabels).forEach(function (k) { add(k, m.optionLabels[k]); });
    if (m.extraLabels && m.extraLabels.length) add('Extras', m.extraLabels.map(SP.clean).join(', '));
    add('Purchase', m.purchaseLabel);
    if (m.ageRestricted) o.push('<li><b>18+</b> age confirmation at checkout</li>');
    return o.length ? '<ul class="meta">' + o.join('') + '</ul>' : '';
  }
  function discount(sub) { var p = promoObj(); return p ? Math.min(sub, p.type === 'percent' ? Math.round(sub * p.value) / 100 : p.value) : 0; }
  function ship() {
    if (pkg()) return { amt: 0, label: 'Free (subscription)' };
    if (!/^\d{4}$/.test(postcode)) return null;
    var c = S.shipping.cost(postcode, 'standard', false);
    return { amt: c, label: formatAUD(c) + ' (' + S.shipping.zone(postcode) + ')' };
  }
  function render() {
    var items = Cart.get();
    if (!items.length) {
      root.innerHTML = '<div class="empty-shelf"><h2>Your cart is empty</h2><p>Nothing on the shelf yet. Pick a bundle, then your genre and drink.</p><div class="cta"><a class="btn" href="' + P + 'shop.html">Shop bundles</a><a class="btn alt" href="' + P + 'shop.html?season=christmas">Christmas bundles</a></div><span class="plank" aria-hidden="true"></span></div>';
      return;
    }
    var sub = Cart.subtotal(), d = discount(sub), sh = ship(), total = sub - d + (sh ? sh.amt : 0);
    var lines = items.map(function (it, i) {
      var locked = it.meta && it.meta.planType === 'prepaid', href = P + 'product.html?id=' + encodeURIComponent(it.productId || '');
      var each = locked && it.meta.months ? formatAUD(it.price) + ' for ' + it.meta.months + ' months' : formatAUD(it.price) + ' each';
      return '<li class="cline" style="--sp:' + SP.pal(i).c + '"><a class="cl-img" href="' + href + '" tabindex="-1" aria-hidden="true"><img src="' + esc(it.image) + '" alt="" width="120" height="120"></a>' +
        '<div class="cl-body"><h2><a href="' + href + '">' + esc(SP.clean(it.name)) + '</a></h2><p class="each">' + each + ', GST included</p>' + metaList(it.meta) + '</div>' +
        '<div class="cl-end">' + (locked ? '<span class="qty-fixed">Qty 1</span>' : '<div class="qty" role="group" aria-label="Quantity for ' + esc(SP.clean(it.name)) + '"><button type="button" data-q="' + i + '" data-d="-1" aria-label="Decrease quantity">&minus;</button><output aria-live="polite">' + it.qty + '</output><button type="button" data-q="' + i + '" data-d="1" aria-label="Increase quantity">+</button></div>') +
        '<span class="lp">' + formatAUD(it.price * it.qty) + '</span><button type="button" class="rm" data-r="' + i + '" aria-label="Remove ' + esc(SP.clean(it.name)) + '">Remove</button></div></li>';
    }).join('');
    var pr = promoObj();
    var pc = pkg() ? '<p class="note">Free postage on your subscription.</p>' :
      '<label for="pcIn">Estimate postage (postcode)</label><div class="row-in"><input id="pcIn" inputmode="numeric" maxlength="4" placeholder="e.g. 3000" value="' + esc(postcode) + '" autocomplete="postal-code"><button type="button" class="btn alt sm" id="pcBtn">Check</button></div><p class="msg ' + (msg.pc && msg.pc.charAt(0) === '!' ? 'err' : 'ok') + '" role="status">' + esc((msg.pc || '').replace(/^!/, '')) + '</p>';
    root.innerHTML = '<div class="cart-grid"><div><ul class="clines">' + lines + '</ul><span class="plank" aria-hidden="true"></span><p class="back"><a href="' + P + 'shop.html">&larr; Keep shopping</a></p></div>' +
      '<aside class="tally" aria-label="Order summary"><h2>Order summary</h2>' +
      '<div class="tr"><span>Subtotal</span><span>' + formatAUD(sub) + '</span></div>' +
      (d ? '<div class="tr disc"><span>Promo ' + esc(promo) + '</span><span>&minus;' + formatAUD(d) + '</span></div>' : '') +
      '<div class="tr"><span>Postage</span><span>' + (sh ? esc(sh.label) : 'Enter postcode') + '</span></div>' +
      '<div class="tr tot"><span>Total</span><span>' + formatAUD(total) + '</span></div><p class="gst">Includes GST of ' + formatAUD(total / 11) + '</p>' +
      '<div class="tsec">' + (pr ? '<p class="msg ok" role="status">' + esc(pr.code) + ': ' + esc(pr.desc) + ' <button type="button" class="lnk" id="promoX">Remove</button></p>' :
        '<label for="promoIn">Promo code</label><div class="row-in"><input id="promoIn" placeholder="Enter code" autocomplete="off"><button type="button" class="btn alt sm" id="promoBtn">Apply</button></div><p class="msg err" role="status">' + esc(msg.promo) + '</p>') + '</div>' +
      '<div class="tsec">' + pc + '</div>' +
      '<a class="btn block" href="' + P + 'checkout.html">Checkout</a><p class="gst demo">Demo store. No payment is taken.</p></aside></div>';
  }
  root.addEventListener('click', function (e) {
    var t = e.target.closest('button'); if (!t) return;
    if (t.hasAttribute('data-q')) { var i = +t.getAttribute('data-q'); Cart.update(i, Cart.get()[i].qty + +t.getAttribute('data-d')); }
    else if (t.hasAttribute('data-r')) { Cart.remove(+t.getAttribute('data-r')); showToast('Removed from your cart'); }
    else if (t.id === 'promoBtn') {
      var c = document.getElementById('promoIn').value.trim().toUpperCase();
      if ((S.promos || []).some(function (p) { return p.code === c; })) { promo = c; save(PK, c); msg.promo = ''; showToast('Promo code applied'); }
      else msg.promo = c ? 'Sorry, that code is not valid.' : 'Please enter a code.';
      render();
    } else if (t.id === 'promoX') { promo = ''; save(PK, ''); render(); }
    else if (t.id === 'pcBtn') {
      var v = document.getElementById('pcIn').value.trim();
      if (/^\d{4}$/.test(v)) { postcode = v; save(ZK, v); msg.pc = 'Standard postage to ' + v + ': ' + S.shipping.zone(v) + ' rate.'; }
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
