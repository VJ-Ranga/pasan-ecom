/* Margins: product page */
(function () {
  'use strict';
  var S = window.SITE || {}, M = window.MG, esc = M.esc, strip = M.strip, D = M.D;
  var root = document.getElementById('pdRoot');
  var id = new URLSearchParams(location.search).get('id') || 'book-brew-box';
  var P = (S.products || []).filter(function (p) { return p.id === id; })[0];

  if (!P) {
    document.title = 'Page missing | Chapter & Cup';
    root.innerHTML = '<div class="leaf"><div class="margin"><p class="note n-tilt-l">torn out,<br>sorry</p></div><div class="text"><h1 class="display">That page isn\'t in this book</h1><p class="lede">Try the <a href="' + D + 'index.html#shelf">shop</a>.</p></div></div>';
    return;
  }

  var name = strip(P.name);
  document.title = name + ' | Chapter & Cup';
  var sets = S.optionSets || {};
  var research = P.collection === 'book-brew' || P.collection === 'blind-date';
  var sub = P.subscription, prepaid = (sub && sub.prepaid) || [];
  var planIds = [];
  if (sub && sub.rolling) planIds.push('rolling');
  prepaid.forEach(function (p) { planIds.push(p.id); });
  var sel = { opt: {}, extras: {}, purchase: 'one-time', mode: 'one-time', plan: planIds[0], qty: 1, giftName: '', giftNote: '', giftDate: '' };
  var hasStyle = P.options.indexOf('style') > -1, hasDrink = P.options.indexOf('drink') > -1;
  var ROMANCE = ['romance', 'dark-romance', 'romantasy'];
  var rates = (S.shipping && S.shipping.rates) || { standardMetro: 9.95 };
  var dts = M.d || {};
  var canGift = research || !!sub;

  /* ---------- option groups ---------- */
  function showFn(si) { return function () { return !si || Object.keys(si).every(function (k) { return si[k].indexOf(sel.opt[k]) > -1; }); }; }
  var groups = []; /* variants: required, always visible */
  P.options.forEach(function (k) {
    var s = sets[k]; if (!s || (research && k === 'spice')) return;
    groups.push({ key: k, label: strip(s.label), short: s.short || strip(s.label), type: 'radio', req: true, zone: 'var', note: strip(s.note || ''), show: showFn(s.showIf),
      values: s.values.map(function (v) { return { id: v.id, label: strip(v.label), price: v.price, age: !!v.ageRestricted }; }) });
  });
  if (research) {
    groups.push({ key: 'format', label: 'Book format', short: 'Format', type: 'radio', req: true, zone: 'var', def: 'paperback',
      values: [{ id: 'paperback', label: 'Paperback' }, { id: 'hardcover', label: 'Hardcover', add: 6 }, { id: 'special', label: 'Special edition, sprayed edges', add: 12 }] });
    var dk = function () { return sel.opt.drink; };
    groups.push({ key: 'tropes', label: 'Favourite tropes', short: 'Tropes', type: 'check', max: 3, zone: 'per', note: 'up to 3', hint: 'The kind of story you love, e.g. enemies to lovers.', show: function () { return !hasStyle || sel.opt.style !== 'mystery'; },
      values: ['Enemies to lovers', 'Slow burn', 'Found family', 'Grumpy / sunshine', 'Fake dating', 'Second chance', 'Forced proximity', 'Small town', 'Morally grey', 'Why choose'].map(function (t) { return { id: t.toLowerCase().replace(/[^a-z]+/g, '-'), label: t }; }) });
    groups.push({ key: 'spice', label: 'Spice level', short: 'Spice', type: 'radio', zone: 'per', note: 'romance only', hint: 'Closed door is a real answer. Nobody is judging.',
      show: function () { return (!hasStyle) || ROMANCE.indexOf(sel.opt.style) > -1; },
      values: [{ id: 'closed', label: 'Closed door' }, { id: '1', label: '1 Kisses only' }, { id: '2', label: '2 Some heat' }, { id: '3', label: '3 Open door' }, { id: '4', label: '4 Very open', age: true }, { id: '5', label: '5 No brakes', age: true }] });
    if (hasDrink) {
      groups.push({ key: 'sweet', label: 'How sweet do you take it', short: 'Sweetness', type: 'radio', zone: 'per', show: function () { return ['hot-choc', 'flavoured-coffee', 'tea'].indexOf(dk()) > -1; },
        values: [{ id: 'sweet', label: 'Sweet' }, { id: 'medium', label: 'Medium' }, { id: 'unsweet', label: 'Not sweet' }] });
      groups.push({ key: 'leaf', label: 'Loose-leaf or bags', short: 'Tea format', type: 'radio', zone: 'per', show: function () { return dk() === 'tea'; },
        values: [{ id: 'loose', label: 'Loose-leaf' }, { id: 'bags', label: 'Tea bags' }] });
      groups.push({ key: 'caf', label: 'Caffeine', short: 'Caffeine', type: 'radio', zone: 'per', show: function () { return ['black-coffee', 'flavoured-coffee', 'tea'].indexOf(dk()) > -1; },
        values: [{ id: 'regular', label: 'Regular' }, { id: 'none', label: 'Caffeine-free, please' }] });
    }
    groups.push({ key: 'read', label: 'Books you have already read', short: 'Already read', type: 'area', zone: 'per', hint: 'So we do not send you a double.', ph: 'Paste your StoryGraph or Goodreads link, or type the titles you have read.' });
    groups.push({ key: 'warn', label: 'Content warnings to avoid', short: 'Content warnings to avoid', type: 'check', zone: 'per', note: 'tick any',
      values: ['On-page violence', 'Cheating', 'Death of a parent', 'Death of a child', 'Sexual assault', 'Self-harm', 'Animal harm', 'Pregnancy loss'].map(function (t) { return { id: t.toLowerCase().replace(/[^a-z]+/g, '-'), label: t }; }) });
  }
  groups.forEach(function (g) { if (!g.show) g.show = function () { return true; }; if (g.def) sel.opt[g.key] = g.def; });

  var EXD = { 'annotation-kit': 'Page tabs, 2 pens and 2 highlighters', candle: 'Small soy candle, burns about 20 hours', bookmark: 'Magnetic bookmark set', treat: 'Something sweet to go with the drink', giftwrap: 'Wrapped with ribbon and a tag', 'extra-drink': 'A second drink in the same style' };
  var extras = (P.extras || []).map(function (e) { return { id: e.id, label: strip(e.label), price: e.price, desc: EXD[e.id] || '' }; });
  if (research && !extras.some(function (e) { return e.id === 'annotation-kit'; })) extras.unshift({ id: 'annotation-kit', label: 'Annotation kit', price: 12, desc: EXD['annotation-kit'] });

  /* ---------- logic ---------- */
  function r2(n) { return Math.round(n * 100) / 100; }
  function fmt(n) { return formatAUD(n); }
  function vis(g) { return g.show(); }
  function val(g) { var v = sel.opt[g.key]; return g.type === 'radio' && v ? g.values.filter(function (x) { return x.id === v; })[0] : null; }
  function clearHidden() { groups.forEach(function (g) { if (!vis(g) && sel.opt[g.key] != null && !g.def) delete sel.opt[g.key]; }); }
  function basePrice() { var p = P.price; groups.forEach(function (g) { var v = vis(g) && val(g); if (v && v.price) p = v.price; }); return p; }
  function addSum() { var n = 0; groups.forEach(function (g) { var v = vis(g) && val(g); if (v && v.add) n += v.add; }); return n; }
  function extrasSum() { return extras.reduce(function (n, e) { return n + (sel.extras[e.id] ? e.price : 0); }, 0); }
  function planOf(pid) { return prepaid.filter(function (p) { return p.id === pid; })[0]; }
  function plan() { return planOf(sel.purchase); }
  function kind() { return sel.purchase === 'one-time' ? 'one-off' : (sel.purchase === 'rolling' ? 'rolling' : 'prepaid'); }
  function unitFor(pid) {
    if (pid === 'one-time') return r2(basePrice() + addSum() + extrasSum());
    if (pid === 'rolling') return r2((basePrice() + addSum()) * (1 - sub.rolling.discountPct / 100)) + extrasSum();
    var pl = planOf(pid); return r2(pl.price + (extrasSum() + addSum()) * pl.months);
  }
  function perBox(pid) { var pl = planOf(pid); return pl ? unitFor(pid) / pl.months : unitFor(pid); }
  function unit() { return unitFor(sel.purchase); }
  function isAge() { return !!P.ageRestricted || groups.some(function (g) { var v = vis(g) && val(g); return v && v.age; }); }
  function hash(s) { var h = 5381; for (var i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return (h >>> 0).toString(36); }
  function purchaseLabel() { var k = kind(); return k === 'rolling' ? 'Subscribe & save ' + sub.rolling.discountPct + '% (monthly)' : (k === 'prepaid' ? 'Prepaid ' + plan().months + ' months' : 'One-time purchase'); }
  function planText(pid) {
    var pl = planOf(pid);
    if (pid === 'rolling') return 'Monthly: ' + fmt(perBox(pid)) + ' a box, cancel anytime';
    return pl.months + ' months prepaid: ' + fmt(unitFor(pid)) + ' (' + fmt(r2(perBox(pid))) + ' a box)';
  }

  /* ---------- markup ---------- */
  var coll = (S.collections || []).filter(function (c) { return c.id === P.collection; })[0];
  function reqMark(g) { return g.req ? ' <span class="req" aria-hidden="true">*</span><span class="sr-only">(required)</span>' : ''; }
  function groupHTML(g) {
    var id0 = 'g_' + g.key, inner;
    if (g.type === 'area') {
      inner = '<textarea id="f_' + g.key + '" class="field" rows="3" maxlength="400" placeholder="' + esc(g.ph) + '" data-area="' + g.key + '" aria-labelledby="lg_' + g.key + '"></textarea>';
    } else {
      inner = '<div class="tabrow">' + g.values.map(function (v, i) {
        var rid = 'o_' + g.key + '_' + v.id, t = g.type === 'radio' ? 'radio' : 'checkbox';
        return '<span class="pill c' + (i % 4) + '"><input type="' + t + '" id="' + rid + '" name="opt_' + g.key + '" value="' + esc(v.id) + '" data-key="' + g.key + '"' + (g.def === v.id ? ' checked' : '') + '><label for="' + rid + '">' + esc(v.label) + (v.add ? ' <small>+' + fmt(v.add) + '</small>' : '') + '</label></span>';
      }).join('') + '</div>';
    }
    return '<fieldset class="grp" id="' + id0 + '" data-key="' + g.key + '"><legend id="lg_' + g.key + '">' + esc(g.label) + reqMark(g) + (g.note ? ' <small>' + esc(g.note) + '</small>' : '') + '</legend>' +
      (g.hint ? '<p class="hint">' + esc(g.hint) + '</p>' : '') + inner + '<p class="err" id="err_' + g.key + '" role="alert"></p><p class="age" id="age_' + g.key + '" hidden>18+ item. You\'ll confirm your age at checkout.</p></fieldset>';
  }
  function acc(key, title, body) {
    return '<div class="acc" id="acc_' + key + '"><h2 class="acc-t"><button type="button" class="acc-h" aria-expanded="false" aria-controls="ap_' + key + '" id="ah_' + key + '"><span>' + title + '</span><span class="acc-c" id="cnt_' + key + '"></span><span class="acc-i" aria-hidden="true"></span></button></h2><div class="acc-p" id="ap_' + key + '" role="region" aria-labelledby="ah_' + key + '" hidden>' + body + '</div></div>';
  }
  function extrasHTML() {
    if (!extras.length) return '';
    return acc('extras', 'Add extras', '<ul class="xrows">' + extras.map(function (e) {
      return '<li><label class="xrow" for="x_' + e.id + '"><input type="checkbox" id="x_' + e.id + '" data-extra="' + esc(e.id) + '"><span class="xt"><b>' + esc(e.label) + '</b>' + (e.desc ? '<small>' + esc(e.desc) + '</small>' : '') + '</span><span class="xp">+' + fmt(e.price) + '</span></label></li>';
    }).join('') + '</ul>');
  }
  function giftHTML() {
    if (!canGift) return '';
    return acc('gift', 'Make it a gift', '<label class="lbl" for="giftName">Recipient name</label><input type="text" id="giftName" class="field narrow" maxlength="60" autocomplete="off">' +
      '<label class="lbl" for="giftNote">Note to go in the box (handwritten by us, 200 characters)</label><textarea id="giftNote" class="field" rows="3" maxlength="200"></textarea>' +
      '<label class="lbl" for="giftDate">Post it on or after</label><input type="date" id="giftDate" class="field narrow">');
  }
  function purchaseHTML() {
    var one = '<label class="card"><input type="radio" name="mode" value="one-time" checked><span class="ct">One-time purchase<small>Pay once. Postage from ' + fmt(rates.standardMetro) + '.</small></span><span class="cp"><b data-p1></b></span></label>';
    if (!planIds.length) return '<fieldset class="grp purchase"><legend>How you\'d like it</legend><div class="cards">' + one + '</div></fieldset>';
    var subc = '<label class="card"><input type="radio" name="mode" value="sub"><span class="ct">Subscribe<small data-subfrom>Free postage. Skip, pause or cancel before the 20th.</small></span><span class="cp"><b data-p2></b></span></label>';
    return '<fieldset class="grp purchase"><legend>How you\'d like it</legend><div class="cards">' + one + subc + '</div>' +
      '<div class="plan" id="planBox" hidden><label class="lbl" for="plan">Choose your plan</label><select id="plan" class="field sel">' + planIds.map(function (p) { return '<option value="' + p + '"></option>'; }).join('') + '</select>' +
      '<p class="p3" id="p3" hidden>Pay in 3 available at checkout.</p></div></fieldset>';
  }

  var rev = M.reviews;
  var related = (P.related || []).map(function (rid) { return (S.products || []).filter(function (x) { return x.id === rid; })[0]; }).filter(Boolean).slice(0, 4);
  var showSteps = research || !!sub;
  var insideHTML;
  if (P.id === 'book-brew-box') {
    insideHTML = '<div class="receipt-wrap"><table class="receipt"><caption class="sr-only">What is in the box, with RRP value</caption><thead><tr><th scope="col">Item</th><th scope="col" class="r">RRP</th></tr></thead><tbody>' + M.receiptRows().body + '</tbody><tfoot>' + M.receiptRows().foot + '</tfoot></table></div>';
  } else {
    insideHTML = '<ul class="ticks">' + (P.inside || []).map(function (x) { return '<li><span class="tick" aria-hidden="true"></span>' + esc(strip(x)) + '</li>'; }).join('') + '</ul>';
  }
  var revs;
  if (research) revs = rev.map(function (r) { return [r[0], r[1], r[2]]; });
  else {
    revs = (S.reviews || []).filter(function (r) { return r.productId === P.id; }).concat((S.reviews || []).filter(function (r) { return r.productId !== P.id; })).slice(0, 3).map(function (r) { return [r.rating, esc(r.text), r.name + ', ' + r.place]; });
  }

  var plainLine = research ? esc(P.short) + ' Order by ' + esc(dts.cutShort || 'the 20th') + ', posts ' + esc(dts.shipShort || 'the 28th') + '.' : esc(P.short);
  if (P.id === 'book-brew-box') plainLine = 'One book chosen for you plus a hot drink and a small treat. Order by ' + esc(dts.cutShort || 'the 20th') + ', posts ' + esc(dts.shipShort || 'the 28th') + '.';
  var perSets = groups.filter(function (g) { return g.zone === 'per'; });

  root.innerHTML =
    '<nav class="crumb" aria-label="Breadcrumb"><a href="' + D + 'index.html#shelf">Shop</a> / ' + (coll ? esc(strip(coll.name)) + ' / ' : '') + '<span>' + esc(name) + '</span></nav>' +
    '<div class="pd-grid"><aside class="pd-side"><div class="gal"><figure class="photo"><span class="tape" aria-hidden="true"></span><div class="gal-track" id="galTrack" tabindex="0" aria-label="Photos of ' + esc(name) + ', swipe or use the thumbnails">' +
    P.images.map(function (src, i) { return '<img src="' + esc(src) + '" alt="' + esc(name) + ', photo ' + (i + 1) + ' of ' + P.images.length + '" width="600" height="600"' + (i ? ' loading="lazy"' : '') + '>'; }).join('') + '</div></figure>' +
    '<div class="gal-th" id="galTh">' + P.images.map(function (src, i) { return '<button type="button" data-i="' + i + '" aria-label="Show photo ' + (i + 1) + '"' + (i === 0 ? ' aria-current="true"' : '') + '><img src="' + esc(src) + '" alt="" width="80" height="80"></button>'; }).join('') + '</div></div></aside>' +
    '<div class="pd-main"><h1 class="display pd-title">' + esc(name) + '</h1>' +
    (P.rating ? '<p class="rate"><a href="' + D + 'product.html?id=' + encodeURIComponent(P.id) + '#reviews">' + M.stars(P.rating) + ' <span>' + P.rating + ' (' + P.reviews + ' reviews)</span></a></p>' : '') +
    '<p class="price-line"><span class="price">' + (P.id === 'gift-card' ? 'from ' : '') + fmt(P.price) + '</span> <span class="pnote">GST in' + (P.ageRestricted ? '. 18+' : '') + '</span></p>' +
    '<p class="plain-line">' + plainLine + '</p>' +
    '<form id="form" novalidate>' + groups.filter(function (g) { return g.zone === 'var'; }).map(groupHTML).join('') +
    (perSets.length ? acc('per', 'Personalise your box <small>optional</small>', perSets.map(groupHTML).join('')) : '') +
    extrasHTML() + giftHTML() + purchaseHTML() +
    '<div class="total" aria-live="polite"><p class="total-l">Total <b id="tot"></b><span id="totSfx"></span></p><p class="total-b" id="totB"></p><p class="after" id="after" hidden></p></div>' +
    '<p class="consent" id="consent" hidden></p>' +
    '<div class="buy"><div class="qty" id="qtyBox" role="group" aria-label="Quantity"><button type="button" id="qm" aria-label="Fewer">&minus;</button><output id="qv">1</output><button type="button" id="qp" aria-label="More">+</button></div><button type="submit" class="btn" id="add">Add to cart' + (research && dts.shipShort ? ' <small>posts ' + esc(dts.shipShort) + '</small>' : '') + '</button></div>' +
    '<p class="trust">Skip, pause or cancel any month before the 20th &middot; Ships from Australia &middot; Secure checkout</p></form>' +
    '<div id="slip" class="slip" role="status" tabindex="-1" hidden></div></div></div>' +
    '<div class="pd-below">' +
    '<section class="blk" aria-labelledby="inH"><h2 class="h-small" id="inH">What\'s inside</h2>' + insideHTML + '</section>' +
    (showSteps ? '<section class="blk" aria-labelledby="hwH"><h2 class="h-small" id="hwH">How it works</h2><ol class="steps">' +
      '<li class="c0"><span class="st">Step 1</span><h3>Choose your options</h3><p>Pick the book style and drink above, or tick "Surprise me".</p></li>' +
      '<li class="c1"><span class="st">Step 2</span><h3>We pick the book and pack it</h3><p>Chosen by hand, wrapped with a handwritten note.</p></li>' +
      '<li class="c2"><span class="st">Step 3</span><h3>It posts on the 28th</h3><p>Skip, pause or cancel any month before the 20th.</p></li></ol></section>' : '') +
    '<section class="blk" aria-labelledby="dlH"><h2 class="h-small" id="dlH">Delivery &amp; postage</h2>' + M.delivery + '</section>' +
    '<section class="blk" id="reviews" aria-labelledby="rvH"><h2 class="h-small" id="rvH">Reviews</h2><ul class="margins-list">' + revs.map(function (r) { return '<li><p class="rv-s">' + M.stars(r[0]) + '</p><p>' + r[1] + '</p><p class="who">' + esc(r[2]) + '</p></li>'; }).join('') + '</ul></section>' +
    '<section class="blk" aria-labelledby="fqH"><h2 class="h-small" id="fqH">Questions</h2><div class="faq">' + M.faqHTML() + '</div></section>' +
    (related.length ? '<section class="blk also" aria-labelledby="alH"><h2 class="h-small" id="alH">You may also like</h2><ul class="shop-grid">' + related.map(function (x, i) {
      return '<li class="sc c' + (i % 4) + '"><a href="' + D + 'product.html?id=' + encodeURIComponent(x.id) + '"><span class="sc-tab">' + esc(strip((S.collections || []).filter(function (c) { return c.id === x.collection; }).map(function (c) { return c.name; })[0] || 'Shop')) + '</span><img src="' + esc(x.images[0]) + '" alt="' + esc(strip(x.name)) + '" width="300" height="300" loading="lazy"><span class="sc-n">' + esc(strip(x.name)) + '</span><span class="sc-p">' + fmt(x.price) + '</span></a></li>';
    }).join('') + '</ul></section>' : '') + '</div>' +
    '<div class="sbar" id="sbar" aria-hidden="true"><p><span>Total</span> <b id="sbTot"></b></p><button type="button" class="btn" id="sbAdd" tabindex="-1">Add to cart</button></div>';

  var form = document.getElementById('form');
  var today = new Date(); today.setDate(today.getDate() + 1);
  var gd = document.getElementById('giftDate'); if (gd) gd.min = today.toISOString().slice(0, 10);

  /* ---------- accordions ---------- */
  function openAcc(key, on) {
    var b = document.getElementById('ah_' + key), p = document.getElementById('ap_' + key); if (!b) return;
    b.setAttribute('aria-expanded', on ? 'true' : 'false'); p.hidden = !on;
  }
  root.addEventListener('click', function (e) {
    var b = e.target.closest ? e.target.closest('.acc-h') : null; if (!b) return;
    openAcc(b.id.slice(3), b.getAttribute('aria-expanded') !== 'true');
  });
  if (location.hash === '#gift' && document.getElementById('acc_gift')) { openAcc('gift', true); setTimeout(function () { document.getElementById('acc_gift').scrollIntoView(); }, 50); }

  /* ---------- gallery ---------- */
  var track = document.getElementById('galTrack'), thumbs = document.getElementById('galTh');
  function setThumb(i) { Array.prototype.forEach.call(thumbs.children, function (b, j) { if (j === i) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); }); }
  thumbs.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    var i = +b.getAttribute('data-i'); track.scrollTo({ left: i * track.clientWidth, behavior: M.reduce ? 'auto' : 'smooth' }); setThumb(i);
  });
  track.addEventListener('scroll', function () { setThumb(Math.round(track.scrollLeft / Math.max(1, track.clientWidth))); }, { passive: true });
  track.addEventListener('keydown', function (e) {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    var i = Math.round(track.scrollLeft / track.clientWidth) + (e.key === 'ArrowRight' ? 1 : -1);
    i = Math.max(0, Math.min(P.images.length - 1, i)); track.scrollTo({ left: i * track.clientWidth, behavior: M.reduce ? 'auto' : 'smooth' }); e.preventDefault();
  });

  /* ---------- live update ---------- */
  function answered(g) { var v = sel.opt[g.key]; return g.type === 'check' ? !!(v && v.length) : !!(v && String(v).trim()); }
  function update() {
    clearHidden();
    groups.forEach(function (g) {
      var el = document.getElementById('g_' + g.key); if (!el) return;
      var v = vis(g); el.hidden = !v;
      if (!v) Array.prototype.forEach.call(el.querySelectorAll('input[type=radio],input[type=checkbox]'), function (i) { if (!g.def) i.checked = false; });
      var vv = val(g), ag = document.getElementById('age_' + g.key); ag.hidden = !(v && vv && vv.age);
    });
    sel.purchase = sel.mode === 'sub' ? sel.plan : 'one-time';
    var k = kind(), u = unit(), tot = r2(u * sel.qty);
    /* counts */
    var pc = document.getElementById('cnt_per');
    if (pc) { var n = perSets.filter(function (g) { return vis(g) && answered(g); }).length; pc.textContent = n ? n + ' added' : ''; }
    var xc = document.getElementById('cnt_extras');
    if (xc) { var xs = extrasSum(); xc.textContent = xs ? '+' + fmt(xs) : ''; }
    var gc = document.getElementById('cnt_gift');
    if (gc) gc.textContent = (sel.giftName.trim() || sel.giftNote.trim() || sel.giftDate) ? 'added' : '';
    /* purchase cards */
    var p1 = form.querySelector('[data-p1]'); if (p1) p1.textContent = fmt(unitFor('one-time'));
    if (planIds.length) {
      var best = Math.min.apply(null, planIds.map(perBox));
      form.querySelector('[data-p2]').textContent = 'from ' + fmt(r2(best)) + ' a box';
      var pbx = document.getElementById('planBox'); pbx.hidden = sel.mode !== 'sub';
      Array.prototype.forEach.call(document.getElementById('plan').options, function (o) { o.textContent = planText(o.value); });
      document.getElementById('plan').value = sel.plan;
      var p3 = document.getElementById('p3'); p3.hidden = !(P.payInThree && k === 'prepaid');
    }
    Array.prototype.forEach.call(form.querySelectorAll('.card'), function (c) { c.classList.toggle('on', c.querySelector('input').checked); });
    /* total + breakdown */
    var base = r2(basePrice() + addSum()), ex = extrasSum(), parts;
    if (k === 'one-off') parts = 'box ' + fmt(base) + (ex ? ' + extras ' + fmt(ex) : '') + (sel.qty > 1 ? ' × ' + sel.qty : '');
    else if (k === 'rolling') parts = 'box ' + fmt(r2(base * (1 - sub.rolling.discountPct / 100))) + (ex ? ' + extras ' + fmt(ex) : '') + ' a month, free postage';
    else { var pl = plan(); parts = pl.months + ' months prepaid ' + fmt(pl.price) + ((addSum() + ex) ? ' + ' + (addSum() ? 'format ' + fmt(addSum()) + (ex ? ' and ' : '') : '') + (ex ? 'extras ' + fmt(ex) : '') + ' × ' + pl.months + ' months' : '') + ', free postage'; }
    document.getElementById('tot').textContent = fmt(tot);
    document.getElementById('totSfx').textContent = k === 'rolling' ? ' a month' : '';
    document.getElementById('totB').textContent = parts;
    document.getElementById('sbTot').textContent = fmt(tot) + (k === 'rolling' ? ' a month' : '');
    var af = document.getElementById('after'); af.hidden = k === 'rolling' || tot < 8;
    if (!af.hidden) af.textContent = 'or 4 payments of ' + fmt(r2(tot / 4)) + ' with Afterpay';
    var lock = k !== 'one-off'; if (lock) sel.qty = 1;
    document.getElementById('qtyBox').hidden = lock;
    document.getElementById('qv').textContent = sel.qty;
    document.getElementById('qm').disabled = sel.qty <= 1;
    document.getElementById('qp').disabled = sel.qty >= 99;
    var c = document.getElementById('consent');
    if (k === 'rolling') { c.hidden = false; c.textContent = 'You\'re authorising ' + fmt(u) + ' a month, GST included, until you cancel.'; }
    else if (k === 'prepaid') { c.hidden = false; c.textContent = 'One payment of ' + fmt(u) + ' today covers ' + plan().months + ' boxes. It does not renew by itself.'; }
    else c.hidden = true;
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
    else if (t.name === 'mode') sel.mode = t.value;
    else if (t.id === 'plan') sel.plan = t.value;
    else if (t.id === 'giftDate') sel.giftDate = t.value;
    update();
  });
  form.addEventListener('input', function (e) {
    var t = e.target;
    if (t.hasAttribute('data-area')) sel.opt[t.getAttribute('data-area')] = t.value;
    else if (t.id === 'giftNote') sel.giftNote = t.value;
    else if (t.id === 'giftName') sel.giftName = t.value;
    else if (t.id === 'giftDate') sel.giftDate = t.value;
    update();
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
    var gift = !!(sel.giftName.trim() || sel.giftNote.trim() || sel.giftDate);
    if (gift) {
      if (sel.giftName.trim()) labels['Gift for'] = sel.giftName.trim();
      labels['Gift note'] = sel.giftNote.trim() || '(no note)';
      if (sel.giftDate) labels['Send date'] = sel.giftDate;
    }
    var k = kind();
    var meta = { options: ids, optionLabels: labels, extras: ex.map(function (e) { return e.id; }), extraLabels: ex.map(function (e) { return e.label; }),
      purchase: sel.purchase, purchaseLabel: purchaseLabel(), planType: k, payInThree: !!(P.payInThree && k === 'prepaid'), ageRestricted: isAge() };
    if (gift) meta.gift = { name: sel.giftName.trim(), note: sel.giftNote.trim(), sendDate: sel.giftDate };
    if (k === 'prepaid') meta.months = plan().months;
    return { id: P.id + '|' + hash(JSON.stringify([ids, meta.extras, sel.purchase, meta.gift || null])), kind: 'product', productId: P.id, name: name, price: unit(), qty: sel.qty, image: P.images[0], meta: meta };
  }
  function addToCart() {
    if (P.soldOut) { showToast('Sold out, sorry.', 'error'); return; }
    if (!validate()) return;
    var it = build(); Cart.add(it);
    var s = document.getElementById('slip'), ol = Object.keys(it.meta.optionLabels).map(function (k) { return '<li><b>' + esc(k) + '</b> ' + esc(it.meta.optionLabels[k]) + '</li>'; }).join('');
    s.hidden = false;
    s.innerHTML = '<p class="hand">Added to your cart.</p><p><span class="hl">' + esc(it.name) + '</span>, ' + esc(it.meta.purchaseLabel) + ', qty ' + it.qty + ', ' + fmt(it.price * it.qty) + '</p>' +
      (ol ? '<ul class="slip-l">' + ol + '</ul>' : '') + '<p class="slip-a"><a class="btn" href="cart.html">View cart</a> <a class="btn ghost" href="checkout.html">Checkout</a> <a class="lnk" href="' + D + 'index.html#shelf">Keep browsing</a></p>';
    s.focus(); s.scrollIntoView({ behavior: M.reduce ? 'auto' : 'smooth', block: 'nearest' });
  }
  form.addEventListener('submit', function (e) { e.preventDefault(); addToCart(); });
  document.getElementById('sbAdd').addEventListener('click', addToCart);

  /* ---------- sticky mobile bar ---------- */
  var sbar = document.getElementById('sbar'), addBtn = document.getElementById('add');
  function sbShow(on) { sbar.classList.toggle('show', on); sbar.setAttribute('aria-hidden', on ? 'false' : 'true'); document.getElementById('sbAdd').tabIndex = on ? 0 : -1; }
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (en) { sbShow(!en[0].isIntersecting); }, { threshold: 0 }).observe(addBtn);
  }

  update();
})();
