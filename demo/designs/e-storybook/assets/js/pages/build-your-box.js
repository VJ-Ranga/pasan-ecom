(function () {
  'use strict';
  var S = window.SITE, esc = window.escapeHTML, fmt = window.formatAUD;
  var DRAFT = 'cc_builder_v1';
  var WRAP = 5; // gift wrap A$5 (also in SITE.extras 'gift-wrap'); read from data if present
  S.extras.forEach(function (e) { if (e.id === 'gift-wrap') WRAP = e.price; });
  var extrasList = S.extras.filter(function (e) { return e.id !== 'gift-wrap'; });
  var wrapExtra = S.extras.filter(function (e) { return e.id === 'gift-wrap'; })[0];

  var STEPS = [
    { id: 'plan', label: 'Plan' }, { id: 'genre', label: 'Genre' }, { id: 'drink', label: 'Drink' },
    { id: 'format', label: 'Coffee format' }, { id: 'extras', label: 'Extras' }, { id: 'review', label: 'Review' }
  ];
  var st = { planId: '', genreId: '', drinkId: '', coffeeFormat: '', extras: [], gift: false, giftName: '', giftMsg: '', giftWrap: false, payInThree: false, age18: false, step: 'plan' };

  function find(list, id) { return list.filter(function (x) { return x.id === id; })[0] || null; }
  function plan() { return find(S.plans, st.planId); }
  function genre() { return find(S.genres, st.genreId); }
  function drink() { return find(S.drinks, st.drinkId); }
  function isCoffee() { var d = drink(); return !!d && d.type === 'coffee'; }
  function activeSteps() { return STEPS.filter(function (s) { return s.id !== 'format' || isCoffee(); }); }

  /* draft */
  function save() { try { localStorage.setItem(DRAFT, JSON.stringify(st)); } catch (e) {} }
  function load() {
    try { var d = JSON.parse(localStorage.getItem(DRAFT)); if (d && typeof d === 'object') Object.keys(st).forEach(function (k) { if (k in d) st[k] = d[k]; }); } catch (e) {}
    var q = new URLSearchParams(location.search), p = q.get('plan'), g = q.get('genre');
    var fromUrl = false;
    if (p && find(S.plans, p)) { st.planId = p; fromUrl = true; if (!find(S.plans, p).payInThree) st.payInThree = false; }
    if (g && find(S.genres, g)) { st.genreId = g; fromUrl = true; }
    if (q.get('gift') === '1') st.gift = true;
    if (!find(S.plans, st.planId)) st.planId = '';
    if (!find(S.genres, st.genreId)) st.genreId = '';
    if (!find(S.drinks, st.drinkId)) st.drinkId = '';
    if (!activeSteps().some(function (s) { return s.id === st.step; })) st.step = 'plan';
    if (fromUrl) st.step = !st.planId ? 'plan' : !st.genreId ? 'genre' : 'drink';
  }

  /* pricing */
  function calc() {
    var p = plan(), r = { boxes: 1, base: 0, extras: 0, wrap: 0, total: 0, inst: 0, four: 0 };
    if (!p) return r;
    r.boxes = p.type === 'prepaid' ? p.months : 1;
    r.base = p.price;
    var per = 0; st.extras.forEach(function (id) { var e = find(extrasList, id); if (e) per += e.price; });
    r.perBox = per; r.extras = per * r.boxes;
    r.wrap = st.gift && st.giftWrap ? WRAP : 0;
    r.total = r.base + r.extras + r.wrap;
    r.inst = Math.round(r.total / 3 * 100) / 100;
    r.four = Math.round(r.total / 4 * 100) / 100;
    return r;
  }

  /* helpers for cards */
  function optCard(o) { // o: {type,name,value,checked,img,title,desc,price,tag}
    return '<label class="option-card' + (o.checked ? ' selected' : '') + '"><input type="' + o.type + '" name="' + o.name + '" value="' + esc(o.value) + '"' + (o.checked ? ' checked' : '') + '>' +
      '<span class="oc-img"><img src="' + esc(o.img) + '" alt="" loading="lazy" width="600" height="400">' + (o.tag ? '<span class="oc-tag badge-cc ' + (o.tagCls || 'badge-cc-primary') + '">' + o.tag + '</span>' : '') +
      '<span class="oc-check"><i class="fa-solid fa-check" aria-hidden="true"></i></span></span>' +
      '<span class="oc-body"><span class="oc-title">' + esc(o.title) + '</span><span class="oc-desc">' + esc(o.desc) + '</span>' + (o.price ? '<span class="oc-price">' + o.price + '</span>' : '') + '</span></label>';
  }

  /* step renderers */
  var R = {};
  R.plan = function () {
    return '<fieldset><legend>How would you like your box?</legend><p class="byb-hint">One box to try, or a subscription that saves you money. Prepaid packages ship free.</p><div class="opt-grid cols-3">' +
      S.plans.map(function (p) {
        var per = p.type === 'rolling' ? 'per month' : p.months > 1 ? fmt(p.perMonth) + '/mo' : 'plus shipping';
        return optCard({ type: 'radio', name: 'plan', value: p.id, checked: st.planId === p.id, img: S.img(600, 400, ['book,coffee', 'book,tea', 'cozy,book', 'book,candle', 'book,flowers'][S.plans.indexOf(p) % 5], 120 + S.plans.indexOf(p)), title: p.name, desc: p.blurb + ' ' + p.saving + '.', price: fmt(p.price) + ' <small>' + per + (p.freeShipping ? ', free shipping' : '') + '</small>', tag: p.badge });
      }).join('') + '</div></fieldset>';
  };
  R.genre = function () {
    var g = genre();
    return '<fieldset><legend>Pick your story</legend><p class="byb-hint">Choose a genre, or let us surprise you. Packs are hand-picked by real readers.</p><div class="opt-grid cols-3">' +
      S.genres.map(function (x) {
        return optCard({ type: 'radio', name: 'genre', value: x.id, checked: st.genreId === x.id, img: x.image, title: x.name, desc: x.desc, tag: x.ageRestricted ? '18+' : '', tagCls: 'badge-cc-18' });
      }).join('') + '</div>' +
      (g && g.ageRestricted ? '<div class="note-18"><i class="fa-solid fa-circle-info" aria-hidden="true"></i><div><strong>Adults only (18+).</strong> Spicy Romance contains open-door scenes. <div class="form-check mt-2"><input class="form-check-input" type="checkbox" id="age18"' + (st.age18 ? ' checked' : '') + '><label class="form-check-label" for="age18">I confirm I am 18 or over.</label></div></div></div>' : '') + '</fieldset>';
  };
  R.drink = function () {
    function group(title, icon, type) {
      var list = S.drinks.filter(function (d) { return d.type === type; });
      return '<h3 class="byb-group-title"><i class="' + icon + '" aria-hidden="true"></i>' + title + '</h3><div class="opt-grid cols-3 square">' + list.map(function (d) {
        return optCard({ type: 'radio', name: 'drink', value: d.id, checked: st.drinkId === d.id, img: d.image, title: d.name, desc: d.notes });
      }).join('') + '</div>';
    }
    return '<fieldset><legend>Choose your brew</legend><p class="byb-hint">Coffee, tea or hot chocolate. Not sure? Let us pick.</p>' +
      group('Coffee', 'fa-solid fa-mug-saucer', 'coffee') + group('Tea', 'fa-solid fa-leaf', 'tea') + group('Hot chocolate', 'fa-solid fa-cookie-bite', 'chocolate') + group('Or leave it to us', 'fa-solid fa-gift', 'surprise') + '</fieldset>';
  };
  R.format = function () {
    var d = drink();
    return '<fieldset><legend>How do you take your coffee?</legend><p class="byb-hint">Your ' + esc(d ? d.name : 'coffee') + ' comes in the format you choose.</p><div class="opt-grid formats">' +
      S.coffeeFormats.map(function (f) {
        return '<label class="option-card' + (st.coffeeFormat === f.id ? ' selected' : '') + '"><input type="radio" name="format" value="' + esc(f.id) + '"' + (st.coffeeFormat === f.id ? ' checked' : '') + '><span class="oc-row"><span class="icon-circle"><i class="' + esc(f.icon) + '" aria-hidden="true"></i></span><span><span class="oc-title d-block">' + esc(f.name) + '</span><span class="oc-desc">' + esc(f.desc) + '</span></span></span></label>';
      }).join('') + '</div></fieldset>';
  };
  R.extras = function () {
    var p = plan(), boxes = p && p.type === 'prepaid' ? p.months : 1;
    return '<fieldset><legend>Add a little extra</legend><p class="byb-hint">Optional treats' + (boxes > 1 ? ' added to each of your ' + boxes + ' boxes' : '') + '. Skip if you like.</p><div class="opt-grid cols-3 square">' +
      extrasList.map(function (e) {
        return optCard({ type: 'checkbox', name: 'extra', value: e.id, checked: st.extras.indexOf(e.id) > -1, img: e.image, title: e.name, desc: e.desc, price: '+' + fmt(e.price) + (boxes > 1 ? ' <small>per box</small>' : '') });
      }).join('') + '</div></fieldset>' +
      '<div class="gift-box' + (st.gift ? ' on' : '') + '"><div class="form-check form-switch"><input class="form-check-input" type="checkbox" role="switch" id="giftToggle"' + (st.gift ? ' checked' : '') + '><label class="form-check-label fw-semibold" for="giftToggle"><i class="fa-solid fa-gift text-primary-cc" aria-hidden="true"></i> This is a gift</label></div>' +
      (st.gift ? '<div class="gift-fields"><div><label class="form-label" for="giftName">Recipient name</label><input class="form-control" id="giftName" maxlength="60" autocomplete="off" value="' + esc(st.giftName) + '"></div>' +
        '<div><label class="form-label" for="giftMsg">Gift message (free)</label><textarea class="form-control" id="giftMsg" rows="3" maxlength="240">' + esc(st.giftMsg) + '</textarea></div>' +
        '<div class="form-check"><input class="form-check-input" type="checkbox" id="giftWrap"' + (st.giftWrap ? ' checked' : '') + '><label class="form-check-label" for="giftWrap">Add gift wrap, ribbon and handwritten card (+' + fmt(WRAP) + ')</label></div></div>' : '<p class="small text-muted-cc mt-2 mb-0">We will include a handwritten message and leave the price off.</p>') + '</div>';
  };
  R.review = function () {
    var p = plan(), c = calc(), g = genre(), d = drink();
    var h = '<fieldset><legend>Review your box</legend><p class="byb-hint">Check everything looks lovely, then choose how to pay.</p></fieldset>' +
      '<div class="review-card"><h3>Your box</h3><ul class="sum-list mb-0">' + summaryRows().join('') + '</ul></div>';
    if (p) {
      var opts = '<div class="opt-grid" role="presentation">' +
        payOpt('full', 'Pay in full', fmt(c.total) + (p.type === 'rolling' ? ' today, then ' + fmt(p.price + c.perBox) + ' each month' : ' today') + ', incl. GST', !st.payInThree);
      if (p.payInThree) opts += payOpt('three', 'Pay in 3 instalments', '3 payments of ' + fmt(c.inst) + ': today, then monthly. No extra fees.', st.payInThree);
      opts += '</div>';
      h += '<fieldset class="mt-4"><legend class="h4" style="font-size:1.4rem">How would you like to pay?</legend>' + opts + '</fieldset>';
      if (p.afterpay) h += '<p class="small text-muted-cc"><i class="fa-solid fa-circle-info" aria-hidden="true"></i> Or 4 payments of <strong>' + fmt(c.four) + '</strong> with Afterpay or Zip at checkout. Demo only.</p>';
      else h += '<p class="small text-muted-cc"><i class="fa-solid fa-circle-info" aria-hidden="true"></i> Afterpay and Zip are not available on rolling monthly plans.</p>';
      if (p.type === 'one-off') h += '<p class="small text-muted-cc">Shipping from ' + fmt(S.shipping.rates.standardMetro) + ' is added at checkout.</p>';
    }
    return h;
  };
  function payOpt(val, title, desc, checked) {
    return '<label class="option-card pay-opt' + (checked ? ' selected' : '') + '"><input type="radio" name="pay" value="' + val + '"' + (checked ? ' checked' : '') + '><span class="pay-opt-wrap"><span class="dot"></span><span><span class="oc-title d-block">' + title + '</span><span class="oc-desc">' + desc + '</span></span></span></label>';
  }

  /* summary */
  function summaryRows() {
    var p = plan(), g = genre(), d = drink();
    var emp = '<span class="empty">Not chosen</span>';
    var rows = [['Plan', p ? esc(p.name) : emp], ['Genre', g ? esc(g.name) : emp], ['Drink', d ? esc(d.name) : emp]];
    if (isCoffee()) { var f = find(S.coffeeFormats, st.coffeeFormat); rows.push(['Format', f ? esc(f.name) : emp]); }
    rows.push(['Extras', st.extras.length ? st.extras.map(function (id) { var e = find(extrasList, id); return e ? esc(e.name) : ''; }).join(', ') : '<span class="empty">None</span>']);
    if (st.gift) rows.push(['Gift', esc(st.giftName || 'Yes') + (st.giftWrap ? ' (wrapped)' : '')]);
    return rows.map(function (r) { return '<li><span>' + r[0] + '</span><span>' + r[1] + '</span></li>'; });
  }
  function summaryHTML() {
    var p = plan(), c = calc(), g = genre();
    var img = g ? g.image : S.img(600, 340, 'book,coffee', 130);
    var note = !p ? 'Choose a plan to see your price.' : p.type === 'one-off' ? 'Plus shipping from ' + fmt(S.shipping.rates.standardMetro) + '. Incl. GST.' : p.type === 'rolling' ? 'First box today, then monthly. Free shipping. Incl. GST.' : c.boxes + ' boxes, free shipping. Incl. GST.';
    return '<div class="sum-img"><img src="' + esc(img) + '" alt="" width="600" height="340"></div><div class="sum-body"><h2>Your box</h2><ul class="sum-list">' + summaryRows().join('') + '</ul>' +
      (c.extras ? '<ul class="sum-list"><li><span>Plan</span><span>' + fmt(c.base) + '</span></li><li><span>Extras</span><span>' + fmt(c.extras) + '</span></li>' + (c.wrap ? '<li><span>Gift wrap</span><span>' + fmt(c.wrap) + '</span></li>' : '') + '</ul>' : (c.wrap ? '<ul class="sum-list"><li><span>Gift wrap</span><span>' + fmt(c.wrap) + '</span></li></ul>' : '')) +
      '<div class="sum-total"><span>Total</span><strong aria-live="polite" aria-atomic="true">' + fmt(c.total) + '</strong></div><p class="sum-note">' + note + '</p></div>';
  }
  function renderSummary() {
    var h = summaryHTML();
    document.getElementById('summaryDesktop').innerHTML = h;
    document.getElementById('summaryMobile').innerHTML = '<div class="byb-summary">' + h + '</div>';
    document.getElementById('barTotal').textContent = fmt(calc().total);
  }

  /* chrome */
  var $body = document.getElementById('stepBody'), $err = document.getElementById('stepError'), $back = document.getElementById('btnBack'), $next = document.getElementById('btnNext');
  function idx() { return activeSteps().map(function (s) { return s.id; }).indexOf(st.step); }
  function renderStepper() {
    var steps = activeSteps(), cur = idx();
    document.getElementById('stepper').innerHTML = steps.map(function (s, i) {
      var cls = i < cur ? 'done' : i === cur ? 'current' : '';
      return '<li class="' + cls + '"><button type="button" class="byb-step-btn" data-goto="' + s.id + '"' + (i === cur ? ' aria-current="step"' : '') + (i > cur ? ' disabled' : '') + '><span class="n"></span><span class="lbl">' + s.label + (i < cur ? '<span class="visually-hidden"> (completed)</span>' : '') + '</span></button></li>';
    }).join('');
  }
  function render(focus) {
    $err.textContent = '';
    $body.innerHTML = R[st.step]();
    renderStepper(); renderSummary();
    var steps = activeSteps(), cur = idx(), last = cur === steps.length - 1;
    $back.hidden = cur === 0;
    $next.innerHTML = last ? '<i class="fa-solid fa-basket-shopping" aria-hidden="true"></i> Add to cart' : 'Next <i class="fa-solid fa-arrow-right" aria-hidden="true"></i>';
    $next.disabled = last && !plan();
    save();
    if (focus) { $body.focus({ preventScroll: true }); var top = document.querySelector('.byb-wrap').getBoundingClientRect().top + window.scrollY - 90; window.scrollTo({ top: top, behavior: 'smooth' }); }
  }

  function validate() {
    var m = '';
    switch (st.step) {
      case 'plan': if (!st.planId) m = 'Please choose a plan to continue.'; break;
      case 'genre': if (!st.genreId) m = 'Please choose a genre, or Surprise me.'; else if (genre().ageRestricted && !st.age18) m = 'Please confirm you are 18 or over for Spicy Romance.'; break;
      case 'drink': if (!st.drinkId) m = 'Please choose a drink, or Surprise me.'; break;
      case 'format': if (!st.coffeeFormat) m = 'Please choose beans, ground or pods.'; break;
      case 'extras': if (st.gift && !st.giftName.trim()) m = 'Please add the recipient’s name for your gift.'; break;
    }
    $err.textContent = m;
    if (m) { var el = $body.querySelector('input:not(:checked), input'); }
    return !m;
  }
  function go(id) { st.step = id; render(true); }
  function next() {
    if (!validate()) return;
    var steps = activeSteps(), i = idx();
    if (i < steps.length - 1) go(steps[i + 1].id); else addToCart();
  }
  function back() { var steps = activeSteps(), i = idx(); if (i > 0) go(steps[i - 1].id); }

  function addToCart() {
    var p = plan(), c = calc(), g = genre(), d = drink();
    if (!p || !g || !d) { $err.textContent = 'Please complete every step first.'; return; }
    var pay3 = !!(st.payInThree && p.payInThree);
    Cart.add({
      id: 'box-' + p.id, kind: 'box', name: p.name + ' Box: ' + g.name.replace(' (18+)', ''), price: c.total, qty: 1, image: g.image,
      meta: {
        planId: p.id, planType: p.type, genreId: g.id, drinkId: d.id, coffeeFormat: isCoffee() ? st.coffeeFormat : null,
        extras: st.extras.slice(), gift: st.gift ? { name: st.giftName.trim(), message: st.giftMsg.trim(), wrap: !!st.giftWrap } : false, payInThree: pay3
      }
    });
    try { localStorage.removeItem(DRAFT); } catch (e) {}
    showToast('Added to your cart');
    $body.innerHTML = '<div class="done-panel"><div class="icon-circle"><i class="fa-solid fa-check" aria-hidden="true"></i></div><h2>Your box is in the cart</h2><p class="lead">Lovely choice. Ready to check out, or build another?</p>' +
      '<div class="d-flex flex-wrap gap-3 justify-content-center"><a class="btn-cc btn-cc-primary btn-cc-lg" href="cart.html">Go to cart <i class="fa-solid fa-arrow-right" aria-hidden="true"></i></a><button type="button" class="btn-cc btn-cc-outline btn-cc-lg" id="again">Build another</button></div></div>';
    document.querySelector('.byb-nav').hidden = true; $err.textContent = '';
    $body.focus({ preventScroll: true });
    document.getElementById('again').addEventListener('click', function () {
      st = { planId: '', genreId: '', drinkId: '', coffeeFormat: '', extras: [], gift: false, giftName: '', giftMsg: '', giftWrap: false, payInThree: false, age18: false, step: 'plan' };
      document.querySelector('.byb-nav').hidden = false; render(true);
    });
  }

  /* events */
  $next.addEventListener('click', next);
  $back.addEventListener('click', back);
  document.getElementById('stepper').addEventListener('click', function (e) {
    var b = e.target.closest('[data-goto]'); if (b && !b.disabled) go(b.getAttribute('data-goto'));
  });
  $body.addEventListener('change', function (e) {
    var t = e.target, n = t.name || t.id;
    $err.textContent = '';
    if (n === 'plan') { st.planId = t.value; if (!plan().payInThree) st.payInThree = false; }
    else if (n === 'genre') { st.genreId = t.value; if (!genre().ageRestricted) st.age18 = false; render(); return; }
    else if (n === 'age18') { st.age18 = t.checked; save(); return; }
    else if (n === 'drink') { st.drinkId = t.value; if (!isCoffee()) st.coffeeFormat = ''; }
    else if (n === 'format') st.coffeeFormat = t.value;
    else if (n === 'extra') { var i = st.extras.indexOf(t.value); if (t.checked && i < 0) st.extras.push(t.value); if (!t.checked && i > -1) st.extras.splice(i, 1); }
    else if (n === 'giftToggle') { st.gift = t.checked; render(); var f = document.getElementById(st.gift ? 'giftName' : 'giftToggle'); if (f) f.focus(); return; }
    else if (n === 'giftWrap') st.giftWrap = t.checked;
    else if (n === 'pay') st.payInThree = t.value === 'three';
    // sync visual selection without losing focus
    if (t.type === 'radio') { $body.querySelectorAll('input[name="' + t.name + '"]').forEach(function (r) { var l = r.closest('.option-card'); if (l) l.classList.toggle('selected', r.checked); }); }
    else if (t.type === 'checkbox' && t.closest('.option-card')) t.closest('.option-card').classList.toggle('selected', t.checked);
    renderStepper(); renderSummary(); save();
    if (n === 'drink') { /* stepper may gain a coffee format step */ }
  });
  $body.addEventListener('input', function (e) {
    if (e.target.id === 'giftName') st.giftName = e.target.value;
    else if (e.target.id === 'giftMsg') st.giftMsg = e.target.value;
    else return;
    renderSummary(); save();
  });

  load();
  render(false);
})();
