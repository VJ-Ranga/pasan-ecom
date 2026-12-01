(function () {
  'use strict';
  var S = window.SITE || {}, SP = window.SP, esc = SP.esc, root = document.getElementById('coRoot'), P = 'designs/c-spines/';
  var placed = false;
  function load(k) { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } }
  var promo = load('cc_promo'), pcSaved = load('cc_postcode');
  var STATES = [['ACT', 'Australian Capital Territory'], ['NSW', 'New South Wales'], ['NT', 'Northern Territory'], ['QLD', 'Queensland'], ['SA', 'South Australia'], ['TAS', 'Tasmania'], ['VIC', 'Victoria'], ['WA', 'Western Australia']];
  var form, ship = 'standard', pay = 'card';
  function metaOf(i) { return i.meta || {}; }
  function hasRolling() { return Cart.get().some(function (i) { return metaOf(i).purchase === 'rolling' || metaOf(i).planType === 'rolling'; }); }
  function canP3() { return Cart.get().some(function (i) { return metaOf(i).payInThree; }); }
  function needAge() {
    return Cart.get().some(function (i) {
      var m = metaOf(i), ol = m.optionLabels ? Object.keys(m.optionLabels).map(function (k) { return String(m.optionLabels[k]); }).join(' ') : '';
      return m.ageRestricted || /very spicy/i.test(ol);
    });
  }
  function metaTxt(m) {
    m = m || {}; var o = m.optionLabels ? Object.keys(m.optionLabels).map(function (k) { return SP.clean(m.optionLabels[k]); }) : [];
    if (m.extraLabels && m.extraLabels.length) o.push('+ ' + m.extraLabels.map(SP.clean).join(', '));
    if (m.purchaseLabel) o.push(SP.clean(m.purchaseLabel));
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
    return '<ul class="sl">' + items.map(function (i, n) {
      return '<li style="--sp:' + SP.pal(n).c + '"><img src="' + esc(i.image) + '" alt="" width="56" height="56"><div>' + esc(SP.clean(i.name)) + '<small>Qty ' + i.qty + '</small>' + (metaTxt(i.meta) ? '<small>' + esc(metaTxt(i.meta)) + '</small>' : '') + '</div><strong>' + formatAUD(i.price * i.qty) + '</strong></li>';
    }).join('') + '</ul><div class="tr"><span>Subtotal</span><span>' + formatAUD(t.sub) + '</span></div>' +
      (t.d ? '<div class="tr disc"><span>Promo ' + esc(promo) + '</span><span>&minus;' + formatAUD(t.d) + '</span></div>' : '') +
      '<div class="tr"><span>Postage</span><span>' + (t.sh ? formatAUD(t.sh) : 'Free') + '</span></div>' +
      '<div class="tr tot"><span>Total</span><span>' + formatAUD(t.total) + '</span></div><p class="gst">Includes GST of ' + formatAUD(t.total / 11) + '</p>';
  }
  function field(id, label, type, cls, err, ac, extra) {
    return '<div class="fld ' + (cls || '') + '"><label for="f_' + id + '">' + label + '</label><input id="f_' + id + '" name="' + id + '" type="' + (type || 'text') + '" autocomplete="' + (ac || 'on') + '" required aria-describedby="e_' + id + '"' + (extra || '') + '><p class="ferr" id="e_' + id + '">' + err + '</p></div>';
  }
  function opt(name, val, title, sub, price, checked) {
    return '<label class="opt"><input type="radio" name="' + name + '" value="' + val + '"' + (checked ? ' checked' : '') + '><span class="ot"><b>' + title + '</b><small>' + sub + '</small></span>' + (price != null ? '<span class="op">' + price + '</span>' : '') + '</label>';
  }
  function dates() {
    var t = totals(), a = Math.round(t.total / 3 * 100) / 100, out = [];
    for (var i = 0; i < 3; i++) { var d = new Date(); d.setDate(d.getDate() + i * 30); out.push([i ? d.toLocaleDateString('en-AU', { day: 'numeric', month: 'short', year: 'numeric' }) : 'Today', i === 2 ? Math.round((t.total - a * 2) * 100) / 100 : a]); }
    return out;
  }
  function build() {
    var items = Cart.get();
    if (!items.length) {
      root.innerHTML = '<div class="empty-shelf"><h1>Nothing to check out</h1><p>Your cart is empty. Add a box or a bundle first.</p><div class="cta"><a class="btn" href="' + P + 'product.html?id=book-brew-box">Build your box</a><a class="btn alt" href="' + P + 'shop.html">Browse the shop</a></div><span class="plank" aria-hidden="true"></span></div>';
      return;
    }
    var roll = hasRolling(), p3 = canP3(), pkg = Cart.hasPackage();
    if (roll && (pay === 'afterpay' || pay === 'zip')) pay = 'card';
    if (!p3 && pay === 'pay3') pay = 'card';
    var pays = [['card', 'Card', 'Visa, Mastercard, Amex'], ['wallet', 'Apple Pay / Google Pay', 'Pay with your phone or browser wallet'], ['paypal', 'PayPal', 'Pay with your PayPal account']];
    if (!roll) { pays.push(['afterpay', 'Afterpay', 'Four interest-free instalments']); pays.push(['zip', 'Zip', 'Buy now, pay later']); }
    if (p3) pays.push(['pay3', 'Pay in 3', 'Split your package over 3 monthly payments']);
    root.innerHTML = '<h1 class="pg-t">Checkout</h1><p class="demo-note" role="note"><b>Demo checkout.</b> No payment is taken and nothing will be posted.</p>' +
      '<form id="coForm" novalidate><div class="co-grid"><div class="co-main">' +
      '<fieldset class="co-card"><legend>1. Contact</legend><div class="fgrid">' + field('email', 'Email', 'email', 'w2', 'Please enter a valid email address.', 'email') + field('phone', 'Phone', 'tel', 'w2', 'Please enter an Australian phone number.', 'tel') + '</div></fieldset>' +
      '<fieldset class="co-card"><legend>2. Delivery address</legend><div class="fgrid">' +
      field('first', 'First name', 'text', 'w2', 'Please enter your first name.', 'given-name') + field('last', 'Last name', 'text', 'w2', 'Please enter your last name.', 'family-name') +
      field('address', 'Street address', 'text', 'w4', 'Please enter your street address.', 'address-line1') +
      field('suburb', 'Suburb', 'text', 'w2', 'Please enter your suburb.', 'address-level2') +
      '<div class="fld w1"><label for="f_state">State</label><select id="f_state" name="state" required autocomplete="address-level1" aria-describedby="e_state"><option value="">Select</option>' + STATES.map(function (s) { return '<option value="' + s[0] + '">' + s[0] + ' - ' + s[1] + '</option>'; }).join('') + '</select><p class="ferr" id="e_state">Choose a state or territory.</p></div>' +
      field('postcode', 'Postcode', 'text', 'w1', 'Enter a 4-digit postcode.', 'postal-code', ' inputmode="numeric" maxlength="4"') +
      '<div class="fld w4"><label for="f_notes">Delivery notes or allergies (optional)</label><textarea id="f_notes" name="notes" rows="2"></textarea></div></div></fieldset>' +
      '<fieldset class="co-card"><legend>3. Postage</legend>' + (pkg ? '<p class="note">Free postage on your subscription.</p>' : '') +
      opt('ship', 'standard', 'Australia Post Standard', 'Metro 2 to 5 business days, regional 4 to 8', '<span id="pStd"></span>', true) +
      opt('ship', 'express', 'Australia Post Express', '1 to 3 business days', '<span id="pExp"></span>') + '</fieldset>' +
      '<fieldset class="co-card"><legend>4. Payment</legend><div role="radiogroup" aria-label="Payment method">' + pays.map(function (p) { return opt('pay', p[0], p[1], p[2], null, p[0] === pay); }).join('') + '</div>' +
      '<div class="pay-panel" id="panelCard"><p class="note"><b>Demo, no payment taken.</b> These fields do nothing. Please do not enter real card details.</p><div class="fgrid">' +
      '<div class="fld w4"><label for="c_num">Card number</label><input id="c_num" type="text" inputmode="numeric" autocomplete="off" placeholder="4242 4242 4242 4242" maxlength="19"></div>' +
      '<div class="fld w2"><label for="c_exp">Expiry</label><input id="c_exp" type="text" autocomplete="off" placeholder="MM / YY" maxlength="7"></div>' +
      '<div class="fld w2"><label for="c_cvc">CVC</label><input id="c_cvc" type="text" autocomplete="off" placeholder="123" maxlength="4"></div></div></div>' +
      '<div class="pay-panel" id="panelOther" hidden><p class="note" id="otherTxt"></p></div>' +
      '<div class="pay-panel" id="panelP3" hidden><b>Your Pay in 3 schedule</b><ul class="sched" id="sched"></ul><p class="note">Demo only. Nothing is scheduled.</p></div></fieldset>' +
      '<fieldset class="co-card"><legend>5. Confirm</legend>' +
      (needAge() ? '<div class="chk"><input type="checkbox" id="f_age" name="age" required aria-describedby="e_age"><label for="f_age">I am 18 or older. My order includes an 18+ item.</label><p class="ferr" id="e_age">You must be 18 or over to order this item.</p></div>' : '') +
      '<div class="chk"><input type="checkbox" id="f_terms" name="terms" required aria-describedby="e_terms"><label for="f_terms">I agree to the terms and the privacy policy.</label><p class="ferr" id="e_terms">Please accept the terms to continue.</p></div>' +
      '<button type="submit" class="btn block" id="placeBtn">Place order</button><p class="gst demo">Demo checkout. No real payment is taken.</p></fieldset>' +
      '</div><aside class="tally" aria-label="Order summary"><h2>Order summary</h2><div id="sumBody"></div><p class="back"><a href="' + P + 'cart.html">&larr; Edit cart</a></p></aside></div></form>';
    form = document.getElementById('coForm');
    if (pcSaved) form.elements.postcode.value = pcSaved;
    refresh();
    form.addEventListener('input', function (e) { if (e.target.getAttribute('aria-invalid') === 'true') validateOne(e.target); if (e.target.name === 'postcode') refresh(); });
    form.addEventListener('change', function (e) {
      if (e.target.name === 'ship') ship = e.target.value;
      if (e.target.name === 'pay') pay = e.target.value;
      if (e.target.tagName === 'SELECT' || e.target.type === 'checkbox') validateOne(e.target);
      refresh();
    });
    form.addEventListener('submit', submit);
  }
  function refresh() {
    var t = totals(), pkg = Cart.hasPackage(), pcv = form.elements.postcode.value;
    var std = S.shipping.cost(/^\d{4}$/.test(pcv) ? pcv : (pcSaved || '3000'), 'standard', pkg);
    document.getElementById('pStd').textContent = pkg ? 'Free' : formatAUD(std);
    document.getElementById('pExp').textContent = pkg ? 'Free' : formatAUD(S.shipping.rates.express);
    document.getElementById('sumBody').innerHTML = summaryHTML(Cart.get(), t);
    document.getElementById('panelCard').hidden = pay !== 'card';
    var other = { wallet: 'You would confirm with Apple Pay or Google Pay on your device.', paypal: 'You would be sent to PayPal to log in and approve.', afterpay: 'Four interest-free instalments of ' + formatAUD(t.total / 4) + '. You would be sent to Afterpay.', zip: 'You would be sent to Zip to split the payment.' };
    var po = document.getElementById('panelOther'); po.hidden = !other[pay]; document.getElementById('otherTxt').textContent = (other[pay] || '') + ' (Demo only.)';
    var p3 = document.getElementById('panelP3'); p3.hidden = pay !== 'pay3';
    if (pay === 'pay3') document.getElementById('sched').innerHTML = dates().map(function (r) { return '<li><span>' + r[0] + '</span><strong>' + formatAUD(r[1]) + '</strong></li>'; }).join('');
  }
  function check(el) {
    var v = (el.value || '').trim(), n = el.name;
    if (el.type === 'checkbox') return el.checked;
    if (n === 'email') return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
    if (n === 'phone') { var d = v.replace(/[\s()+-]/g, ''); return /^\d{8,10}$/.test(d.replace(/^61/, '')); }
    if (n === 'postcode') return /^\d{4}$/.test(v);
    return v.length > 0;
  }
  function validateOne(el) { var ok = check(el); el.setAttribute('aria-invalid', ok ? 'false' : 'true'); var f = el.closest('.fld,.chk'); if (f) f.classList.toggle('bad', !ok); return ok; }
  function submit(e) {
    e.preventDefault();
    var bad = null;
    Array.prototype.forEach.call(form.querySelectorAll('[required]'), function (el) { if (!validateOne(el) && !bad) bad = el; });
    if (bad) { bad.focus(); showToast('Please check the highlighted fields', 'error'); return; }
    var items = Cart.get().slice(), t = totals(), em = form.elements.email.value.trim();
    var no = 'CC-' + Math.floor(100000 + Math.random() * 900000);
    var addr = [form.elements.first.value + ' ' + form.elements.last.value, form.elements.address.value, form.elements.suburb.value + ' ' + form.elements.state.value + ' ' + form.elements.postcode.value].map(esc).join('<br>');
    var payLbl = { card: 'Card', wallet: 'Apple Pay / Google Pay', paypal: 'PayPal', afterpay: 'Afterpay', zip: 'Zip', pay3: 'Pay in 3' }[pay];
    var shLbl = ship === 'express' ? 'Australia Post Express' : 'Australia Post Standard';
    var sched = pay === 'pay3' ? '<li>Pay in 3: ' + dates().map(function (r) { return r[0] + ' ' + formatAUD(r[1]); }).join(', ') + '.</li>' : '';
    var today = new Date().toLocaleDateString('en-AU', { day: 'numeric', month: 'long', year: 'numeric' });
    placed = true;
    root.innerHTML = '<article class="colophon"><p class="kicker">Order placed</p><h1>Thank you</h1><p class="lead">A confirmation would go to <b>' + esc(em) + '</b>.</p>' +
      '<div class="col-page"><p class="col-h">Colophon</p><dl><dt>Order</dt><dd class="foil">' + no + '</dd><dt>Set in</dt><dd>' + today + '</dd><dt>Posted by</dt><dd>' + shLbl + '</dd><dt>Paid with</dt><dd>' + payLbl + ' (demo)</dd><dt>Total</dt><dd class="foil">' + formatAUD(t.total) + '</dd></dl></div>' +
      '<p class="demo-note" role="note">This was a demo. No payment was taken and nothing will be posted.</p>' +
      '<div class="co-grid two"><section class="tally"><h2>Your order</h2>' + summaryHTML(items, t) + '</section><div><section class="co-card"><h2>Posting to</h2><p>' + addr + '</p></section>' +
      '<section class="co-card"><h2>What happens next</h2><ul class="next"><li>An email receipt arrives in a few minutes.</li><li>We pack your order within 2 business days.</li><li>Tracking is emailed once it is posted.</li>' + sched + '</ul></section></div></div>' +
      '<p><a class="btn" href="' + P + 'index.html">Back to the shop</a></p></article>';
    Cart.clear();
    try { localStorage.removeItem('cc_promo'); } catch (x) {}
    window.scrollTo({ top: 0, behavior: 'smooth' });
    document.title = 'Order placed | Chapter & Cup';
  }
  document.addEventListener('cart:change', function () { if (!placed) build(); });
  build();
})();
