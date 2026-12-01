(function () {
  'use strict';
  var S = window.SITE || {}, esc = (window.D ? window.D.esc : window.escapeHTML), root = document.getElementById('coRoot'), P = 'designs/d-bookshop/';
  var placed = false, form, ship = 'standard', pay = 'card';
  function load(k) { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } }
  var promo = load('cc_promo'), pcSaved = load('cc_postcode');
  var STATES = [['ACT', 'Australian Capital Territory'], ['NSW', 'New South Wales'], ['NT', 'Northern Territory'], ['QLD', 'Queensland'], ['SA', 'South Australia'], ['TAS', 'Tasmania'], ['VIC', 'Victoria'], ['WA', 'Western Australia']];
  function any(f) { return Cart.get().some(f); }
  function hasRolling() { return any(function (i) { return i.meta && (i.meta.purchase === 'rolling' || i.meta.planType === 'rolling'); }); }
  function canP3() { return any(function (i) { return i.meta && i.meta.payInThree; }); }
  function needs18() { return any(function (i) { return i.meta && (i.meta.ageRestricted || /very spicy/i.test(JSON.stringify(i.meta.optionLabels || {}))); }); }
  function metaTxt(m) {
    m = m || {}; var o = m.optionLabels ? Object.keys(m.optionLabels).map(function (k) { return m.optionLabels[k]; }) : [];
    if (m.extraLabels && m.extraLabels.length) o.push('+ ' + m.extraLabels.join(', '));
    if (m.purchaseLabel) o.push(m.purchaseLabel);
    return o.join(' / ');
  }
  function totals() {
    var sub = Cart.subtotal(), pr = (S.promos || []).filter(function (p) { return p.code === promo; })[0];
    var d = pr ? Math.min(sub, pr.type === 'percent' ? Math.round(sub * pr.value) / 100 : pr.value) : 0;
    var pcEl = form && form.elements.postcode, pc = pcEl && /^\d{4}$/.test(pcEl.value) ? pcEl.value : (pcSaved || '3000');
    var sh = S.shipping.cost(pc, ship, Cart.hasPackage());
    return { sub: sub, d: d, sh: sh, total: sub - d + sh };
  }
  function summaryHTML(items, t) {
    return '<ul class="sum-items">' + items.map(function (i) {
      return '<li><img src="' + esc(i.image) + '" alt="" width="52" height="52"><span><b>' + esc(i.name) + '</b><small>Qty ' + i.qty + (metaTxt(i.meta) ? ' / ' + esc(metaTxt(i.meta)) : '') + '</small></span><em>' + formatAUD(i.price * i.qty) + '</em></li>';
    }).join('') + '</ul><dl class="tot"><div><dt>Subtotal</dt><dd>' + formatAUD(t.sub) + '</dd></div>' + (t.d ? '<div class="disc"><dt>Promo ' + esc(promo) + '</dt><dd>-' + formatAUD(t.d) + '</dd></div>' : '') +
      '<div><dt>Postage</dt><dd>' + (t.sh ? formatAUD(t.sh) : 'Free') + '</dd></div><div class="grand"><dt>Total</dt><dd>' + formatAUD(t.total) + '</dd></div></dl><p class="gst">Includes GST of ' + formatAUD(t.total / 11) + '</p>';
  }
  function field(id, label, type, cls, err, ac) {
    return '<div class="f ' + (cls || '') + '"><label for="f_' + id + '">' + label + '</label><input class="fld" id="f_' + id + '" name="' + id + '" type="' + (type || 'text') + '" autocomplete="' + (ac || 'on') + '" required aria-describedby="e_' + id + '"><p class="err" id="e_' + id + '">' + err + '</p></div>';
  }
  function opt(name, val, title, sub, price, checked) {
    return '<label class="opt"><input type="radio" name="' + name + '" value="' + val + '"' + (checked ? ' checked' : '') + '><span class="ot"><b>' + title + '</b><small>' + sub + '</small></span>' + (price ? '<span class="op">' + price + '</span>' : '') + '</label>';
  }
  function dates() {
    var t = totals(), a = Math.round(t.total / 3 * 100) / 100, out = [];
    for (var i = 0; i < 3; i++) { var d = new Date(); d.setDate(d.getDate() + i * 30); out.push([i ? d.toLocaleDateString('en-AU', { day: 'numeric', month: 'short', year: 'numeric' }) : 'Today', i === 2 ? Math.round((t.total - a * 2) * 100) / 100 : a]); }
    return out;
  }
  function build() {
    var items = Cart.get();
    if (!items.length) {
      root.innerHTML = '<div class="pg-head"><span class="lab">Checkout</span><h1>Nothing to check out</h1></div><div class="slip empty"><p>Your cart is empty. Add a box or a bundle first.</p><div class="acts"><a class="btn" href="' + P + 'product.html?id=book-brew-box">Build your box</a><a class="btn alt" href="' + P + 'shop.html">Browse the shop</a></div></div>';
      return;
    }
    var roll = hasRolling(), p3 = canP3(), pk = Cart.hasPackage();
    if (roll && (pay === 'afterpay' || pay === 'zip')) pay = 'card';
    if (!p3 && pay === 'pay3') pay = 'card';
    var pays = [['card', 'Credit or debit card', 'Visa, Mastercard, Amex'], ['wallet', 'Apple Pay / Google Pay', 'Use your phone or browser wallet'], ['paypal', 'PayPal', 'Pay with your PayPal account']];
    if (!roll) { pays.push(['afterpay', 'Afterpay', 'Four interest-free instalments']); pays.push(['zip', 'Zip', 'Buy now, pay later']); }
    if (p3) pays.push(['pay3', 'Pay in 3', 'Split your package into 3 monthly payments']);
    root.innerHTML = '<div class="pg-head"><span class="lab">Checkout</span><h1>Checkout</h1></div><p class="demo-note" role="note"><b>Demo checkout.</b> No payment is taken. Please do not enter real card details.</p>' +
      '<form id="coForm" novalidate class="two"><div class="steps">' +
      '<section class="slip" aria-labelledby="h1c"><h2 id="h1c"><span>1</span>Contact</h2><div class="grid2">' + field('email', 'Email', 'email', 'full', 'Please enter a valid email address.', 'email') + field('phone', 'Phone', 'tel', 'full', 'Please enter an Australian phone number (8 to 10 digits).', 'tel') + '</div></section>' +
      '<section class="slip" aria-labelledby="h2c"><h2 id="h2c"><span>2</span>Delivery address</h2><div class="grid2">' +
      field('first', 'First name', 'text', '', 'Please enter your first name.', 'given-name') + field('last', 'Last name', 'text', '', 'Please enter your last name.', 'family-name') +
      field('address', 'Street address', 'text', 'full', 'Please enter your street address.', 'address-line1') + field('suburb', 'Suburb', 'text', '', 'Please enter your suburb.', 'address-level2') +
      '<div class="f"><label for="f_state">State or territory</label><select class="fld" id="f_state" name="state" required autocomplete="address-level1" aria-describedby="e_state"><option value="">Select</option>' + STATES.map(function (s) { return '<option value="' + s[0] + '">' + s[0] + ' - ' + s[1] + '</option>'; }).join('') + '</select><p class="err" id="e_state">Please choose a state or territory.</p></div>' +
      '<div class="f"><label for="f_postcode">Postcode</label><input class="fld" id="f_postcode" name="postcode" inputmode="numeric" maxlength="4" autocomplete="postal-code" required aria-describedby="e_postcode"><p class="err" id="e_postcode">Enter a 4-digit postcode.</p></div>' +
      '<div class="f full"><label for="f_notes">Delivery notes or allergies (optional)</label><textarea class="fld" id="f_notes" name="notes" rows="2"></textarea></div></div></section>' +
      '<section class="slip" aria-labelledby="h3c"><h2 id="h3c"><span>3</span>Postage</h2>' + (pk ? '<p class="note">Postage is free on subscriptions.</p>' : '') +
      opt('ship', 'standard', 'Australia Post Standard', 'Metro 2 to 5 business days, regional 4 to 8', '<span id="pStd"></span>', true) + opt('ship', 'express', 'Australia Post Express', '1 to 3 business days', '<span id="pExp"></span>') + '</section>' +
      '<section class="slip" aria-labelledby="h4c"><h2 id="h4c"><span>4</span>Payment</h2><div role="radiogroup" aria-label="Payment method">' + pays.map(function (p) { return opt('pay', p[0], p[1], p[2], '', p[0] === pay); }).join('') + '</div>' +
      '<div class="panel" id="panelCard"><p class="note"><b>Demo, no payment taken.</b> These fields do nothing.</p><div class="grid2"><div class="f full"><label for="c_num">Card number (demo)</label><input class="fld" id="c_num" inputmode="numeric" autocomplete="off" placeholder="4242 4242 4242 4242" maxlength="19"></div><div class="f"><label for="c_exp">Expiry (demo)</label><input class="fld" id="c_exp" autocomplete="off" placeholder="MM / YY" maxlength="7"></div><div class="f"><label for="c_cvc">CVC (demo)</label><input class="fld" id="c_cvc" autocomplete="off" placeholder="123" maxlength="4"></div></div></div>' +
      '<div class="panel" id="panelOther" hidden><p class="note" id="otherTxt"></p></div><div class="panel" id="panelP3" hidden><b>Your Pay in 3 dates</b><ul class="sched" id="sched"></ul><p class="note">Demo only. Nothing is scheduled.</p></div></section>' +
      '<section class="slip" aria-labelledby="h5c"><h2 id="h5c"><span>5</span>Confirm</h2>' +
      (needs18() ? '<div class="f chk"><input type="checkbox" id="f_age" name="age" required aria-describedby="e_age"><label for="f_age">I am 18 or older. My order includes adult-rated books.</label><p class="err" id="e_age">You must be 18 or over to order this.</p></div>' : '') +
      '<div class="f chk"><input type="checkbox" id="f_terms" name="terms" required aria-describedby="e_terms"><label for="f_terms">I agree to the terms and the privacy policy.</label><p class="err" id="e_terms">Please accept the terms to continue.</p></div>' +
      '<button type="submit" class="btn big wide" id="placeBtn">Place order</button><p class="note">Demo checkout. No real payment is taken.</p></section></div>' +
      '<aside class="slip sum" aria-label="Order summary"><h2>Your order</h2><div id="sumBody"></div><a class="back" href="' + P + 'cart.html">Edit cart</a></aside></form>';
    form = document.getElementById('coForm');
    if (pcSaved) form.elements.postcode.value = pcSaved;
    refresh();
    form.addEventListener('input', function (e) { if (e.target.classList.contains('bad')) validateOne(e.target); if (e.target.name === 'postcode') refresh(); });
    form.addEventListener('change', function (e) {
      if (e.target.name === 'ship') ship = e.target.value;
      if (e.target.name === 'pay') pay = e.target.value;
      if (e.target.tagName === 'SELECT' || e.target.type === 'checkbox') validateOne(e.target);
      refresh();
    });
    form.addEventListener('submit', submit);
  }
  function refresh() {
    var t = totals(), pk = Cart.hasPackage(), pcv = form.elements.postcode.value;
    document.getElementById('pStd').textContent = pk ? 'Free' : formatAUD(S.shipping.cost(/^\d{4}$/.test(pcv) ? pcv : (pcSaved || '3000'), 'standard', false));
    document.getElementById('pExp').textContent = pk ? 'Free' : formatAUD(S.shipping.rates.express);
    document.getElementById('sumBody').innerHTML = summaryHTML(Cart.get(), t);
    document.getElementById('panelCard').hidden = pay !== 'card';
    var other = { wallet: 'You would confirm with Apple Pay or Google Pay on your device.', paypal: 'You would be sent to PayPal to approve.', afterpay: 'Four instalments of ' + formatAUD(t.total / 4) + ', interest-free.', zip: 'You would be sent to Zip to split the payment.' };
    var po = document.getElementById('panelOther'); po.hidden = !other[pay]; document.getElementById('otherTxt').textContent = (other[pay] || '') + ' (Demo only.)';
    document.getElementById('panelP3').hidden = pay !== 'pay3';
    if (pay === 'pay3') document.getElementById('sched').innerHTML = dates().map(function (r) { return '<li><span>' + r[0] + '</span><b>' + formatAUD(r[1]) + '</b></li>'; }).join('');
  }
  function check(el) {
    var v = (el.value || '').trim(), n = el.name;
    if (el.type === 'checkbox') return el.checked;
    if (n === 'email') return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
    if (n === 'phone') return /^\d{8,10}$/.test(v.replace(/[\s()+-]/g, '').replace(/^61/, ''));
    if (n === 'postcode') return /^\d{4}$/.test(v);
    return v.length > 0;
  }
  function validateOne(el) { var ok = check(el); el.classList.toggle('bad', !ok); el.setAttribute('aria-invalid', String(!ok)); return ok; }
  function submit(e) {
    e.preventDefault();
    var bad = null;
    Array.prototype.forEach.call(form.querySelectorAll('[required]'), function (el) { if (!validateOne(el) && !bad) bad = el; });
    if (bad) { bad.focus(); showToast('Please check the marked fields', 'error'); return; }
    var items = Cart.get().slice(), t = totals(), em = form.elements.email.value.trim(), no = 'CC-' + Math.floor(100000 + Math.random() * 900000);
    var addr = [form.elements.first.value + ' ' + form.elements.last.value, form.elements.address.value, form.elements.suburb.value + ' ' + form.elements.state.value + ' ' + form.elements.postcode.value].map(esc).join('<br>');
    var payLbl = { card: 'Card', wallet: 'Apple Pay / Google Pay', paypal: 'PayPal', afterpay: 'Afterpay', zip: 'Zip', pay3: 'Pay in 3' }[pay] + ' (demo)';
    var d = new Date(), stamp = d.toLocaleDateString('en-AU', { day: '2-digit', month: 'short', year: 'numeric' }).toUpperCase();
    placed = true;
    root.innerHTML = '<div class="pg-head"><span class="lab">Checkout</span><h1>Order placed</h1><p>A receipt would be emailed to <b>' + esc(em) + '</b>.</p></div>' +
      '<div class="two"><section class="slip done"><span class="stamp" aria-hidden="true">Paid in demo<br>' + stamp + '</span><span class="lab">Order number</span><p class="ordno">' + no + '</p><p class="demo-note" role="note">This was a demo. No payment was taken and nothing will be posted.</p>' + summaryHTML(items, t) + '</section>' +
      '<aside class="slip"><h2>Delivering to</h2><p>' + addr + '</p><p class="note">' + (ship === 'express' ? 'Australia Post Express' : 'Australia Post Standard') + ' / ' + payLbl + '</p><h2>What happens next</h2><ol class="next"><li>A receipt lands in your inbox in a few minutes.</li><li>We pack it by hand within two business days.</li><li>Tracking arrives by email when it posts.</li></ol><a class="btn" href="' + P + 'index.html">Back to home</a></aside></div>';
    Cart.clear();
    try { localStorage.removeItem('cc_promo'); } catch (x) {}
    window.scrollTo(0, 0); document.title = 'Order placed | Chapter & Cup'; document.querySelector('h1').setAttribute('tabindex', '-1'); document.querySelector('h1').focus();
  }
  document.addEventListener('cart:change', function () { if (!placed) build(); });
  build();
})();
