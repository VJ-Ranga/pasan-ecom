(function () {
  'use strict';
  var S = window.SITE || {}, D = window.D, esc = D.esc, root = document.getElementById('cartRoot'), P = 'designs/d-bookshop/';
  function load(k) { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } }
  function save(k, v) { try { if (v) localStorage.setItem(k, v); else localStorage.removeItem(k); } catch (e) {} }
  var promo = load('cc_promo'), postcode = load('cc_postcode'), msg = { promo: '', pc: '' };
  var SP = ['#F29AB6', '#B8A4E3', '#A9C9A4', '#F6B98A'];
  function pkg() { return Cart.get().some(function (i) { return i.meta && i.meta.planType === 'prepaid'; }); }
  function metaList(m) {
    m = m || {}; var o = [];
    function add(l, v) { if (v) o.push('<li><b>' + esc(l) + '</b> ' + esc(v) + '</li>'); }
    if (m.optionLabels) Object.keys(m.optionLabels).forEach(function (k) { add(k, m.optionLabels[k]); });
    if (m.extraLabels && m.extraLabels.length) add('Extras', m.extraLabels.join(', '));
    add('Plan', m.purchaseLabel);
    if (m.ageRestricted) o.push('<li><b>18+</b> age check at checkout</li>');
    return o.length ? '<ul class="meta">' + o.join('') + '</ul>' : '';
  }
  function promoObj() { return (S.promos || []).filter(function (x) { return x.code === promo; })[0]; }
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
      root.innerHTML = '<div class="pg-head"><span class="lab">Your basket</span><h1>Nothing on your slip</h1></div><div class="slip empty"><p>Your cart is empty. Have a look at the Bookish Bundles.</p><div class="acts"><a class="btn" href="' + P + 'shop.html">Shop bundles</a><a class="btn alt" href="' + P + 'shop.html">Browse the shop</a></div></div>';
      return;
    }
    var sub = Cart.subtotal(), d = discount(sub), sh = ship(), total = sub - d + (sh ? sh.amt : 0), pr = promoObj();
    var lines = items.map(function (it, i) {
      var locked = it.meta && it.meta.planType && it.meta.planType !== 'one-off', href = P + 'product.html?id=' + encodeURIComponent(it.productId || it.id || '');
      return '<li class="line" style="--sp:' + SP[i % SP.length] + '"><a class="th" href="' + href + '" tabindex="-1" aria-hidden="true"><img src="' + esc(it.image) + '" alt="" width="96" height="96"></a>' +
        '<div class="ln-main"><span class="lab">Item ' + (i < 9 ? '0' : '') + (i + 1) + '</span><h2><a href="' + href + '">' + esc(it.name) + '</a></h2><span class="each">' + formatAUD(it.price) + (locked ? '' : ' each') + '</span>' + metaList(it.meta) + '</div>' +
        '<div class="ln-end">' + (locked ? '<span class="qty-fixed">Qty 1</span>' : '<div class="qty" role="group" aria-label="Quantity for ' + esc(it.name) + '"><button type="button" data-q="' + i + '" data-d="-1" aria-label="Decrease quantity">&minus;</button><span aria-live="polite">' + it.qty + '</span><button type="button" data-q="' + i + '" data-d="1" aria-label="Increase quantity">+</button></div>') +
        '<b class="lp">' + formatAUD(it.price * it.qty) + '</b><button type="button" class="rm" data-r="' + i + '" aria-label="Remove ' + esc(it.name) + '">Remove</button></div></li>';
    }).join('');
    var pc = pkg() ? '<p class="note">Postage is free on subscriptions.</p>' :
      '<label class="lab" for="pcIn">Postage estimate: postcode</label><div class="inline"><input id="pcIn" class="fld" inputmode="numeric" maxlength="4" placeholder="3000" value="' + esc(postcode) + '" autocomplete="postal-code"><button type="button" class="btn alt sm" id="pcBtn">Check</button></div><p class="fmsg ' + (msg.pc && msg.pc.charAt(0) === '!' ? 'err' : 'ok') + '" role="status">' + esc((msg.pc || '').replace(/^!/, '')) + '</p>';
    root.innerHTML = '<div class="pg-head"><span class="lab">Your basket</span><h1>Your cart</h1><p>' + Cart.count() + (Cart.count() === 1 ? ' item' : ' items') + ' ready to check out.</p></div>' +
      '<div class="two"><section class="slip" aria-label="Cart items"><ul class="lines">' + lines + '</ul><a class="back" href="' + P + 'shop.html">Continue shopping</a></section>' +
      '<aside class="slip sum" aria-label="Order summary"><h2>Totals</h2>' +
      '<dl class="tot"><div><dt>Subtotal</dt><dd>' + formatAUD(sub) + '</dd></div>' + (d ? '<div class="disc"><dt>Promo ' + esc(promo) + '</dt><dd>-' + formatAUD(d) + '</dd></div>' : '') +
      '<div><dt>Postage</dt><dd>' + (sh ? esc(sh.label) : 'Enter postcode') + '</dd></div><div class="grand"><dt>Total</dt><dd>' + formatAUD(total) + '</dd></div></dl><p class="gst">Includes GST of ' + formatAUD(total / 11) + '</p>' +
      '<div class="blk"><label class="lab" for="promoIn">Promo code</label>' + (pr ? '<p class="fmsg ok" role="status">' + esc(pr.code) + ': ' + esc(pr.desc) + ' <button type="button" class="lnk" id="promoX">Remove</button></p>' :
      '<div class="inline"><input id="promoIn" class="fld" placeholder="e.g. BOOKLOVER10" autocomplete="off"><button type="button" class="btn alt sm" id="promoBtn">Apply</button></div><p class="fmsg err" role="status">' + esc(msg.promo) + '</p>') + '</div>' +
      '<div class="blk">' + pc + '</div><a class="btn big wide" href="' + P + 'checkout.html">Checkout</a><p class="note">Demo store. No payment is taken.</p></aside></div>';
  }
  root.addEventListener('click', function (e) {
    var t = e.target.closest('button'); if (!t) return;
    if (t.hasAttribute('data-q')) { var i = +t.getAttribute('data-q'); Cart.update(i, Cart.get()[i].qty + +t.getAttribute('data-d')); }
    else if (t.hasAttribute('data-r')) { Cart.remove(+t.getAttribute('data-r')); showToast('Item removed'); }
    else if (t.id === 'promoBtn') {
      var c = document.getElementById('promoIn').value.trim().toUpperCase();
      if ((S.promos || []).some(function (p) { return p.code === c; })) { promo = c; save('cc_promo', c); msg.promo = ''; showToast('Promo applied'); }
      else msg.promo = c ? 'Sorry, that code is not valid.' : 'Please enter a code.';
      render();
    } else if (t.id === 'promoX') { promo = ''; save('cc_promo', ''); render(); }
    else if (t.id === 'pcBtn') {
      var v = document.getElementById('pcIn').value.trim();
      if (/^\d{4}$/.test(v)) { postcode = v; save('cc_postcode', v); msg.pc = 'Standard postage to ' + v + ': ' + S.shipping.zone(v) + ' rate.'; }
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
