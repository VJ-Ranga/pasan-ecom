/* Spines — product page */
(function () {
  'use strict';
  var S = window.SITE || {}, SP = window.SP, esc = SP.esc, clean = SP.clean;
  var root = document.getElementById('pdRoot');
  var qs = new URLSearchParams(location.search);
  var prods = S.products || [];
  var P = prods.filter(function (p) { return p.id === qs.get('id'); })[0] || prods[0];
  if (!P) {
    document.title = 'Not on the shelf | Chapter & Cup';
    root.innerHTML = '<div class="nf"><h1>Not on the shelf</h1><p style="margin-top:16px">We couldn\'t find that one. It may have sold out or moved.</p><a class="btn" href="designs/c-spines/shop.html">Back to the shelves</a></div>';
    return;
  }
  function stripE(s) { return String(s || '').replace(/[\u{1F000}-\u{1FFFF}☀-➿️‍]/gu, '').replace(/\s{2,}/g, ' ').trim(); }
  function r2(n) { return Math.round(n * 100) / 100; }
  function m(n) { n = r2(n); return 'A$' + (Math.abs(n * 100 % 100) < 0.001 ? n.toFixed(0) : n.toFixed(2)); }
  var name = clean(P.name);
  var coll = (S.collections || []).filter(function (c) { return c.id === P.collection; })[0];
  var season = (S.seasons || []).filter(function (s) { return s.id === P.season; })[0];
  var collIdx = (S.collections || []).indexOf(coll);
  document.title = name + ' | Chapter & Cup';
  document.getElementById('crumbP').textContent = name;
  if (coll) { var cc = document.getElementById('crumbC'); cc.textContent = coll.name; cc.href = SP.SHOP; }

  var sets = S.optionSets || {};
  var SUB = S.subscription || { options: [], freeShipping: false, payInThree: false, note: '' };
  var plans = SUB.options || [];
  var ROM = ['romance', 'dark-romance', 'romantasy'];
  var sel = { v: {}, extras: {}, purchase: 'one-time', plan: plans[0] ? plans[0].id : '', qty: 1 };

  /* ---------- option groups, in the order the bundle asks for them ---------- */
  function group(key, o) {
    var s = sets[key]; if (!s) return null;
    o = o || {};
    var vals = (s.values || []).map(function (v) { return { id: v.id, label: clean(v.label), age: v.ageRestricted }; });
    return { key: key, label: clean(s.label), short: s.short || clean(s.label), type: 'radio',
      required: !!o.required, note: s.note, values: vals, vis: o.vis || null };
  }
  var G = [];
  function push(g) { if (g) G.push(g); }
  push(group('genre', { required: true }));
  push(group('drink', { required: true }));
  push(group('spice', { vis: function () { return ROM.indexOf(sel.v.genre) > -1; } }));
  if (P.apparel) push(group('size', { required: true }));

  var addonSet = sets.addons || { label: 'Add-ons', values: [] };
  var addons = (addonSet.values || []).map(function (v) { return { id: v.id, label: clean(v.label), price: Number(v.price) || 0, reveals: v.reveals } });
  var EXTRA_NOTE = { 'annotation-kit': 'Tabs, a fine pen and two highlighters', candle: 'Hand-poured soy, smells like a bookshop', 'gift-wrap': 'Tissue, ribbon and a handwritten card' };

  function gOf(k) { return G.filter(function (g) { return g.key === k; })[0]; }
  function visible(g) { return !g.vis || g.vis(); }
  function valOf(g) { var x = sel.v[g.key]; return x && g.type === 'radio' ? g.values.filter(function (v) { return v.id === x; })[0] : null; }
  function valLabel(k) { var g = gOf(k), v = g && valOf(g); return v ? v.label : ''; }
  function clearHidden() { G.forEach(function (g) { if (!visible(g) && sel.v[g.key] != null) delete sel.v[g.key]; }); }
  function addonsSum() { return addons.reduce(function (n, e) { return n + (sel.extras[e.id] ? e.price : 0); }, 0); }
  function isSub() { return sel.purchase === 'sub' && !!planObj(); }
  function planObj() { return plans.filter(function (p) { return p.id === sel.plan; })[0] || plans[0] || null; }
  function boxPrice() { var pl = planObj(); return r2(P.price * (1 - (pl ? pl.save : 0))); }
  function totalPrice() {
    if (isSub()) { var pl = planObj(); return r2((boxPrice() + addonsSum()) * pl.months); }
    return r2(P.price + addonsSum());
  }
  function isAge() { return G.some(function (g) { var v = visible(g) && valOf(g); return v && v.age; }); }
  function hash(str) { var h = 5381; for (var i = 0; i < str.length; i++) h = ((h << 5) + h + str.charCodeAt(i)) | 0; return (h >>> 0).toString(36); }
  function purchaseLabel() { var pl = planObj(); return isSub() ? 'Subscription · ' + pl.months + ' months' : 'One-time'; }
  function stars(r) { var n = Math.round(r), s = ''; for (var i = 0; i < 5; i++) s += i < n ? '★' : '☆'; return '<span class="stars" role="img" aria-label="' + r + ' out of 5 stars">' + s + '</span>'; }
  var now = new Date(), cut = new Date(now.getFullYear(), now.getMonth(), 20, 23, 59, 59);
  if (now > cut) cut = new Date(now.getFullYear(), now.getMonth() + 1, 20, 23, 59, 59);
  var ship = new Date(cut.getFullYear(), cut.getMonth(), 28);
  function sd(d) { return d.toLocaleDateString('en-AU', { weekday: 'short', day: 'numeric', month: 'short' }); }

  /* ---------- book look: sprayed edges kept as the edition preview ---------- */
  var STY = {
    romance: { cover: '#F29AB6', e1: '#B3264B', e2: '#F29AB6', n: 'cherry and pink' },
    'dark-romance': { cover: '#2B1B2A', dark: 1, e1: '#B3264B', e2: '#C9A227', n: 'cherry and gold' },
    romantasy: { cover: '#B8A4E3', e1: '#F29AB6', e2: '#B8A4E3', n: 'pink and lilac' },
    mystery: { cover: '#A9C9A4', e1: '#2B1B2A', e2: '#5E4A5C', n: 'ink and plum' },
    cozy: { cover: '#F6B98A', e1: '#F6B98A', e2: '#F29AB6', n: 'peach and pink' },
    fiction: { cover: '#F29AB6', e1: '#B8A4E3', e2: '#F29AB6', n: 'lilac and pink' },
    historical: { cover: '#B3264B', dark: 1, e1: '#C9A227', e2: '#F6B98A', n: 'gold and peach' },
    horror: { cover: '#2B1B2A', dark: 1, e1: '#B3264B', e2: '#2B1B2A', n: 'cherry and ink' },
    'non-fiction': { cover: '#A9C9A4', e1: '#2B1B2A', e2: '#A9C9A4', n: 'ink and sage' },
    'personal-development': { cover: '#F6B98A', e1: '#B8A4E3', e2: '#F6B98A', n: 'lilac and peach' },
    'true-crime': { cover: '#2B1B2A', dark: 1, e1: '#C9A227', e2: '#B3264B', n: 'gold and cherry' },
    surprise: { cover: '#B8A4E3', e1: '#A9C9A4', e2: '#B8A4E3', n: 'sage and lilac' }
  };
  var RIB = { 'hot-choc': '#B3264B', 'black-coffee': '#2B1B2A', 'flavoured-coffee': '#F6B98A', tea: '#A9C9A4', surprise: '#C9A227' };
  function look() {
    var st = STY[sel.v.genre] || STY.surprise;
    var c = { cover: st.cover, dark: st.dark, e1: st.e1, e2: st.e2, title: name, sub: valLabel('genre') || 'Bookish Bundle', depth: 40, hard: 1, spray: 1, foil: !!st.dark, rib: RIB[sel.v.drink] || '#B3264B' };
    c.cap = 'Special edition look, edges sprayed ' + st.n + '. Not to scale.';
    return c;
  }

  /* ---------- markup ---------- */
  function chip(g, v) {
    var rid = 'f_' + g.key + '_' + String(v.id).replace(/\W/g, '_'), t = 'radio';
    return '<span class="chip" style="--c:' + SP.pal(collIdx + 1).c + '"><input type="' + t + '" id="' + rid + '" name="g_' + g.key + '" value="' + esc(v.id) + '" data-key="' + g.key + '"><label for="' + rid + '">' + esc(v.label) + '</label></span>';
  }
  function groupHTML(g) {
    var leg = '<legend>' + esc(g.label) + (g.required ? '<i aria-hidden="true"> *</i>' : '') + (g.note ? '<small>' + esc(g.note) + '</small>' : '') + '</legend>';
    return '<fieldset class="opt" id="g_' + g.key + '" data-key="' + g.key + '">' + leg +
      '<div class="chips">' + g.values.map(function (v) { return chip(g, v); }).join('') + '</div>' +
      '<div class="age" id="age_' + g.key + '" hidden>18+. You\'ll confirm your age at checkout.</div><div class="err" id="err_' + g.key + '" role="alert"></div></fieldset>';
  }
  function acc(id, title, inner) {
    return '<details class="acc" id="acc_' + id + '"><summary><span>' + title + '</span><b class="cnt" id="cnt_' + id + '"></b></summary><div class="acc-in">' + inner + '</div></details>';
  }
  var addonHTML = addons.length ? acc('extras', 'Add-ons', '<div class="xrows">' + addons.map(function (e) {
    return '<label class="xrow" for="x_' + e.id + '"><input type="checkbox" id="x_' + e.id + '" data-extra="' + esc(e.id) + '"><span><b>' + esc(e.label) + '</b><small>' + esc(EXTRA_NOTE[e.id] || '') + '</small></span><em>+A$' + e.price + '</em></label>';
  }).join('') + '</div>' + (addons.some(function (e) { return e.reveals === 'giftMessage'; }) ? '<div class="gfield" id="gwWrap" hidden><label for="gwMsg">Gift message</label><textarea id="gwMsg" maxlength="240"></textarea></div>' : '')) : '';
  var planHTML = '<fieldset class="opt buyhow" id="g_mode"><legend>How would you like it?</legend><div class="plans">' +
    '<label class="plan"><input type="radio" name="mode" value="one-time" checked><span><b>One-time purchase<small id="otNote"></small></b></span></label>' +
    (plans.length ? '<label class="plan"><input type="radio" name="mode" value="sub"><span><b>Subscribe &amp; save<small id="subNote"></small></b></span></label>' : '') + '</div>' +
    (plans.length ? '<div class="subbox" id="subBox" hidden><label for="subSel">Length</label><select id="subSel">' + plans.map(function (pl) { return '<option value="' + esc(pl.id) + '">' + esc(pl.label) + '</option>'; }).join('') + '</select><p class="hint" id="p3" hidden>Pay in 3 available at checkout</p><p class="hint">' + esc(SUB.note || '') + '</p></div>' : '') + '</fieldset>';
  var galleryHTML = '<div class="gal"><div class="gal-main" id="galMain" tabindex="0" aria-label="Product photos, swipe or use arrow keys">' + P.images.slice(0, 4).map(function (src, i) { return '<img src="' + esc(src) + '" alt="' + esc(name) + ', photo ' + (i + 1) + '" width="900" height="900"' + (i ? ' loading="lazy"' : '') + '>'; }).join('') + '</div>' +
    '<div class="gal-th" id="galTh">' + P.images.slice(0, 4).map(function (src, i) { return '<button type="button" data-i="' + i + '" aria-label="Show photo ' + (i + 1) + '"' + (i ? '' : ' aria-current="true"') + '><img src="' + esc(src) + '" alt="" width="120" height="120"></button>'; }).join('') + '</div>' +
    '<div class="edition"><div class="ed-t"><h2>See your edition</h2><button type="button" class="turn" id="turn" aria-pressed="false">Turn the book</button></div><div class="ed-b">' + SP.bookHTML('sm') + '<p class="cap" id="cap" aria-live="polite"></p></div></div></div>';
  var line = stripE(P.short) + ' Choose your genre, your drink and a size if this bundle has apparel. One-time, or subscribe for 3, 6 or 12 months. Order by ' + sd(cut) + ', posts ' + sd(ship) + '.';
  var revs = (S.reviews || []).filter(function (r) { return r.productId === P.id; });
  (S.reviews || []).forEach(function (r) { if (revs.length < 3 && revs.indexOf(r) < 0) revs.push(r); });
  function pname(id) { var x = prods.filter(function (p) { return p.id === id; })[0]; return x ? clean(x.name) : ''; }
  var FAQ = [
    ['What is in this bundle?', (P.includes || []).map(stripE).join(', ') + '.'],
    ['Can I choose the book?', 'You choose the genre, plus a spice level if you like romance, and we pick the title so it stays a surprise. Choose Surprise me and we pick something we think you will love.'],
    ['Can I buy it as a one-off or a subscription?', 'Both. Buy the bundle once, or choose Subscribe & save for 3, 6 or 12 months. Subscriptions save 5 to 15% (postage applies to every box), and bring a new book and drink each month in this bundle\'s style.'],
    ['Can I skip or cancel?', 'Yes. Skip or cancel before the 20th from your account, and it applies to the next month\'s box. A paid term runs to its last box.'],
    ['How long does delivery take?', 'We post on the 28th. Australia Post takes 2 to 6 business days depending on where you live.'],
    ['Is it a good gift?', 'Yes. Add gift wrap and a note, and choose a one-off or a 3, 6 or 12 month subscription.']
  ];
  var inside = '<ul class="inside-list" aria-label="What\'s inside">' + (P.includes || P.inside || []).map(function (x) { return '<li>' + esc(stripE(x)) + '</li>'; }).join('') + '</ul>';

  root.innerHTML = '<div class="pd">' + galleryHTML +
    '<div class="pd-info"><p class="pd-sub">' + esc(coll ? coll.name : 'Bookish Bundles') + (season ? ' · ' + esc(season.name) : '') + '</p><h1>' + esc(name) + '</h1>' +
    '<p class="pd-rate">' + stars(P.rating) + ' <a href="#reviews">' + P.rating + ' (' + P.reviews + ' reviews)</a></p>' +
    '<div class="pd-price"><strong id="price"></strong><small id="priceNote"></small></div>' +
    '<p class="pd-short">' + esc(line) + '</p>' +
    '<form id="form" novalidate><p class="req-note"><i>*</i> required</p>' + G.map(groupHTML).join('') + addonHTML + planHTML +
    '<p class="consent" id="consent" hidden></p>' +
    '<div class="total" aria-live="polite"><div class="tot-l"><span>Total</span> <strong id="tot"></strong></div><small id="brk"></small><small id="apay"></small></div>' +
    '<div class="buy"><div class="qty" id="qtyBox" role="group" aria-label="Quantity"><button type="button" id="qm" aria-label="Fewer">&minus;</button><output id="qv" aria-live="polite">1</output><button type="button" id="qp" aria-label="More">+</button></div><button type="submit" class="btn big" id="add">Add to cart</button></div>' +
    '<p class="trust">Skip or cancel before the 20th on subscriptions &middot; Ships from Australia &middot; Secure checkout</p></form>' +
    '<div class="shelved" id="done" hidden role="status"></div></div></div>' +
    '<section class="pd-below" aria-labelledby="inH"><div class="pd-cols"><div><h2 id="inH">What\'s inside</h2>' + inside + '</div><div><h2>About this one</h2><div class="about">' + stripE_html(P.description) + '</div></div></div></section>' +
    '<section class="pd-below" aria-labelledby="hwH"><h2 id="hwH">How it works</h2><ol class="steps"><li><b>Choose your genre and drink.</b> Add a size if the bundle has apparel, and any add-ons.</li><li><b>Pick one-time or Subscribe &amp; save.</b> 3 months saves 5%, 6 saves 10%, 12 saves 15%.</li><li><b>We pick the book and post it.</b> Subscriptions send a new book and drink each month in the same bundle style.</li></ol></section>' +
    '<section class="pd-below" aria-labelledby="dlH"><h2 id="dlH">Delivery &amp; postage</h2><dl class="dl"><dt>One-time purchase</dt><dd>A$9.95 metro, A$12.95 regional.</dd><dt>3, 6 or 12 months</dt><dd>Postage applies to every box, from A$9.95 per box.</dd><dt>When</dt><dd>Bundles post on the 28th. Australia Post takes 2 to 6 business days.</dd></dl></section>' +
    '<section class="pd-below" id="reviews" aria-labelledby="rvH"><h2 id="rvH">Reviews</h2>' + revs.slice(0, 3).map(function (r) {
      return '<article class="note"><cite>' + esc(pname(r.productId) || name) + '</cite><div>' + stars(r.rating) + '<p>' + esc(r.text) + '</p><small>' + esc(r.name) + ', ' + esc(r.place) + '</small></div></article>';
    }).join('') + '</section>' +
    '<section class="pd-below" aria-labelledby="fqH"><h2 id="fqH">Questions</h2><div class="faq">' + FAQ.map(function (f) { return '<details><summary>' + esc(f[0]) + '</summary><p>' + esc(f[1]) + '</p></details>'; }).join('') + '</div></section>' +
    '<div class="sbar" id="sbar" aria-hidden="true"><div><span>Total</span> <strong id="sbTot"></strong></div><button type="button" class="btn" id="sbAdd" tabindex="-1">Add to cart</button></div>';
  function stripE_html(h) { return String(h).replace(/[\u{1F000}-\u{1FFFF}☀-➿️‍]/gu, '').replace(/ {2,}/g, ' ').replace(/ ([.,!?])/g, '$1'); }

  var form = document.getElementById('form'), bookEl = root.querySelector('.book');

  /* ---------- gallery ---------- */
  var gm = document.getElementById('galMain'), gth = document.getElementById('galTh');
  function goto(i) { gm.scrollTo({ left: gm.clientWidth * i, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); }
  gth.addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) goto(+b.getAttribute('data-i')); });
  gm.addEventListener('keydown', function (e) { var i = Math.round(gm.scrollLeft / gm.clientWidth); if (e.key === 'ArrowRight') { goto(i + 1); e.preventDefault(); } if (e.key === 'ArrowLeft') { goto(i - 1); e.preventDefault(); } });
  gm.addEventListener('scroll', function () {
    var i = Math.round(gm.scrollLeft / gm.clientWidth);
    Array.prototype.forEach.call(gth.children, function (b, n) { if (n === i) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
  }, { passive: true });

  /* ---------- live update ---------- */
  function update() {
    clearHidden();
    G.forEach(function (g) {
      var el = document.getElementById('g_' + g.key), vis = visible(g); el.hidden = !vis;
      if (!vis) Array.prototype.forEach.call(el.querySelectorAll('input'), function (i) { i.checked = false; });
      var v = valOf(g), ag = document.getElementById('age_' + g.key); ag.hidden = !(vis && v && v.age);
    });
    var isS = isSub(), pl = planObj(), xs = addonsSum();
    document.getElementById('otNote').textContent = m(r2(P.price + xs)) + ', postage from A$9.95';
    if (plans.length) {
      var best = plans.reduce(function (lo, p) { var v = r2(P.price * (1 - p.save) + xs); return lo && lo < v ? lo : v; }, 0);
      document.getElementById('subNote').textContent = 'from ' + m(best) + ' a box + postage';
      Array.prototype.forEach.call(document.getElementById('subSel').options, function (o) {
        var p = plans.filter(function (x) { return x.id === o.value; })[0];
        if (!p) return;
        var total = r2((P.price * (1 - p.save) + xs) * p.months);
        o.textContent = p.label + ': save ' + Math.round(p.save * 100) + '% · ' + m(total);
      });
    }
    var total = totalPrice();
    document.getElementById('price').textContent = m(P.price);
    document.getElementById('priceNote').textContent = isS ? 'for ' + pl.months + ' months, GST included' : 'GST included';
    document.getElementById('tot').textContent = m(total);
    document.getElementById('sbTot').textContent = m(total);
    var brk;
    if (isS) {
      brk = pl.label + ' × ' + m(boxPrice()) + ' a box' + (xs ? ' + add-ons ' + m(xs) + ' × ' + pl.months : '') + ' · + postage per box';
    } else {
      brk = 'Bundle ' + m(P.price) + (xs ? ' + add-ons ' + m(xs) : '') + (sel.qty > 1 ? ' × ' + sel.qty : '') + ' · postage from A$9.95';
    }
    document.getElementById('brk').textContent = brk;
    var ap = document.getElementById('apay'); ap.hidden = isS; ap.textContent = 'or 4 interest-free payments of ' + m(total / 4) + ' with Afterpay';
    var p3 = document.getElementById('p3'); if (p3) p3.hidden = !(isS && SUB.payInThree);
    if (isS) sel.qty = 1;
    document.getElementById('qtyBox').hidden = isS;
    document.getElementById('qv').textContent = sel.qty;
    document.getElementById('qm').disabled = sel.qty <= 1;
    document.getElementById('qp').disabled = sel.qty >= 99;
    var cons = document.getElementById('consent');
    cons.hidden = !isS;
    if (isS) cons.textContent = 'One payment of ' + m(total) + ' covers ' + pl.months + ' monthly bundles, then ends. ' + (SUB.note || '');
    var xc = document.getElementById('cnt_extras'); if (xc) xc.textContent = xs ? '+' + m(xs) : '';
    var gw = document.getElementById('gwWrap'); if (gw) gw.hidden = !sel.extras['gift-wrap'];
    var c = look();
    SP.setBook(root.querySelector('.scene'), c);
    document.getElementById('cap').textContent = c.cap;
  }
  form.addEventListener('change', function (e) {
    var t = e.target, key = t.getAttribute('data-key');
    if (t.name === 'mode') {
      sel.purchase = t.value;
      var sb = document.getElementById('subBox'); if (sb) sb.hidden = t.value !== 'sub';
    }
    else if (t.id === 'subSel') { sel.plan = t.value; }
    else if (t.hasAttribute('data-extra')) sel.extras[t.getAttribute('data-extra')] = t.checked;
    else if (key) {
      var g = gOf(key);
      if (g && g.type === 'radio') {
        sel.v[key] = t.value;
        var er = document.getElementById('err_' + key); if (er) er.textContent = '';
        var ge = document.getElementById('g_' + key); if (ge) ge.classList.remove('bad');
      }
    }
    update();
  });
  var gwMsg = document.getElementById('gwMsg');
  if (gwMsg) gwMsg.addEventListener('input', function () {});
  document.getElementById('qm').addEventListener('click', function () { sel.qty = Math.max(1, sel.qty - 1); update(); });
  document.getElementById('qp').addEventListener('click', function () { sel.qty = Math.min(99, sel.qty + 1); update(); });
  document.getElementById('turn').addEventListener('click', function () {
    var on = bookEl.classList.toggle('turned'); this.setAttribute('aria-pressed', on); this.textContent = on ? 'Turn it back' : 'Turn the book';
  });

  /* ---------- add to cart ---------- */
  function validate() {
    var first = null;
    G.forEach(function (g) {
      var el = document.getElementById('g_' + g.key), er = document.getElementById('err_' + g.key);
      if (visible(g) && g.required && !sel.v[g.key]) { er.textContent = 'Choose one for "' + g.label + '".'; el.classList.add('bad'); if (!first) first = el; }
      else { er.textContent = ''; el.classList.remove('bad'); }
    });
    if (first) {
      first.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'center' });
      var i = first.querySelector('input'); if (i) i.focus({ preventScroll: true });
      showToast('Pick your options first', 'error'); return false;
    }
    return true;
  }
  function buildItem() {
    var ids = {}, labels = {};
    G.forEach(function (g) {
      if (!visible(g)) return;
      var x = sel.v[g.key]; if (x == null || x === '') return;
      var v = valOf(g); ids[g.key] = x; labels[g.short] = v ? v.label : x;
    });
    var gw = document.getElementById('gwMsg');
    if (sel.extras['gift-wrap'] && gw && gw.value.trim()) { ids.giftMessage = gw.value.trim(); labels['Gift message'] = gw.value.trim(); }
    var ex = addons.filter(function (e) { return sel.extras[e.id]; }), isS = isSub(), pl = planObj();
    var meta = { options: ids, optionLabels: labels, extras: ex.map(function (e) { return e.id; }), extraLabels: ex.map(function (e) { return e.label; }),
      purchase: isS ? pl.id : 'one-time', purchaseLabel: purchaseLabel(), planType: isS ? 'prepaid' : 'one-off',
      payInThree: !!(isS && SUB.payInThree), ageRestricted: isAge() };
    if (isS) { meta.months = pl.months; meta.perBox = boxPrice(); }
    return { id: P.id + '|' + hash(JSON.stringify([ids, meta.extras, meta.purchase])), kind: 'product', productId: P.id, name: name, price: totalPrice(), qty: sel.qty, image: P.images[0], meta: meta };
  }
  function submitCart() {
    if (P.soldOut) { showToast('Sorry, this one is sold out', 'error'); return; }
    if (!validate()) return;
    var it = buildItem(); Cart.add(it);
    var c = look(), d = document.getElementById('done');
    var opts = Object.keys(it.meta.optionLabels).filter(function (k) { return k !== 'Gift message'; }).map(function (k) { return esc(it.meta.optionLabels[k]); }).join(' · ');
    d.hidden = false;
    d.innerHTML = '<div class="mini" style="--c:' + c.cover + '"' + (c.dark ? ' data-dark' : '') + ' aria-hidden="true">' + esc(name) + '</div><div><h2 tabindex="-1" id="doneH">On your shelf</h2><p><strong>' + esc(name) + '</strong>, ' + esc(it.meta.purchaseLabel) + ', qty ' + it.qty + ', ' + formatAUD(it.price * it.qty) + '.</p>' + (opts ? '<p style="color:var(--muted);font-size:15px">' + opts + '</p>' : '') +
      '<div class="acts"><a class="btn" href="designs/c-spines/cart.html">View cart</a><a class="btn alt" href="designs/c-spines/checkout.html">Checkout</a></div></div>';
    d.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'center' });
    document.getElementById('doneH').focus({ preventScroll: true });
  }
  form.addEventListener('submit', function (e) { e.preventDefault(); submitCart(); });
  document.getElementById('sbAdd').addEventListener('click', submitCart);

  /* ---------- sticky mobile bar ---------- */
  var sbar = document.getElementById('sbar');
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (en) {
      var on = !en[0].isIntersecting; sbar.classList.toggle('on', on); document.body.classList.toggle('has-bar', on);
      sbar.setAttribute('aria-hidden', on ? 'false' : 'true'); document.getElementById('sbAdd').tabIndex = on ? 0 : -1;
    }).observe(document.getElementById('add'));
  }

  /* ---------- next on the shelf ---------- */
  var rel = (P.related || []).map(function (r) { return prods.filter(function (x) { return x.id === r; })[0]; }).filter(Boolean);
  prods.forEach(function (x) { if (rel.length < 7 && x.id !== P.id && rel.indexOf(x) < 0) rel.push(x); });
  document.getElementById('nextList').innerHTML = rel.slice(0, 7).map(function (x, i) {
    var p = SP.pal(i + 2);
    return '<li><a class="nx" href="designs/c-spines/product.html?id=' + encodeURIComponent(x.id) + '" style="--c:' + p.c + ';--h:' + (150 + (i * 23) % 70) + 'px"' + (p.dark ? ' data-dark' : '') + '>' + esc(clean(x.name)) + '</a></li>';
  }).join('');
  document.getElementById('nextSec').hidden = !rel.length;
  update();
})();
