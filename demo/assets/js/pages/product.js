(function () {
  'use strict';
  var S = window.SITE || {}, esc = window.escapeHTML, root = document.getElementById('pdRoot');
  var id = new URLSearchParams(location.search).get('id');
  var P = (S.products || []).filter(function (p) { return p.id === id; })[0];

  if (!P) {
    document.title = 'Product not found | Chapter & Cup';
    root.innerHTML = '<div class="pd-nf"><span class="pd-nf-emoji" aria-hidden="true">🥺</span><h1 class="h2">We couldn\'t find that <em class="accent">product</em></h1><p>It may have sold out or moved. Have a look at everything else we have in store 💗</p><a class="btn-cc btn-cc-primary" href="shop.html">Browse the shop</a></div>';
    return;
  }

  var sets = S.optionSets || {};
  var sel = { opt: {}, extras: {}, purchase: 'one-time', qty: 1 };
  var gi = 0;
  var sub = P.subscription;
  var prepaid = (sub && sub.prepaid) || [];

  document.title = P.name.replace(/[^\x20-\x7EÀ-ɏ]/g, '').trim() + ' | Chapter & Cup';
  document.getElementById('pdCrumb').textContent = P.name;
  var coll = (S.collections || []).filter(function (c) { return c.id === P.collection; })[0];
  if (coll) { var cl = document.getElementById('pdCrumbColl'); cl.textContent = coll.name; cl.href = 'shop.html?c=' + encodeURIComponent(coll.id); }

  /* ---------- helpers ---------- */
  function r2(n) { return Math.round(n * 100) / 100; }
  function stars(r) {
    var o = '';
    for (var i = 1; i <= 5; i++) o += '<i class="fa-' + (r >= i - 0.25 ? 'solid fa-star' : (r >= i - 0.75 ? 'solid fa-star-half-stroke' : 'regular fa-star')) + '" aria-hidden="true"></i>';
    return '<span class="pd-stars" role="img" aria-label="Rated ' + r + ' out of 5">' + o + '</span>';
  }
  function setOf(key) { return sets[key]; }
  function visible(key) {
    var s = setOf(key); if (!s) return false;
    if (!s.showIf) return true;
    return Object.keys(s.showIf).every(function (k) { return s.showIf[k].indexOf(sel.opt[k]) > -1; });
  }
  function clearHidden() {
    P.options.forEach(function (k) { if (!visible(k) && sel.opt[k]) delete sel.opt[k]; });
  }
  function valueOf(key) {
    var s = setOf(key), v = sel.opt[key];
    return s && v ? s.values.filter(function (x) { return x.id === v; })[0] : null;
  }
  function basePrice() {
    var p = P.price;
    P.options.forEach(function (k) { var v = visible(k) && valueOf(k); if (v && v.price) p = v.price; });
    return p;
  }
  function extrasSum() {
    return (P.extras || []).reduce(function (n, e) { return n + (sel.extras[e.id] ? e.price : 0); }, 0);
  }
  function plan() { return prepaid.filter(function (p) { return p.id === sel.purchase; })[0]; }
  function kind() { return sel.purchase === 'one-time' ? 'one-off' : (sel.purchase === 'rolling' ? 'rolling' : 'prepaid'); }
  function rollPrice() { return r2(basePrice() * (1 - sub.rolling.discountPct / 100)) + extrasSum(); }
  function unitPrice() {
    var k = kind();
    if (k === 'rolling') return rollPrice();
    if (k === 'prepaid') { var pl = plan(); return r2(pl.price + extrasSum() * pl.months); }
    return r2(basePrice() + extrasSum());
  }
  function isAge() {
    return !!P.ageRestricted || P.options.some(function (k) { var v = visible(k) && valueOf(k); return v && v.ageRestricted; });
  }
  function hash(str) { var h = 5381; for (var i = 0; i < str.length; i++) h = ((h << 5) + h + str.charCodeAt(i)) | 0; return (h >>> 0).toString(36); }
  function purchaseLabel() {
    var k = kind();
    if (k === 'rolling') return 'Subscribe & save ' + sub.rolling.discountPct + '% (monthly)';
    if (k === 'prepaid') return 'Prepaid ' + plan().months + ' months';
    return 'One-time purchase';
  }

  /* ---------- markup ---------- */
  function galleryHTML() {
    var thumbs = P.images.map(function (src, i) {
      return '<button type="button" class="pd-thumb' + (i ? '' : ' active') + '" data-i="' + i + '" aria-label="Show image ' + (i + 1) + ' of ' + P.images.length + '" aria-current="' + (i ? 'false' : 'true') + '"><img src="' + esc(src) + '" alt="" width="80" height="80" loading="lazy"></button>';
    }).join('');
    return '<div class="pd-gallery" aria-roledescription="carousel" aria-label="Product images">' +
      '<div class="pd-stage" id="pdStage" tabindex="0" aria-label="Product image gallery. Use left and right arrow keys to change image.">' +
      (P.badge ? '<span class="pd-badge">' + esc(P.badge) + '</span>' : '') +
      '<img class="pd-main" id="pdMain" src="' + esc(P.images[0]) + '" alt="' + esc(P.name) + ' image 1" width="900" height="900">' +
      '<button type="button" class="pd-arrow prev" id="pdPrev" aria-label="Previous image"><i class="fa-solid fa-chevron-left" aria-hidden="true"></i></button>' +
      '<button type="button" class="pd-arrow next" id="pdNext" aria-label="Next image"><i class="fa-solid fa-chevron-right" aria-hidden="true"></i></button></div>' +
      '<div class="pd-thumbs">' + thumbs + '</div></div>';
  }
  function groupHTML(key) {
    var s = setOf(key); if (!s) return '';
    var gid = 'g_' + key, pills = s.values.map(function (v) {
      var rid = 'o_' + key + '_' + v.id;
      return '<span class="pd-pill"><input type="radio" id="' + rid + '" name="opt_' + key + '" value="' + esc(v.id) + '" data-key="' + key + '"><label for="' + rid + '">' + (v.emoji ? '<span class="e" aria-hidden="true">' + v.emoji + '</span>' : '') + esc(v.label) + '</label></span>';
    }).join('');
    return '<fieldset class="pd-group" id="' + gid + '" data-key="' + key + '" aria-describedby="err_' + key + '"><legend>' + esc(s.label) + (s.note ? ' <small>' + esc(s.note) + '</small>' : '') + '<span class="req" aria-hidden="true"> *</span></legend><div class="pd-pills">' + pills + '</div>' +
      '<div class="pd-err" id="err_' + key + '" role="alert"></div><div class="pd-age" id="age_' + key + '" hidden></div></fieldset>';
  }
  function extrasHTML() {
    if (!(P.extras || []).length) return '';
    return '<fieldset class="pd-group"><legend>Add a little extra 🎁 <small>optional</small></legend><div class="pd-pills">' + P.extras.map(function (e) {
      return '<span class="pd-pill"><input type="checkbox" id="x_' + e.id + '" value="' + esc(e.id) + '" data-extra="' + esc(e.id) + '"><label for="x_' + e.id + '">' + esc(e.label) + ' <span class="plus">+' + formatAUD(e.price) + '</span></label></span>';
    }).join('') + '</div></fieldset>';
  }
  function purchaseHTML() {
    if (!sub) return '';
    var cards = '<label class="pd-card"><input type="radio" name="purchase" value="one-time" checked><span class="t">One-time purchase</span><span class="p" data-pp="one-time"></span></label>';
    if (sub.rolling) cards += '<label class="pd-card"><input type="radio" name="purchase" value="rolling"><span class="t">Subscribe &amp; save ' + sub.rolling.discountPct + '%<small>Monthly, cancel anytime. Free shipping 🚚</small></span><span class="p" data-pp="rolling"></span></label>';
    prepaid.forEach(function (pl) {
      cards += '<label class="pd-card"><input type="radio" name="purchase" value="' + pl.id + '"><span class="t">Prepaid ' + pl.months + ' months' + (P.payInThree ? ' <span class="pd-chip">Pay in 3 instalments available</span>' : '') + '<small>Free shipping · save vs. one-time</small></span><span class="p" data-pp="' + pl.id + '"></span></label>';
    });
    return '<fieldset class="pd-group pd-purchase"><legend>Purchase options 💗</legend><div class="pd-cards">' + cards + '</div></fieldset>';
  }
  function reviewsHTML() {
    var all = S.reviews || [], rs = all.filter(function (r) { return r.productId === P.id; });
    if (!rs.length) rs = all;
    return '<section class="pd-reviews" id="pdReviews" aria-labelledby="pdRevH"><div class="pd-rev-head"><h2 id="pdRevH">Customer <em class="accent">reviews</em> 💬</h2><div class="pd-rev-sum"><strong>' + P.rating.toFixed(1) + '</strong>' + stars(P.rating) + '<span>Based on ' + P.reviews + ' reviews</span></div></div><div class="row g-3">' +
      rs.map(function (r) {
        var d = new Date(r.date); var ds = isNaN(d) ? '' : d.toLocaleDateString('en-AU', { day: 'numeric', month: 'short', year: 'numeric' });
        return '<div class="col-md-6"><article class="pd-rev">' + stars(r.rating) + '<p>' + esc(r.text) + '</p><footer><strong>' + esc(r.name) + '</strong> · ' + esc(r.place) + (ds ? ' · <time datetime="' + esc(r.date) + '">' + ds + '</time>' : '') + '</footer></article></div>';
      }).join('') + '</div></section>';
  }
  function accordionHTML() {
    var items = [
      ['Shipping in Australia 🚚', '<p>Subscription and prepaid boxes ship <strong>free</strong> Australia-wide. One-time orders are A$9.95 metro or A$12.95 regional (Australia Post Standard), or A$16.95 Express. Metro usually 2 to 5 business days, regional 4 to 8.</p>'],
      ['Subscription, pause & cancel 🔁', '<p>Rolling subscriptions renew monthly at the subscriber price. Skip, pause or cancel anytime from your account up to 5 days before packing. Prepaid plans are paid up front and run for their term.</p>'],
      ['Pay in 3 &amp; Afterpay 💳', '<p>Pay in 4 interest-free instalments with Afterpay or Zip on one-time and prepaid purchases. Prepaid plans can also be split with <strong>Pay in 3</strong> monthly instalments. Not available on rolling subscriptions.</p>']
    ];
    return '<div class="accordion pd-acc" id="pdAcc">' + items.map(function (it, i) {
      return '<div class="accordion-item"><h3 class="accordion-header"><button class="accordion-button collapsed" type="button" data-bs-toggle="collapse" data-bs-target="#acc' + i + '" aria-expanded="false" aria-controls="acc' + i + '">' + it[0] + '</button></h3><div id="acc' + i + '" class="accordion-collapse collapse" data-bs-parent="#pdAcc"><div class="accordion-body">' + it[1] + '</div></div></div>';
    }).join('') + '</div>';
  }

  root.innerHTML = '<div class="row g-4 g-xl-5"><div class="col-lg-6">' + galleryHTML() + '</div><div class="col-lg-6"><div class="pd-info">' +
    '<h1 class="pd-title">' + esc(P.name) + '</h1>' +
    '<div class="pd-rate"><a href="#pdReviews">' + stars(P.rating) + ' <span>' + P.rating.toFixed(1) + ' (' + P.reviews + ' reviews)</span></a></div>' +
    '<div class="pd-price"><span id="pdPrice"></span>' + (P.compareAt ? '<s class="pd-was" aria-label="Was ' + formatAUD(P.compareAt) + '">' + formatAUD(P.compareAt) + '</s>' : '') + '<small id="pdPriceNote"> incl. GST</small></div>' +
    '<p class="pd-ship">Shipping calculated at checkout. Free on subscriptions 🚚</p>' +
    '<p class="pd-ap" id="pdAp"></p>' +
    '<p class="pd-short">' + esc(P.short) + '</p>' +
    '<form id="pdForm" novalidate>' + P.options.map(groupHTML).join('') + extrasHTML() + purchaseHTML() +
    '<div class="pd-buy"><div class="pd-qty" role="group" aria-label="Quantity"><button type="button" id="qMinus" aria-label="Decrease quantity"><i class="fa-solid fa-minus" aria-hidden="true"></i></button><output id="qVal" aria-live="polite">1</output><button type="button" id="qPlus" aria-label="Increase quantity"><i class="fa-solid fa-plus" aria-hidden="true"></i></button></div>' +
    '<button type="submit" class="btn-cc btn-cc-primary btn-cc-lg pd-add" id="pdAdd"><i class="fa-solid fa-bag-shopping" aria-hidden="true"></i> Add to cart</button></div>' +
    '<button type="button" class="btn-cc btn-cc-outline btn-cc-lg btn-cc-block mt-2" id="pdNow">Buy it now</button>' +
    '<p class="pd-consent" id="pdConsent" hidden></p></form>' +
    '<p class="pd-trust"><span>🔒 Secure demo checkout</span><span>🎀 Gift wrap available</span><span>🇦🇺 Packed in Australia</span></p>' +
    '</div></div></div>' +
    '<div class="row g-4 mt-4"><div class="col-lg-7"><section class="pd-desc" aria-labelledby="pdDescH"><h2 id="pdDescH">About this <em class="accent">product</em> ✨</h2>' + P.description + '</section>' + accordionHTML() + '</div>' +
    '<div class="col-lg-5"><section class="pd-inside" aria-labelledby="pdInH"><h2 id="pdInH">What\'s inside? 🎁</h2><ul>' + P.inside.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></section></div></div>' +
    reviewsHTML();

  var form = document.getElementById('pdForm');
  var priceEl = document.getElementById('pdPrice');

  /* ---------- gallery ---------- */
  function show(i) {
    gi = (i + P.images.length) % P.images.length;
    var m = document.getElementById('pdMain'); m.src = P.images[gi]; m.alt = P.name + ' image ' + (gi + 1);
    Array.prototype.forEach.call(document.querySelectorAll('.pd-thumb'), function (t, n) { t.classList.toggle('active', n === gi); t.setAttribute('aria-current', n === gi ? 'true' : 'false'); });
  }
  document.getElementById('pdPrev').addEventListener('click', function () { show(gi - 1); });
  document.getElementById('pdNext').addEventListener('click', function () { show(gi + 1); });
  document.querySelector('.pd-thumbs').addEventListener('click', function (e) { var b = e.target.closest('.pd-thumb'); if (b) show(+b.getAttribute('data-i')); });
  document.getElementById('pdStage').addEventListener('keydown', function (e) {
    if (e.key === 'ArrowLeft') { e.preventDefault(); show(gi - 1); } else if (e.key === 'ArrowRight') { e.preventDefault(); show(gi + 1); }
  });

  /* ---------- live UI ---------- */
  function update() {
    clearHidden();
    P.options.forEach(function (k) {
      var g = document.getElementById('g_' + k); if (!g) return;
      var vis = visible(k); g.hidden = !vis;
      if (!vis) { Array.prototype.forEach.call(g.querySelectorAll('input'), function (i) { i.checked = false; }); }
      var v = valueOf(k), ag = document.getElementById('age_' + k);
      if (vis && v && v.ageRestricted) { ag.hidden = false; ag.innerHTML = '🔞 18+ — you\'ll confirm your age at checkout.'; } else { ag.hidden = true; }
    });
    var k = kind(), u = unitPrice();
    priceEl.textContent = formatAUD(u);
    document.getElementById('pdPriceNote').textContent = k === 'rolling' ? ' per month, incl. GST' : (k === 'prepaid' ? ' for ' + plan().months + ' months, incl. GST' : ' incl. GST');
    var ap = document.getElementById('pdAp');
    ap.hidden = k === 'rolling';
    ap.innerHTML = 'or 4 interest-free payments of <strong>' + formatAUD(u / 4) + '</strong> with <b>Afterpay</b> or <b>zip</b> <a href="#pdAcc" class="pd-info-link">Learn more</a>';
    if (sub) {
      var map = { 'one-time': r2(basePrice() + extrasSum()), rolling: sub.rolling ? rollPrice() : 0 };
      prepaid.forEach(function (pl) { map[pl.id] = r2(pl.price + extrasSum() * pl.months); });
      Array.prototype.forEach.call(form.querySelectorAll('[data-pp]'), function (el) {
        var key = el.getAttribute('data-pp'), pl = prepaid.filter(function (x) { return x.id === key; })[0];
        el.innerHTML = '<strong>' + formatAUD(map[key]) + '</strong>' + (key === 'rolling' ? '<small>every month</small>' : (pl ? '<small>' + formatAUD(map[key] / pl.months) + '/box</small>' : ''));
      });
      Array.prototype.forEach.call(form.querySelectorAll('.pd-card'), function (c) { c.classList.toggle('on', c.querySelector('input').checked); });
    }
    var q = document.getElementById('qVal'), lock = k !== 'one-off';
    if (lock) sel.qty = 1;
    q.textContent = sel.qty;
    document.getElementById('qMinus').disabled = lock || sel.qty <= 1;
    document.getElementById('qPlus').disabled = lock || sel.qty >= 99;
    var cons = document.getElementById('pdConsent');
    if (k === 'rolling') { cons.hidden = false; cons.textContent = 'By subscribing you authorise recurring monthly payments of ' + formatAUD(u) + ' (incl. GST) until you cancel. Skip, pause or cancel anytime from your account.'; }
    else if (k === 'prepaid') { cons.hidden = false; cons.textContent = 'Prepaid plan: one payment of ' + formatAUD(u) + ' today covers ' + plan().months + ' monthly boxes with free shipping. It does not auto-renew.'; }
    else cons.hidden = true;
    var sb = document.getElementById('pdStickyBar');
    if (sb) sb.querySelector('.sb-price').textContent = formatAUD(u);
  }

  form.addEventListener('change', function (e) {
    var t = e.target;
    if (t.name && t.name.indexOf('opt_') === 0) { sel.opt[t.getAttribute('data-key')] = t.value; var er = document.getElementById('err_' + t.getAttribute('data-key')); er.textContent = ''; document.getElementById('g_' + t.getAttribute('data-key')).classList.remove('bad'); }
    else if (t.hasAttribute('data-extra')) { sel.extras[t.getAttribute('data-extra')] = t.checked; }
    else if (t.name === 'purchase') { sel.purchase = t.value; }
    update();
  });
  document.getElementById('qMinus').addEventListener('click', function () { sel.qty = Math.max(1, sel.qty - 1); update(); });
  document.getElementById('qPlus').addEventListener('click', function () { sel.qty = Math.min(99, sel.qty + 1); update(); });

  /* ---------- add to cart ---------- */
  function validate() {
    var first = null;
    P.options.forEach(function (k) {
      var g = document.getElementById('g_' + k), er = document.getElementById('err_' + k);
      if (visible(k) && !sel.opt[k]) {
        er.textContent = 'Please choose an option for "' + setOf(k).label.replace(/ 🌶️/, '') + '".'; g.classList.add('bad');
        if (!first) first = g;
      } else { er.textContent = ''; g.classList.remove('bad'); }
    });
    if (first) {
      first.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'center' });
      var inp = first.querySelector('input'); if (inp) inp.focus({ preventScroll: true });
      showToast('Please choose all your options first 💗', 'error');
      return false;
    }
    return true;
  }
  function buildItem() {
    var labels = {}, ids = {};
    P.options.forEach(function (k) {
      var v = visible(k) && valueOf(k); if (!v) return;
      ids[k] = v.id; labels[setOf(k).short || setOf(k).label] = (v.emoji ? v.emoji + ' ' : '') + v.label;
    });
    var ex = (P.extras || []).filter(function (e) { return sel.extras[e.id]; });
    var k = kind();
    var meta = { options: ids, optionLabels: labels, extras: ex.map(function (e) { return e.id; }), extraLabels: ex.map(function (e) { return e.label; }),
      purchase: sel.purchase, purchaseLabel: purchaseLabel(), planType: k, payInThree: !!(P.payInThree && k === 'prepaid'), ageRestricted: isAge() };
    if (k === 'prepaid') meta.months = plan().months;
    return { id: P.id + '|' + hash(JSON.stringify([ids, meta.extras, sel.purchase])), kind: 'product', productId: P.id, name: P.name, price: unitPrice(), qty: sel.qty, image: P.images[0], meta: meta };
  }
  function add() {
    if (P.soldOut) { showToast('Sorry, this is sold out', 'error'); return null; }
    if (!validate()) return null;
    var item = buildItem(); Cart.add(item); return item;
  }
  function miniCart(item) {
    var m = document.getElementById('pdMini');
    var opts = Object.keys(item.meta.optionLabels).map(function (k) { return esc(item.meta.optionLabels[k]); }).join(' · ');
    m.hidden = false;
    m.innerHTML = '<div class="pd-mini-back" data-close></div><aside class="pd-mini-panel" role="dialog" aria-modal="true" aria-labelledby="pdMiniH"><button type="button" class="pd-mini-x" data-close aria-label="Close"><i class="fa-solid fa-xmark" aria-hidden="true"></i></button>' +
      '<h2 id="pdMiniH"><i class="fa-solid fa-circle-check" aria-hidden="true"></i> Added to your cart 💗</h2>' +
      '<div class="pd-mini-item"><img src="' + esc(item.image) + '" alt="" width="72" height="72"><div><strong>' + esc(item.name) + '</strong><small>' + esc(item.meta.purchaseLabel) + ' · Qty ' + item.qty + '</small>' + (opts ? '<small>' + opts + '</small>' : '') + '<b>' + formatAUD(item.price * item.qty) + '</b></div></div>' +
      '<p class="pd-mini-sub">Cart subtotal <strong>' + formatAUD(Cart.subtotal()) + '</strong> (' + Cart.count() + ' item' + (Cart.count() === 1 ? '' : 's') + ')</p>' +
      '<a class="btn-cc btn-cc-primary btn-cc-block" href="checkout.html">Checkout</a><a class="btn-cc btn-cc-outline btn-cc-block mt-2" href="cart.html">View cart</a><button type="button" class="btn-cc btn-cc-ghost btn-cc-block mt-1" data-close>Continue shopping</button></aside>';
    requestAnimationFrame(function () { m.classList.add('open'); });
    var back = document.activeElement; var panel = m.querySelector('.pd-mini-panel');
    var close = function () { m.classList.remove('open'); setTimeout(function () { m.hidden = true; }, 250); document.removeEventListener('keydown', esc2); if (back && back.focus) back.focus(); };
    function esc2(e) { if (e.key === 'Escape') close(); }
    m.addEventListener('click', function (e) { if (e.target.closest('[data-close]')) close(); });
    document.addEventListener('keydown', esc2);
    panel.querySelector('.pd-mini-x').focus();
  }
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var it = add(); if (!it) return;
    showToast('Added to cart 💗'); miniCart(it);
  });
  document.getElementById('pdNow').addEventListener('click', function () {
    var it = add(); if (it) location.href = 'checkout.html';
  });

  /* ---------- sticky mobile bar ---------- */
  var sb = document.getElementById('pdStickyBar');
  sb.innerHTML = '<div class="sb-in"><div><span class="sb-name">' + esc(P.name) + '</span><strong class="sb-price"></strong></div><button type="button" class="btn-cc btn-cc-primary btn-cc-sm" id="pdSbAdd">Add to cart</button></div>';
  document.getElementById('pdSbAdd').addEventListener('click', function () { form.requestSubmit ? form.requestSubmit() : document.getElementById('pdAdd').click(); });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (en) {
      var gone = !en[0].isIntersecting && en[0].boundingClientRect.top < 0;
      sb.hidden = !gone; document.body.classList.toggle('pd-has-sticky', gone);
    }).observe(document.getElementById('pdAdd'));
  }

  /* ---------- related ---------- */
  var rel = (P.related || []).map(function (rid) { return (S.products || []).filter(function (x) { return x.id === rid; })[0]; }).filter(Boolean);
  (S.products || []).forEach(function (x) { if (rel.length < 4 && x.id !== P.id && rel.indexOf(x) < 0) rel.push(x); });
  rel = rel.slice(0, 4);
  document.getElementById('pdRelated').innerHTML = rel.map(function (x) {
    return '<div class="col-6 col-lg-3"><a class="pd-rel" href="product.html?id=' + encodeURIComponent(x.id) + '"><span class="pd-rel-img"><img src="' + esc(x.images[0]) + '" alt="" width="400" height="400" loading="lazy"></span><span class="pd-rel-n">' + esc(x.name) + '</span><span class="pd-rel-s">' + stars(x.rating) + ' <small>(' + x.reviews + ')</small></span><span class="pd-rel-p">From ' + formatAUD(x.price) + '</span></a></div>';
  }).join('');
  document.getElementById('pdRelatedSec').hidden = !rel.length;

  update();
})();
