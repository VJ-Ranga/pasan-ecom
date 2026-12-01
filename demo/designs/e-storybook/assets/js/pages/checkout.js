(function () {
  'use strict';
  var S = window.SITE || {}, esc = window.escapeHTML, root = document.getElementById('coRoot');
  var placed = false;
  function load(k) { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } }
  var promo = load('cc_promo'), pcSaved = load('cc_postcode');
  var STATES = [['ACT', 'Australian Capital Territory'], ['NSW', 'New South Wales'], ['NT', 'Northern Territory'], ['QLD', 'Queensland'], ['SA', 'South Australia'], ['TAS', 'Tasmania'], ['VIC', 'Victoria'], ['WA', 'Western Australia']];
  var form, ship = 'standard', pay = 'card';

  function pkg() { return Cart.get().some(function (i) { return i.meta && i.meta.planType && i.meta.planType !== 'one-off'; }); }
  function hasRolling() { return Cart.get().some(function (i) { return i.meta && (i.meta.purchase === 'rolling' || i.meta.planType === 'rolling'); }); }
  function canP3() { return Cart.get().some(function (i) { return i.meta && i.meta.payInThree; }); }
  function isSpicy() { return Cart.get().some(function (i) { return i.meta && i.meta.ageRestricted; }); }
  function metaTxt(m) {
    m = m || {}; var o = m.optionLabels ? Object.keys(m.optionLabels).map(function (k) { return m.optionLabels[k]; }) : [];
    if (m.extraLabels && m.extraLabels.length) o.push('+ ' + m.extraLabels.join(', '));
    if (m.purchaseLabel) o.push(m.purchaseLabel);
    return o.join(' · ');
  }
  function totals() {
    var sub = Cart.subtotal(), pr = (S.promos || []).filter(function (p) { return p.code === promo; })[0];
    var d = pr ? Math.min(sub, pr.type === 'percent' ? Math.round(sub * pr.value) / 100 : pr.value) : 0;
    var pcEl = form && form.elements.postcode, pc = pcEl && /^\d{4}$/.test(pcEl.value) ? pcEl.value : (pcSaved || '3000');
    var sh = S.shipping.cost(pc, ship, Cart.hasPackage());
    return { sub: sub, d: d, sh: sh, total: sub - d + sh };
  }
  function summaryHTML(items, t, dateNote) {
    return items.map(function (i) {
      return '<div class="co-line"><img src="' + esc(i.image) + '" alt="" width="56" height="56"><div>' + esc(i.name) + '<small>Qty ' + i.qty + '</small>' + (metaTxt(i.meta) ? '<small>' + esc(metaTxt(i.meta)) + '</small>' : '') + '</div><strong>' + formatAUD(i.price * i.qty) + '</strong></div>';
    }).join('') + '<div class="sum-row"><span>Subtotal</span><span>' + formatAUD(t.sub) + '</span></div>' +
      (t.d ? '<div class="sum-row text-success"><span>Promo ' + esc(promo) + '</span><span>-' + formatAUD(t.d) + '</span></div>' : '') +
      '<div class="sum-row"><span>Shipping</span><span>' + (t.sh ? formatAUD(t.sh) : 'Free') + '</span></div>' +
      '<div class="sum-row sum-total"><span>Total</span><span>' + formatAUD(t.total) + '</span></div><div class="sum-gst">Includes GST of ' + formatAUD(t.total / 11) + '</div>';
  }
  function field(id, label, type, extra, err, ac) {
    return '<div class="col-12 ' + (extra || '') + '"><label class="form-label" for="f_' + id + '">' + label + '</label><input class="form-control" id="f_' + id + '" name="' + id + '" type="' + (type || 'text') + '" autocomplete="' + (ac || 'on') + '" required aria-describedby="e_' + id + '"><div class="invalid-feedback" id="e_' + id + '">' + err + '</div></div>';
  }
  function opt(name, val, ic, title, sub, price, checked) {
    return '<label class="opt-card"><input type="radio" name="' + name + '" value="' + val + '"' + (checked ? ' checked' : '') + '><i class="' + ic + ' ic" aria-hidden="true"></i><span><span class="t">' + title + '</span><span class="s">' + sub + '</span></span>' + (price ? '<span class="pr">' + price + '</span>' : '') + '</label>';
  }
  function dates() {
    var t = totals(), a = Math.round(t.total / 3 * 100) / 100, out = [];
    for (var i = 0; i < 3; i++) { var d = new Date(); d.setDate(d.getDate() + i * 30); out.push([i ? d.toLocaleDateString('en-AU', { day: 'numeric', month: 'short', year: 'numeric' }) : 'Today', i === 2 ? Math.round((t.total - a * 2) * 100) / 100 : a]); }
    return out;
  }

  function build() {
    var items = Cart.get();
    if (!items.length) {
      root.innerHTML = '<div class="co-empty"><h1>Nothing to <em class="accent">check out</em></h1><p>Your cart is empty. Add a box or a bundle first.</p><a class="btn-cc btn-cc-primary" href="product.html?id=book-brew-box">Shop the Book &amp; Brew Box</a> <a class="btn-cc btn-cc-outline" href="shop.html">Browse the shop</a></div>';
      return;
    }
    var roll = hasRolling(), p3 = canP3(), t0 = totals(), pkg = Cart.hasPackage();
    if (roll && (pay === 'afterpay' || pay === 'zip')) pay = 'card';
    if (!p3 && pay === 'pay3') pay = 'card';
    var pays = [
      ['card', 'fa-regular fa-credit-card', 'Credit or debit card', 'Visa, Mastercard, Amex'],
      ['wallet', 'fa-brands fa-apple-pay', 'Apple Pay / Google Pay', 'Fast checkout with your device wallet'],
      ['paypal', 'fa-brands fa-paypal', 'PayPal', 'Pay with your PayPal account']
    ];
    if (!roll) { pays.push(['afterpay', 'fa-solid fa-arrows-rotate', 'Afterpay', 'Pay in 4 interest-free instalments']); pays.push(['zip', 'fa-solid fa-bolt', 'Zip', 'Buy now, pay later with Zip']); }
    if (p3) pays.push(['pay3', 'fa-solid fa-calendar-check', 'Pay in 3', 'Split your package into 3 monthly payments']);
    root.innerHTML = '<h1 class="h2 mb-3">Checkout</h1><div class="co-demo" role="note"><i class="fa-solid fa-flask" aria-hidden="true"></i> <strong>Demo checkout.</strong> No payment is taken and no real card details should be entered.</div>' +
      '<form id="coForm" novalidate><div class="row g-4"><div class="col-lg-7">' +
      '<section class="co-card" aria-labelledby="h1c"><h2 id="h1c"><span class="n">1</span>Contact</h2><div class="row g-3">' +
      field('email', 'Email', 'email', '', 'Please enter a valid email address.', 'email') + field('phone', 'Phone', 'tel', '', 'Please enter an Australian phone number (8 to 10 digits).', 'tel') + '</div></section>' +
      '<section class="co-card" aria-labelledby="h2c"><h2 id="h2c"><span class="n">2</span>Delivery address (Australia)</h2><div class="row g-3">' +
      field('first', 'First name', 'text', 'col-sm-6', 'Please enter your first name.', 'given-name') + field('last', 'Last name', 'text', 'col-sm-6', 'Please enter your last name.', 'family-name') +
      field('address', 'Street address', 'text', '', 'Please enter your street address.', 'address-line1') +
      field('suburb', 'Suburb', 'text', 'col-sm-6', 'Please enter your suburb.', 'address-level2') +
      '<div class="col-6 col-sm-3"><label class="form-label" for="f_state">State</label><select class="form-select" id="f_state" name="state" required autocomplete="address-level1" aria-describedby="e_state"><option value="">Select</option>' + STATES.map(function (s) { return '<option value="' + s[0] + '">' + s[0] + ' - ' + s[1] + '</option>'; }).join('') + '</select><div class="invalid-feedback" id="e_state">Please choose a state or territory.</div></div>' +
      '<div class="col-6 col-sm-3"><label class="form-label" for="f_postcode">Postcode</label><input class="form-control" id="f_postcode" name="postcode" inputmode="numeric" maxlength="4" autocomplete="postal-code" required aria-describedby="e_postcode"><div class="invalid-feedback" id="e_postcode">Enter a 4-digit postcode.</div></div>' +
      '<div class="col-12"><label class="form-label" for="f_notes">Delivery notes or allergies (optional)</label><textarea class="form-control" id="f_notes" name="notes" rows="2"></textarea></div></div></section>' +
      '<section class="co-card" aria-labelledby="h3c"><h2 id="h3c"><span class="n">3</span>Shipping method</h2>' +
      (pkg ? '<p class="small text-success"><i class="fa-solid fa-truck-fast" aria-hidden="true"></i> Free shipping on your subscription package.</p>' : '') +
      opt('ship', 'standard', 'fa-solid fa-truck', 'Australia Post Standard', 'Metro 2 to 5 business days, regional 4 to 8', '<span id="pStd"></span>', true) +
      opt('ship', 'express', 'fa-solid fa-truck-fast', 'Australia Post Express', '1 to 3 business days', '<span id="pExp"></span>') + '</section>' +
      '<section class="co-card" aria-labelledby="h4c"><h2 id="h4c"><span class="n">4</span>Payment</h2><div role="radiogroup" aria-label="Payment method">' +
      pays.map(function (p) { return opt('pay', p[0], p[1], p[2], p[3], '', p[0] === pay); }).join('') + '</div>' +
      '<div class="pay-panel" id="panelCard"><p class="small mb-2"><strong>Demo, no payment taken.</strong> These fields are visual only. Please do not enter real card details.</p><div class="row g-3">' +
      '<div class="col-12"><label class="form-label" for="c_num">Card number (demo)</label><input class="form-control" id="c_num" type="text" inputmode="numeric" autocomplete="off" placeholder="4242 4242 4242 4242" maxlength="19"></div>' +
      '<div class="col-6"><label class="form-label" for="c_exp">Expiry (demo)</label><input class="form-control" id="c_exp" type="text" autocomplete="off" placeholder="MM / YY" maxlength="7"></div>' +
      '<div class="col-6"><label class="form-label" for="c_cvc">CVC (demo)</label><input class="form-control" id="c_cvc" type="text" autocomplete="off" placeholder="123" maxlength="4"></div></div></div>' +
      '<div class="pay-panel" id="panelOther" hidden><p class="small mb-0" id="otherTxt"></p></div>' +
      '<div class="pay-panel" id="panelP3" hidden><strong>Your Pay in 3 schedule</strong><ul class="sched" id="sched"></ul><p class="small text-muted mt-2 mb-0">Demo only. No payments are scheduled.</p></div></section>' +
      '<section class="co-card" aria-labelledby="h5c"><h2 id="h5c"><span class="n">5</span>Confirm</h2>' +
      (isSpicy() ? '<div class="form-check mb-3"><input class="form-check-input" type="checkbox" id="f_age" name="age" required aria-describedby="e_age"><label class="form-check-label" for="f_age">I confirm I am 18 years or older. My order contains an 18+ item (adult content).</label><div class="invalid-feedback" id="e_age">You must be 18 or over to order this item.</div></div>' : '') +
      '<div class="form-check mb-3"><input class="form-check-input" type="checkbox" id="f_terms" name="terms" required aria-describedby="e_terms"><label class="form-check-label" for="f_terms">I agree to the terms and conditions and privacy policy.</label><div class="invalid-feedback" id="e_terms">Please accept the terms to continue.</div></div>' +
      '<button type="submit" class="btn-cc btn-cc-primary btn-cc-lg btn-cc-block" id="placeBtn">Place order (demo)</button><p class="small text-muted text-center mt-3 mb-0">Demo checkout: no real payment is taken.</p></section>' +
      '</div><div class="col-lg-5"><aside class="co-sum" aria-label="Order summary"><h2>Order summary</h2><div id="sumBody"></div><a class="btn-cc btn-cc-ghost btn-cc-sm mt-2" href="cart.html">Edit cart</a></aside></div></div></form>';
    form = document.getElementById('coForm');
    var pc = form.elements.postcode; if (pcSaved) pc.value = pcSaved;
    Array.prototype.forEach.call(form.elements.ship, function (r) { r.checked = r.value === ship; });
    refresh();
    form.addEventListener('input', function (e) { if (e.target.classList.contains('is-invalid')) validateOne(e.target); if (e.target.name === 'postcode') refresh(); });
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
    var other = { wallet: 'You will confirm with Apple Pay or Google Pay on your device.', paypal: 'You will be redirected to PayPal to log in and approve.', afterpay: 'Pay in 4 interest-free instalments of ' + formatAUD(t.total / 4) + '. You will be redirected to Afterpay.', zip: 'Use Zip to split your purchase. You will be redirected to Zip.' };
    var po = document.getElementById('panelOther'); po.hidden = !other[pay]; document.getElementById('otherTxt').textContent = (other[pay] || '') + ' (Demo only.)';
    var p3 = document.getElementById('panelP3'); p3.hidden = pay !== 'pay3';
    if (pay === 'pay3') document.getElementById('sched').innerHTML = dates().map(function (r) { return '<li><span>' + r[0] + '</span><strong>' + formatAUD(r[1]) + '</strong></li>'; }).join('');
  }
  function check(el) {
    var v = (el.value || '').trim(), n = el.name;
    if (el.type === 'checkbox') return el.checked;
    if (n === 'email') return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
    if (n === 'phone') { var d = v.replace(/[\s()+-]/g, ''); return /^\d{8,10}$/.test(d.replace(/^61/, '')) ; }
    if (n === 'postcode') return /^\d{4}$/.test(v);
    return v.length > 0;
  }
  function validateOne(el) { var ok = check(el); el.classList.toggle('is-invalid', !ok); el.setAttribute('aria-invalid', !ok); return ok; }
  function submit(e) {
    e.preventDefault();
    var bad = null;
    Array.prototype.forEach.call(form.querySelectorAll('[required]'), function (el) { if (!validateOne(el) && !bad) bad = el; });
    if (bad) { bad.focus(); showToast('Please check the highlighted fields', 'error'); return; }
    var items = Cart.get().slice(), t = totals(), em = form.elements.email.value.trim();
    var no = 'CC-' + Math.floor(100000 + Math.random() * 900000);
    var addr = [form.elements.first.value + ' ' + form.elements.last.value, form.elements.address.value, form.elements.suburb.value + ' ' + form.elements.state.value + ' ' + form.elements.postcode.value].map(esc).join('<br>');
    var payLbl = { card: 'Card (demo)', wallet: 'Apple Pay / Google Pay (demo)', paypal: 'PayPal (demo)', afterpay: 'Afterpay (demo)', zip: 'Zip (demo)', pay3: 'Pay in 3 (demo)' }[pay];
    placed = true;
    var shLbl = ship === 'express' ? 'Australia Post Express' : 'Australia Post Standard';
    var sched = pay === 'pay3' ? '<li><i class="fa-solid fa-calendar-check" aria-hidden="true"></i><span>Pay in 3: ' + dates().map(function (r) { return r[0] + ' ' + formatAUD(r[1]); }).join(', ') + '.</span></li>' : '';
    root.innerHTML = '<div class="co-done"><span class="tick"><i class="fa-solid fa-check" aria-hidden="true"></i></span><h1>Thank you, your order is <em class="accent">placed</em></h1>' +
      '<p>A confirmation would be sent to <strong>' + esc(em) + '</strong>.</p><div class="ordno">Order ' + no + '</div>' +
      '<div class="co-demo" role="note">This was a demo checkout. No payment was taken and nothing will be shipped.</div>' +
      '<div class="row g-4"><div class="col-md-6"><div class="co-sum"><h2>Order summary</h2>' + summaryHTML(items, t) + '</div></div><div class="col-md-6">' +
      '<div class="co-card"><h2>Delivering to</h2><p class="mb-2">' + addr + '</p><p class="small text-muted mb-0">' + shLbl + ' &middot; ' + payLbl + '</p></div>' +
      '<div class="co-card"><h2>What happens next</h2><ul class="next-steps"><li><i class="fa-solid fa-envelope" aria-hidden="true"></i><span>You get an email receipt in a few minutes.</span></li><li><i class="fa-solid fa-box-open" aria-hidden="true"></i><span>We hand-pack your order with love within 2 business days.</span></li><li><i class="fa-solid fa-truck-fast" aria-hidden="true"></i><span>Tracking arrives by email once it is on its way.</span></li>' + sched + '</ul></div></div></div>' +
      '<a class="btn-cc btn-cc-primary mt-4" href="index.html">Back to home</a></div>';
    Cart.clear();
    try { localStorage.removeItem('cc_promo'); } catch (x) {}
    window.scrollTo({ top: 0, behavior: 'smooth' });
    document.title = 'Order placed | Chapter & Cup';
  }
  document.addEventListener('cart:change', function () { if (!placed) build(); });
  build();
})();
