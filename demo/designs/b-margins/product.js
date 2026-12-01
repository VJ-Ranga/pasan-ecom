/* Margins: product page */
(function () {
  'use strict';
  var S = window.SITE || {}, M = window.MG, esc = M.esc, strip = M.strip, D = M.D;
  var root = document.getElementById('pdRoot');
  var id = new URLSearchParams(location.search).get('id') || 'book-brew-box';
  var P = (S.products || []).filter(function (p) { return p.id === id; })[0];

  if (!P) {
    document.title = 'Page missing | Chapter & Cup';
    root.innerHTML = '<div class="leaf"><div class="margin"><p class="note n-tilt-l">torn out,<br>sorry</p></div><div class="text"><h1 class="display">That page isn\'t in this book</h1><p class="lede">Try the <a href="' + D + 'index.html#shelf">contents</a>.</p></div></div>';
    return;
  }

  var name = strip(P.name);
  document.title = name + ' | Chapter & Cup';
  var sets = S.optionSets || {};
  var research = P.collection === 'book-brew' || P.collection === 'blind-date';
  var sub = P.subscription, prepaid = (sub && sub.prepaid) || [];
  var sel = { opt: {}, extras: {}, purchase: 'one-time', qty: 1, gift: false, giftNote: '', giftDate: '' };
  var hasStyle = P.options.indexOf('style') > -1, hasDrink = P.options.indexOf('drink') > -1;
  var ROMANCE = ['romance', 'dark-romance', 'romantasy'];

  /* ---------- option groups ---------- */
  function showFn(si) { return function () { return !si || Object.keys(si).every(function (k) { return si[k].indexOf(sel.opt[k]) > -1; }); }; }
  var groups = [];
  P.options.forEach(function (k) {
    var s = sets[k]; if (!s || (research && k === 'spice')) return;
    groups.push({ key: k, label: strip(s.label), short: s.short || strip(s.label), type: 'radio', req: true, note: strip(s.note || ''), show: showFn(s.showIf),
      values: s.values.map(function (v) { return { id: v.id, label: strip(v.label), price: v.price, age: !!v.ageRestricted }; }) });
  });
  if (research) {
    var dk = function () { return sel.opt.drink; };
    if (hasDrink) {
      groups.push({ key: 'sweet', label: 'How sweet', short: 'Sweetness', type: 'radio', req: false, note: 'optional', note2: 'sweet-ish is our default', show: function () { return ['hot-choc', 'flavoured-coffee', 'tea'].indexOf(dk()) > -1; },
        values: [{ id: 'sweet', label: 'Sweet' }, { id: 'medium', label: 'Medium' }, { id: 'unsweet', label: 'Not sweet' }] });
      groups.push({ key: 'leaf', label: 'Loose-leaf or bags', short: 'Tea format', type: 'radio', req: false, note: 'optional', show: function () { return dk() === 'tea'; },
        values: [{ id: 'loose', label: 'Loose-leaf' }, { id: 'bags', label: 'Tea bags' }] });
      groups.push({ key: 'caf', label: 'Caffeine', short: 'Caffeine', type: 'radio', req: false, note: 'optional', show: function () { return ['black-coffee', 'flavoured-coffee', 'tea'].indexOf(dk()) > -1; },
        values: [{ id: 'regular', label: 'Regular' }, { id: 'none', label: 'No caffeine, please' }] });
    }
    groups.push({ key: 'tropes', label: 'Tropes you want', short: 'Tropes', type: 'check', max: 3, note: 'pick up to 3', hint: 'three, no more. I\'m serious.', show: function () { return !hasStyle || sel.opt.style !== 'mystery'; },
      values: ['Enemies to lovers', 'Slow burn', 'Found family', 'Grumpy / sunshine', 'Fake dating', 'Second chance', 'Forced proximity', 'Small town', 'Morally grey', 'Why choose'].map(function (t) { return { id: t.toLowerCase().replace(/[^a-z]+/g, '-'), label: t }; }) });
    groups.push({ key: 'spice', label: 'Spice level', short: 'Spice', type: 'radio', req: true, note: 'romance picks only', hint: 'closed door is a real answer. Nobody is judging.',
      show: function () { return (!hasStyle) || ROMANCE.indexOf(sel.opt.style) > -1; },
      values: [{ id: 'closed', label: 'Closed door' }, { id: '1', label: '1 Kisses only' }, { id: '2', label: '2 Some heat' }, { id: '3', label: '3 Open door' }, { id: '4', label: '4 Very open', age: true }, { id: '5', label: '5 No brakes', age: true }] });
    groups.push({ key: 'format', label: 'Format', short: 'Format', type: 'radio', req: true, def: 'paperback',
      values: [{ id: 'paperback', label: 'Paperback' }, { id: 'hardcover', label: 'Hardcover', add: 12 }, { id: 'special', label: 'Special edition: sprayed edges, exclusive cover', add: 18 }], hint: 'signed copies when the author lets us' });
    groups.push({ key: 'warn', label: 'Please skip these', short: 'Content warnings to avoid', type: 'check', note: 'tick any', show: function () { return true; },
      values: ['On-page violence', 'Cheating', 'Death of a parent', 'Death of a child', 'Sexual assault', 'Self-harm', 'Animal harm', 'Pregnancy loss'].map(function (t) { return { id: t.toLowerCase().replace(/[^a-z]+/g, '-'), label: t }; }) });
    groups.push({ key: 'read', label: 'Already read', short: 'Already read', type: 'area', note: 'optional', hint: 'so we don\'t send you a double', ph: 'Paste your StoryGraph or Goodreads link, or type the titles you\'ve read.', show: function () { return true; } });
  }
  groups.forEach(function (g) { if (!g.show) g.show = function () { return true; }; if (g.def) sel.opt[g.key] = g.def; });

  var extras = (P.extras || []).map(function (e) { return { id: e.id, label: strip(e.label), price: e.price }; });
  if (research) extras.unshift({ id: 'annotation-kit', label: 'Annotation kit: page tabs, 2 pens, 2 highlighters', price: 11 });

  /* ---------- logic (mirrors the shared product page) ---------- */
  function r2(n) { return Math.round(n * 100) / 100; }
  function vis(g) { return g.show(); }
  function val(g) { var v = sel.opt[g.key]; return g.type === 'radio' && v ? g.values.filter(function (x) { return x.id === v; })[0] : null; }
  function clearHidden() { groups.forEach(function (g) { if (!vis(g) && sel.opt[g.key] != null && !g.def) delete sel.opt[g.key]; }); }
  function basePrice() { var p = P.price; groups.forEach(function (g) { var v = vis(g) && val(g); if (v && v.price) p = v.price; }); return p; }
  function addSum() { var n = 0; groups.forEach(function (g) { var v = vis(g) && val(g); if (v && v.add) n += v.add; }); return n; }
  function extrasSum() { return extras.reduce(function (n, e) { return n + (sel.extras[e.id] ? e.price : 0); }, 0); }
  function plan() { return prepaid.filter(function (p) { return p.id === sel.purchase; })[0]; }
  function kind() { return sel.purchase === 'one-time' ? 'one-off' : (sel.purchase === 'rolling' ? 'rolling' : 'prepaid'); }
  function unit() {
    var k = kind();
    if (k === 'rolling') return r2((basePrice() + addSum()) * (1 - sub.rolling.discountPct / 100)) + extrasSum();
    if (k === 'prepaid') { var pl = plan(); return r2(pl.price + (extrasSum() + addSum()) * pl.months); }
    return r2(basePrice() + addSum() + extrasSum());
  }
  function isAge() { return !!P.ageRestricted || groups.some(function (g) { var v = vis(g) && val(g); return v && v.age; }); }
  function hash(s) { var h = 5381; for (var i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return (h >>> 0).toString(36); }
  function purchaseLabel() { var k = kind(); return k === 'rolling' ? 'Subscribe & save ' + sub.rolling.discountPct + '% (monthly)' : (k === 'prepaid' ? 'Prepaid ' + plan().months + ' months' : 'One-time purchase'); }

  /* ---------- markup ---------- */
  var coll = (S.collections || []).filter(function (c) { return c.id === P.collection; })[0];
  function groupHTML(g) {
    var id0 = 'g_' + g.key, inner;
    if (g.type === 'area') {
      inner = '<textarea id="f_' + g.key + '" class="field" rows="3" maxlength="400" placeholder="' + esc(g.ph) + '" data-area="' + g.key + '"></textarea>';
    } else {
      inner = '<div class="tabrow">' + g.values.map(function (v, i) {
        var rid = 'o_' + g.key + '_' + v.id, t = g.type === 'radio' ? 'radio' : 'checkbox';
        return '<span class="pill c' + (i % 4) + '"><input type="' + t + '" id="' + rid + '" name="opt_' + g.key + '" value="' + esc(v.id) + '" data-key="' + g.key + '"' + (g.def === v.id ? ' checked' : '') + '><label for="' + rid + '">' + esc(v.label) + (v.add ? ' <small>+' + formatAUD(v.add) + '</small>' : '') + (v.price ? '' : '') + '</label></span>';
      }).join('') + '</div>';
    }
    return '<fieldset class="grp" id="' + id0 + '" data-key="' + g.key + '"><legend>' + esc(g.label) + (g.note ? ' <small>' + esc(g.note) + '</small>' : '') + '</legend>' +
      (g.hint ? '<p class="note hint">' + esc(g.hint) + '</p>' : '') + inner + '<p class="err" id="err_' + g.key + '" role="alert"></p><p class="age" id="age_' + g.key + '" hidden>18+ item. You\'ll confirm your age at checkout.</p></fieldset>';
  }
  function extrasHTML() {
    if (!extras.length) return '';
    return '<fieldset class="grp"><legend>Extras <small>optional</small></legend><div class="tabrow">' + extras.map(function (e, i) {
      return '<span class="pill c' + (i % 4) + '"><input type="checkbox" id="x_' + e.id + '" data-extra="' + esc(e.id) + '"><label for="x_' + e.id + '">' + esc(e.label) + ' <small>+' + formatAUD(e.price) + '</small></label></span>';
    }).join('') + '</div></fieldset>';
  }
  function giftHTML() {
    if (!research) return '';
    return '<fieldset class="grp"><legend>Gift <small>optional</small></legend><div class="tabrow"><span class="pill c2"><input type="checkbox" id="giftOn"><label for="giftOn">This is a gift</label></span></div>' +
      '<div id="giftBox" hidden><label class="lbl" for="giftNote">Note to go in the box (handwritten by us, 200 characters)</label><textarea id="giftNote" class="field" rows="3" maxlength="200"></textarea>' +
      '<label class="lbl" for="giftDate">Post it on or after</label><input type="date" id="giftDate" class="field narrow"></div></fieldset>';
  }
  function purchaseHTML() {
    if (!sub) return '';
    var c = '<label class="card"><input type="radio" name="purchase" value="one-time" checked><span class="ct">One box<small>Pay once. Posting is extra.</small></span><span class="cp" data-pp="one-time"></span></label>';
    if (sub.rolling) c += '<label class="card"><input type="radio" name="purchase" value="rolling"><span class="ct">Monthly, save ' + sub.rolling.discountPct + '%<small>Free postage. Skip or cancel before the 23rd.</small></span><span class="cp" data-pp="rolling"></span></label>';
    prepaid.forEach(function (pl) {
      c += '<label class="card"><input type="radio" name="purchase" value="' + pl.id + '"><span class="ct">Prepaid, ' + pl.months + ' months' + (P.payInThree ? ' <em class="chip">pay in 3 available</em>' : '') + '<small>Free postage. Doesn\'t auto-renew.</small></span><span class="cp" data-pp="' + pl.id + '"></span></label>';
    });
    return '<fieldset class="grp purchase"><legend>How you\'d like it</legend><div class="cards">' + c + '</div></fieldset>';
  }

  var inside = (P.inside || []).map(function (x) { return '<li>' + esc(strip(x)) + '</li>'; }).join('');
  var rel = (P.related || []).map(function (rid) { return (S.products || []).filter(function (x) { return x.id === rid; })[0]; }).filter(Boolean).slice(0, 4);

  root.innerHTML =
    '<nav class="crumb" aria-label="Breadcrumb"><a href="' + D + 'index.html#shelf">Contents</a> / ' + (coll ? esc(strip(coll.name)) + ' / ' : '') + '<span>' + esc(name) + '</span></nav>' +
    '<div class="pd-grid"><aside class="pd-side">' +
    '<figure class="photo"><span class="tape" aria-hidden="true"></span><img src="' + esc(P.images[0]) + '" alt="' + esc(name) + ', packed" width="600" height="600"><figcaption class="note n-tilt-l">' + (P.badge ? esc(P.badge) + ', apparently' : 'stock photo, real one soon') + '</figcaption></figure>' +
    '<div class="receipt-wrap small"><h2 class="h-small">What\'s inside</h2><ul class="ticks">' + inside.replace(/<li>/g, '<li><span class="tick" aria-hidden="true"></span>') + '</ul></div></aside>' +
    '<div class="pd-main"><p class="kicker"><span class="folio">p. ' + (10 + (S.products.indexOf(P) + 1)) + '</span> ' + (coll ? esc(strip(coll.name)) : 'the shelf') + '</p>' +
    '<h1 class="display pd-title">' + esc(name) + '</h1><p class="lede">' + esc(P.short) + '</p>' +
    '<p class="price-line"><output id="price" class="price" aria-live="polite"></output> <span id="priceNote" class="pnote"></span></p>' +
    '<form id="form" novalidate>' + groups.map(groupHTML).join('') + extrasHTML() + giftHTML() + purchaseHTML() +
    '<p class="consent" id="consent" hidden></p>' +
    '<div class="buy"><div class="qty" role="group" aria-label="Quantity"><button type="button" id="qm" aria-label="Fewer">&minus;</button><output id="qv">1</output><button type="button" id="qp" aria-label="More">+</button></div><button type="submit" class="btn" id="add">Add to cart</button></div></form>' +
    '<div id="slip" class="slip" role="status" tabindex="-1" hidden></div>' +
    (rel.length ? '<div class="also"><h2 class="h-small">Also in the contents</h2><ul>' + rel.map(function (x) { return '<li><a href="' + D + 'product.html?id=' + encodeURIComponent(x.id) + '">' + esc(strip(x.name)) + '</a> <span>' + formatAUD(x.price) + '</span></li>'; }).join('') + '</ul></div>' : '') +
    '</div></div>';

  var form = document.getElementById('form');
  var today = new Date(); today.setDate(today.getDate() + 1);
  var gd = document.getElementById('giftDate'); if (gd) gd.min = today.toISOString().slice(0, 10);

  /* ---------- live update ---------- */
  function update() {
    clearHidden();
    groups.forEach(function (g) {
      var el = document.getElementById('g_' + g.key); if (!el) return;
      var v = vis(g); el.hidden = !v;
      if (!v) Array.prototype.forEach.call(el.querySelectorAll('input[type=radio],input[type=checkbox]'), function (i) { if (!g.def) i.checked = false; });
      var vv = val(g), ag = document.getElementById('age_' + g.key); ag.hidden = !(v && vv && vv.age);
    });
    var k = kind(), u = unit();
    document.getElementById('price').textContent = formatAUD(u);
    document.getElementById('priceNote').textContent = (k === 'rolling' ? 'a month, GST in' : (k === 'prepaid' ? 'for ' + plan().months + ' months, GST in' : 'GST in')) + (P.ageRestricted ? '. 18+' : '');
    if (sub) {
      var map = { 'one-time': r2(basePrice() + addSum() + extrasSum()), rolling: sub.rolling ? r2((basePrice() + addSum()) * (1 - sub.rolling.discountPct / 100)) + extrasSum() : 0 };
      prepaid.forEach(function (pl) { map[pl.id] = r2(pl.price + (extrasSum() + addSum()) * pl.months); });
      Array.prototype.forEach.call(form.querySelectorAll('[data-pp]'), function (el) {
        var key = el.getAttribute('data-pp'), pl = prepaid.filter(function (x) { return x.id === key; })[0];
        el.innerHTML = '<b>' + formatAUD(map[key]) + '</b>' + (key === 'rolling' ? '<small>a month</small>' : (pl ? '<small>' + formatAUD(map[key] / pl.months) + ' a box</small>' : ''));
      });
      Array.prototype.forEach.call(form.querySelectorAll('.card'), function (c) { c.classList.toggle('on', c.querySelector('input').checked); });
    }
    var lock = k !== 'one-off'; if (lock) sel.qty = 1;
    document.getElementById('qv').textContent = sel.qty;
    document.getElementById('qm').disabled = lock || sel.qty <= 1;
    document.getElementById('qp').disabled = lock || sel.qty >= 99;
    var c = document.getElementById('consent');
    if (k === 'rolling') { c.hidden = false; c.textContent = 'You\'re authorising ' + formatAUD(u) + ' a month, GST included, until you cancel.'; }
    else if (k === 'prepaid') { c.hidden = false; c.textContent = 'One payment of ' + formatAUD(u) + ' today covers ' + plan().months + ' boxes. It does not renew by itself.'; }
    else c.hidden = true;
    /* tropes cap */
    var tr = sel.opt.tropes || [];
    Array.prototype.forEach.call(form.querySelectorAll('input[data-key="tropes"]'), function (i) { i.disabled = !i.checked && tr.length >= 3; });
  }

  form.addEventListener('change', function (e) {
    var t = e.target, key = t.getAttribute('data-key');
    if (t.name && t.name.indexOf('opt_') === 0) {
      var g = groups.filter(function (x) { return x.key === key; })[0];
      if (g.type === 'check') {
        var arr = sel.opt[key] || [], i = arr.indexOf(t.value);
        if (t.checked && i < 0 && !(g.max && arr.length >= g.max)) arr.push(t.value); else if (!t.checked && i > -1) arr.splice(i, 1); else if (t.checked) t.checked = false;
        sel.opt[key] = arr;
      } else sel.opt[key] = t.value;
      var er = document.getElementById('err_' + key); if (er) er.textContent = ''; document.getElementById('g_' + key).classList.remove('bad');
    } else if (t.hasAttribute('data-extra')) sel.extras[t.getAttribute('data-extra')] = t.checked;
    else if (t.name === 'purchase') sel.purchase = t.value;
    else if (t.id === 'giftOn') { sel.gift = t.checked; document.getElementById('giftBox').hidden = !t.checked; }
    else if (t.id === 'giftDate') sel.giftDate = t.value;
    update();
  });
  form.addEventListener('input', function (e) {
    var t = e.target;
    if (t.hasAttribute('data-area')) sel.opt[t.getAttribute('data-area')] = t.value;
    else if (t.id === 'giftNote') sel.giftNote = t.value;
  });
  document.getElementById('qm').addEventListener('click', function () { sel.qty = Math.max(1, sel.qty - 1); update(); });
  document.getElementById('qp').addEventListener('click', function () { sel.qty = Math.min(99, sel.qty + 1); update(); });

  /* ---------- cart ---------- */
  function validate() {
    var first = null;
    groups.forEach(function (g) {
      var el = document.getElementById('g_' + g.key), er = document.getElementById('err_' + g.key);
      var missing = g.req && vis(g) && !sel.opt[g.key];
      er.textContent = missing ? 'Choose one for "' + g.label + '".' : ''; el.classList.toggle('bad', !!missing);
      if (missing && !first) first = el;
    });
    if (first) {
      first.scrollIntoView({ behavior: M.reduce ? 'auto' : 'smooth', block: 'center' });
      var inp = first.querySelector('input'); if (inp) inp.focus({ preventScroll: true });
      showToast('A couple of options still need an answer.', 'error');
      return false;
    }
    return true;
  }
  function labelOf(g) {
    var v = sel.opt[g.key];
    if (g.type === 'radio') { var o = val(g); return o ? o.label : ''; }
    if (g.type === 'check') return (v || []).map(function (x) { return g.values.filter(function (o) { return o.id === x; })[0].label; }).join(', ');
    return (v || '').trim().slice(0, 400);
  }
  function build() {
    var labels = {}, ids = {};
    groups.forEach(function (g) {
      if (!vis(g)) return; var l = labelOf(g); if (!l) return;
      ids[g.key] = sel.opt[g.key]; labels[g.short] = l;
    });
    var ex = extras.filter(function (e) { return sel.extras[e.id]; });
    if (sel.gift) { labels['Gift note'] = sel.giftNote.trim() || '(no note)'; if (sel.giftDate) labels['Send date'] = sel.giftDate; }
    var k = kind();
    var meta = { options: ids, optionLabels: labels, extras: ex.map(function (e) { return e.id; }), extraLabels: ex.map(function (e) { return e.label; }),
      purchase: sel.purchase, purchaseLabel: purchaseLabel(), planType: k, payInThree: !!(P.payInThree && k === 'prepaid'), ageRestricted: isAge() };
    if (sel.gift) meta.gift = { note: sel.giftNote.trim(), sendDate: sel.giftDate };
    if (k === 'prepaid') meta.months = plan().months;
    return { id: P.id + '|' + hash(JSON.stringify([ids, meta.extras, sel.purchase, meta.gift || null])), kind: 'product', productId: P.id, name: name, price: unit(), qty: sel.qty, image: P.images[0], meta: meta };
  }
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (P.soldOut) { showToast('Sold out, sorry.', 'error'); return; }
    if (!validate()) return;
    var it = build(); Cart.add(it);
    var s = document.getElementById('slip'), ol = Object.keys(it.meta.optionLabels).map(function (k) { return '<li><b>' + esc(k) + '</b> ' + esc(it.meta.optionLabels[k]) + '</li>'; }).join('');
    s.hidden = false;
    s.innerHTML = '<p class="hand">Added to your cart.</p><p><span class="hl">' + esc(it.name) + '</span>, ' + esc(it.meta.purchaseLabel) + ', qty ' + it.qty + ', ' + formatAUD(it.price * it.qty) + '</p>' +
      (ol ? '<ul class="slip-l">' + ol + '</ul>' : '') + '<p class="slip-a"><a class="btn" href="cart.html">View cart</a> <a class="btn ghost" href="checkout.html">Checkout</a> <a class="lnk" href="' + D + 'index.html#shelf">Keep browsing</a></p>';
    s.focus(); s.scrollIntoView({ behavior: M.reduce ? 'auto' : 'smooth', block: 'nearest' });
  });

  update();
})();
