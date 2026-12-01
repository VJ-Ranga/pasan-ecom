/* Spines — product page */
(function () {
  'use strict';
  var S = window.SITE || {}, SP = window.SP, esc = SP.esc, clean = SP.clean;
  var root = document.getElementById('pdRoot');
  var qs = new URLSearchParams(location.search);
  var id = qs.get('id') || 'book-brew-box';
  var P = (S.products || []).filter(function (p) { return p.id === id; })[0];
  if (!P) {
    document.title = 'Not on the shelf | Chapter & Cup';
    root.innerHTML = '<div class="nf"><h1>Not on the shelf</h1><p style="margin-top:16px">We couldn\'t find that one. It may have sold out or moved.</p><a class="btn" href="designs/c-spines/shop.html">Back to the shelves</a></div>';
    return;
  }
  function stripE(s) { return String(s || '').replace(/[\u{1F000}-\u{1FFFF}☀-➿️‍]/gu, '').replace(/\s{2,}/g, ' ').trim(); }
  function r2(n) { return Math.round(n * 100) / 100; }
  var name = clean(P.name);
  var coll = (S.collections || []).filter(function (c) { return c.id === P.collection; })[0];
  var collIdx = (S.collections || []).indexOf(coll);
  document.title = name + ' | Chapter & Cup';
  document.getElementById('crumbP').textContent = name;
  if (coll) { var cc = document.getElementById('crumbC'); cc.textContent = coll.name; cc.href = SP.HOME + '?c=' + encodeURIComponent(coll.id) + '#range'; }

  var BOX = ['book-brew', 'blind-date'].indexOf(P.collection) > -1;
  var sets = S.optionSets || {};
  var sub = P.subscription, prepaid = (sub && sub.prepaid) || [];
  var ROM = ['romance', 'dark-romance', 'romantasy'];

  /* ---------- option groups ---------- */
  var TROPES = [['enemies-to-lovers', 'Enemies to lovers'], ['slow-burn', 'Slow burn'], ['found-family', 'Found family'], ['grumpy-sunshine', 'Grumpy / sunshine'], ['fake-dating', 'Fake dating'], ['second-chance', 'Second chance'], ['forced-proximity', 'Forced proximity'], ['small-town', 'Small town'], ['morally-grey', 'Morally grey'], ['why-choose', 'Why choose']];
  var CW = ['Death of a parent', 'Cheating', 'Sexual assault', 'On-page violence', 'Addiction', 'Pregnancy loss', 'Animal harm', 'Self-harm', 'Domestic abuse'];
  var sel = { v: {}, extras: {}, purchase: 'one-time', qty: 1 };

  function fromSet(key) {
    var s = sets[key]; if (!s) return null;
    var sf = s.showIf;
    return { key: key, label: clean(s.label), short: s.short || clean(s.label), type: 'radio', required: true, note: s.note,
      values: s.values.map(function (v) { return { id: v.id, label: clean(v.label), price: v.price, age: v.ageRestricted }; }),
      vis: sf ? function () { return Object.keys(sf).every(function (k) { return sf[k].indexOf(sel.v[k]) > -1; }); } : null };
  }
  function hasOpt(k) { return P.options.indexOf(k) > -1; }
  var G = [];
  function push(g) { if (g) G.push(g); }
  if (BOX) {
    var rest = P.options.filter(function (k) { return k !== 'spice' && k !== 'style'; });
    if (hasOpt('style')) push(fromSet('style'));
    push({ key: 'format', label: 'Book format', short: 'Format', type: 'radio', required: true, note: 'special editions subject to stock', values: [
      { id: 'paperback', label: 'Paperback' }, { id: 'hardcover', label: 'Hardcover', add: 6 }, { id: 'special', label: 'Special edition, sprayed edges', add: 12 }] });
    rest.forEach(function (k) { push(fromSet(k)); });
    push({ key: 'tropes', pers: 1, label: 'Favourite tropes', short: 'Tropes', type: 'check', max: 3, note: 'the kind of story you love, e.g. enemies to lovers. Pick up to 3.', values: TROPES.map(function (t) { return { id: t[0], label: t[1] }; }) });
    push({ key: 'heat', pers: 1, label: 'Spice level', short: 'Spice', type: 'radio', note: 'closed door, then 1 to 5', values: [
      { id: 'closed', label: 'Closed door' }, { id: '1', label: '1 Sweet' }, { id: '2', label: '2 Warm' }, { id: '3', label: '3 Steamy' }, { id: '4', label: '4 Hot', age: true }, { id: '5', label: '5 Very hot', age: true }],
      vis: function () { return hasOpt('style') ? ROM.indexOf(sel.v.style) > -1 : /spic|romance/.test(P.id); } });
    push({ key: 'read', pers: 1, label: 'Books already read', short: 'Already read', type: 'text', hint: 'Paste your StoryGraph or Goodreads link, or type a few titles. We won\'t send a repeat.' });
    push({ key: 'cw', pers: 1, label: 'Content warnings to avoid', short: 'Avoiding', type: 'check', note: 'optional', values: CW.map(function (c) { return { id: c, label: c }; }) });
    if (hasOpt('drink') || hasOpt('teaFlavour')) {
      push({ key: 'leaf', pers: 1, label: 'Loose-leaf or bags', short: 'Tea format', type: 'radio', note: 'tea only', values: [{ id: 'loose', label: 'Loose-leaf' }, { id: 'bags', label: 'Tea bags' }], vis: function () { return sel.v.drink === 'tea' || hasOpt('teaFlavour'); } });
      push({ key: 'how', pers: 1, label: 'How you take your drink', short: 'How you take it', type: 'radio', note: 'sweet or not, caffeine-free', values: [{ id: 'sweet', label: 'Sweet' }, { id: 'not-sweet', label: 'Not sweet' }, { id: 'decaf', label: 'No caffeine please' }] });
    }
  } else {
    P.options.forEach(function (k) { push(fromSet(k)); });
  }
  var extras = (P.extras || []).map(function (e) { return { id: e.id, label: clean(e.label), price: e.price }; });
  if (BOX && !extras.some(function (e) { return e.id === 'annotate'; })) extras.push({ id: 'annotate', label: 'Annotation kit: tabs, pen, highlighters', price: 12 });
  if (BOX) { var tp = qs.get('trope'); if (tp && TROPES.some(function (t) { return t[0] === tp; })) sel.v.tropes = [tp]; sel.v.format = 'paperback'; }

  function gOf(k) { return G.filter(function (g) { return g.key === k; })[0]; }
  function visible(g) { return !g.vis || g.vis(); }
  function valOf(g) { var x = sel.v[g.key]; return x && g.type === 'radio' ? g.values.filter(function (v) { return v.id === x; })[0] : null; }
  function clearHidden() { G.forEach(function (g) { if (!visible(g) && sel.v[g.key] != null) delete sel.v[g.key]; }); }
  function basePrice() { var p = P.price; G.forEach(function (g) { var v = visible(g) && valOf(g); if (v && v.price) p = v.price; }); return p; }
  function fmtAdd() { var g = gOf('format'), v = g && valOf(g); return v && v.add ? v.add : 0; }
  function extrasSum() { return extras.reduce(function (n, e) { return n + (sel.extras[e.id] ? e.price : 0); }, 0); }
  function plan() { return prepaid.filter(function (p) { return p.id === sel.purchase; })[0]; }
  function kind() { return sel.purchase === 'one-time' ? 'one-off' : (sel.purchase === 'rolling' ? 'rolling' : 'prepaid'); }
  function unitPrice() {
    var k = kind(), b = basePrice() + fmtAdd();
    if (k === 'rolling') return r2(b * (1 - sub.rolling.discountPct / 100) + extrasSum());
    if (k === 'prepaid') { var pl = plan(); return r2(pl.price + (extrasSum() + fmtAdd()) * pl.months); }
    return r2(b + extrasSum());
  }
  function isAge() { return !!P.ageRestricted || G.some(function (g) { var v = visible(g) && valOf(g); return v && v.age; }); }
  function hash(str) { var h = 5381; for (var i = 0; i < str.length; i++) h = ((h << 5) + h + str.charCodeAt(i)) | 0; return (h >>> 0).toString(36); }
  function purchaseLabel() { var k = kind(); return k === 'rolling' ? 'Subscribe & save ' + sub.rolling.discountPct + '% (monthly)' : (k === 'prepaid' ? 'Prepaid ' + plan().months + ' months' : 'One-time purchase'); }

  /* ---------- book look ---------- */
  var STY = {
    romance: { cover: '#F29AB6', e1: '#B3264B', e2: '#F29AB6', n: 'cherry and pink' },
    'dark-romance': { cover: '#2B1B2A', dark: 1, e1: '#B3264B', e2: '#C9A227', n: 'cherry and gold' },
    romantasy: { cover: '#B8A4E3', e1: '#F29AB6', e2: '#B8A4E3', n: 'pink and lilac' },
    mystery: { cover: '#A9C9A4', e1: '#2B1B2A', e2: '#5E4A5C', n: 'ink and plum' },
    cozy: { cover: '#F6B98A', e1: '#F6B98A', e2: '#F29AB6', n: 'peach and pink' },
    fiction: { cover: '#F29AB6', e1: '#B8A4E3', e2: '#F29AB6', n: 'lilac and pink' },
    historical: { cover: '#B3264B', dark: 1, e1: '#C9A227', e2: '#F6B98A', n: 'gold and peach' },
    surprise: { cover: '#B8A4E3', e1: '#A9C9A4', e2: '#B8A4E3', n: 'sage and lilac' }
  };
  var WRAP = { blush: { cover: '#F29AB6' }, lavender: { cover: '#B8A4E3' }, kraft: { cover: '#F6B98A' }, 'black-gold': { cover: '#2B1B2A', dark: 1, foil: 1 } };
  var RIB = { 'hot-choc': '#B3264B', 'black-coffee': '#2B1B2A', 'flavoured-coffee': '#F6B98A', tea: '#A9C9A4', surprise: '#C9A227' };
  function look() {
    var fm = BOX ? (sel.v.format || 'paperback') : 'paperback', st = STY[sel.v.style];
    var c = { cover: SP.pal(collIdx + 1).c, dark: SP.pal(collIdx + 1).dark, title: name, sub: BOX ? (st ? clean(valLabel('style')) : 'Book & brew') : (coll ? coll.name : ''), depth: 38, rib: RIB[sel.v.drink] || '#B3264B' };
    if (st) { c.cover = st.cover; c.dark = st.dark; }
    var w = WRAP[sel.v.wrap]; if (w) { c.cover = w.cover; c.dark = w.dark; c.foil = w.foil; }
    var ed = sel.v.edition;
    if (ed) { c.tex = ed; c.cover = /lavender/.test(P.id) ? '#B8A4E3' : '#F29AB6'; c.dark = 0; c.sub = 'Edition'; }
    var cap = '';
    if (fm === 'hardcover') { c.hard = 1; c.depth = 48; cap = 'Hardcover, plain page edges.'; }
    else if (fm === 'special') {
      var e = st || { e1: '#F29AB6', e2: '#B8A4E3', n: 'pink and lilac' };
      c.hard = 1; c.depth = 50; c.spray = 1; c.foil = 1; c.e1 = e.e1; c.e2 = e.e2;
      cap = 'Special edition, edges sprayed in ' + e.n + ', gold foil on the cover.';
    } else { cap = BOX ? 'Paperback, plain page edges.' : 'Not to scale. It arrives wrapped in tissue.'; }
    if (ed) cap = (ed === 'velvet' ? 'Velvet' : 'Linen') + ' cover. Not to scale.';
    c.cap = cap; return c;
  }
  function valLabel(k) { var g = gOf(k), v = g && valOf(g); return v ? v.label : ''; }

  /* ---------- helpers ---------- */
  function m(n) { n = r2(n); return 'A$' + (Math.abs(n * 100 % 100) < 0.001 ? n.toFixed(0) : n.toFixed(2)); }
  function stars(r) { var n = Math.round(r), s = ''; for (var i = 0; i < 5; i++) s += i < n ? '★' : '☆'; return '<span class="stars" role="img" aria-label="' + r + ' out of 5 stars">' + s + '</span>'; }
  var now = new Date(), cut = new Date(now.getFullYear(), now.getMonth(), 20, 23, 59, 59);
  if (now > cut) cut = new Date(now.getFullYear(), now.getMonth() + 1, 20, 23, 59, 59);
  var ship = new Date(cut.getFullYear(), cut.getMonth(), 28);
  function sd(d) { return d.toLocaleDateString('en-AU', { weekday: 'short', day: 'numeric', month: 'short' }); }
  var EXD = { candle: 'Hand-poured soy, smells like a bookshop', bookmark: 'Magnetic set, two designs', treat: 'A small sweet, packed to travel', giftwrap: 'Tissue, ribbon and a tag', 'extra-drink': 'A second tin or box of your drink', annotate: 'Tabs, a fine pen and two highlighters' };

  /* ---------- markup ---------- */
  function chip(g, v) {
    var rid = 'f_' + g.key + '_' + String(v.id).replace(/\W/g, '_'), t = g.type === 'check' ? 'checkbox' : 'radio';
    var add = v.add ? ' <em>+A$' + v.add + '</em>' : '';
    return '<span class="chip" style="--c:' + SP.pal(collIdx + 1).c + '"><input type="' + t + '" id="' + rid + '" name="g_' + g.key + '" value="' + esc(v.id) + '" data-key="' + g.key + '"><label for="' + rid + '">' + esc(v.label) + add + '</label></span>';
  }
  function groupHTML(g) {
    var leg = '<legend>' + esc(g.label) + (g.required ? '<i aria-hidden="true"> *</i>' : '') + (g.note ? '<small>' + esc(g.note) + '</small>' : '') + '</legend>';
    var body = g.type === 'text'
      ? '<textarea id="f_' + g.key + '" name="g_' + g.key + '" data-key="' + g.key + '" maxlength="500" aria-label="' + esc(g.label) + '"></textarea><p class="hint">' + esc(g.hint) + '</p>'
      : '<div class="chips">' + g.values.map(function (v) { return chip(g, v); }).join('') + '</div>';
    return '<fieldset class="opt" id="g_' + g.key + '" data-key="' + g.key + '">' + leg + body + '<div class="age" id="age_' + g.key + '" hidden>18+. You\'ll confirm your age at checkout.</div><div class="err" id="err_' + g.key + '" role="alert"></div></fieldset>';
  }
  function acc(id, title, inner) {
    return '<details class="acc" id="acc_' + id + '"><summary><span>' + title + '</span><b class="cnt" id="cnt_' + id + '"></b></summary><div class="acc-in">' + inner + '</div></details>';
  }
  var V = G.filter(function (g) { return !g.pers; }), PG = G.filter(function (g) { return g.pers; });
  var persHTML = PG.length ? acc('pers', 'Personalise your box (optional)', PG.map(groupHTML).join('')) : '';
  var extraHTML = extras.length ? acc('extras', 'Add extras', '<div class="xrows">' + extras.map(function (e) {
    return '<label class="xrow" for="x_' + e.id + '"><input type="checkbox" id="x_' + e.id + '" data-extra="' + esc(e.id) + '"><span><b>' + esc(e.label) + '</b><small>' + esc(EXD[e.id] || '') + '</small></span><em>+A$' + e.price + '</em></label>';
  }).join('') + '</div>') : '';
  var giftHTML = acc('gift', 'Make it a gift', '<div class="gfield"><label for="gf_name">Recipient name</label><input type="text" id="gf_name" maxlength="60" autocomplete="off"></div><div class="gfield"><label for="gf_note">Gift note</label><textarea id="gf_note" maxlength="240"></textarea></div><div class="gfield"><label for="gf_date">Send date</label><input type="date" id="gf_date"><p class="hint">We hold the box and post it for that date.</p></div>');
  var hasSub = !!sub && (sub.rolling || prepaid.length);
  var planHTML = '<fieldset class="opt buyhow" id="g_mode"><legend>How would you like it?</legend><div class="plans">' +
    '<label class="plan"><input type="radio" name="mode" value="one-time" checked><span><b>One-time purchase<small id="otNote"></small></b></span></label>' +
    (hasSub ? '<label class="plan"><input type="radio" name="mode" value="sub"><span><b>Subscribe<small id="subNote"></small></b></span></label>' : '') + '</div>' +
    (hasSub ? '<div class="subbox" id="subBox" hidden><label for="subSel">Choose a plan</label><select id="subSel">' +
      (sub.rolling ? '<option value="rolling"></option>' : '') + prepaid.map(function (pl) { return '<option value="' + pl.id + '"></option>'; }).join('') + '</select><p class="hint" id="p3" hidden>Pay in 3 available at checkout</p></div>' : '') + '</fieldset>';
  var galleryHTML = '<div class="gal"><div class="gal-main" id="galMain" tabindex="0" aria-label="Product photos, swipe or use arrow keys">' + P.images.slice(0, 4).map(function (src, i) { return '<img src="' + esc(src) + '" alt="' + esc(name) + ', photo ' + (i + 1) + '" width="900" height="900"' + (i ? ' loading="lazy"' : '') + '>'; }).join('') + '</div>' +
    '<div class="gal-th" id="galTh">' + P.images.slice(0, 4).map(function (src, i) { return '<button type="button" data-i="' + i + '" aria-label="Show photo ' + (i + 1) + '"' + (i ? '' : ' aria-current="true"') + '><img src="' + esc(src) + '" alt="" width="120" height="120"></button>'; }).join('') + '</div>' +
    '<div class="edition"><div class="ed-t"><h2>See your edition</h2><button type="button" class="turn" id="turn" aria-pressed="false">Turn the book</button></div><div class="ed-b">' + SP.bookHTML('sm') + '<p class="cap" id="cap" aria-live="polite"></p></div></div></div>';
  var line = BOX ? 'One book chosen for you plus a hot drink and a small treat. Order by ' + sd(cut) + ', posts ' + sd(ship) + '.' : stripE(P.short) + ' Posted from Australia, 2 to 6 business days by Australia Post.';
  var revs = (S.reviews || []).filter(function (r) { return r.productId === P.id; });
  (S.reviews || []).forEach(function (r) { if (revs.length < 3 && revs.indexOf(r) < 0) revs.push(r); });
  function pname(id) { var x = (S.products || []).filter(function (p) { return p.id === id; })[0]; return x ? clean(x.name) : ''; }
  var FAQ = [['What is actually in the box?', 'One new paperback in your chosen style, a hot drink, a small treat, a bookmark and a handwritten note.'], ['Can I choose the book?', 'You choose style, tropes, spice and what you have already read. We choose the title so it stays a surprise.'], ['Can I skip, pause or cancel?', 'Yes. Skip, pause or cancel any month before the 20th, from your account. Prepaid plans run their term.'], ['How long does delivery take?', 'We post on the 28th. Australia Post takes 2 to 6 business days depending on where you live.'], ['What if I have read the book?', 'Paste your StoryGraph or Goodreads link, or list titles, and we will not send a repeat. If one slips through, tell us and we will swap it.'], ['Is it a good gift?', 'Yes. Open "Make it a gift", add a note and a send date, or pick a 3, 6 or 12 month plan.']];
  var inside = P.id === 'book-brew-box'
    ? '<div class="receipt" role="group" aria-label="Itemised list of what is in the box"><h3>Receipt</h3><p class="sub">Book &amp; Brew Box</p><dl><div class="row"><dt>Paperback, new, your genre</dt><dd>A$27.99</dd></div><div class="row"><dt>Drink (tin or 6 sachets)</dt><dd>A$16.00</dd></div><div class="row"><dt>Something sweet</dt><dd>A$7.50</dd></div><div class="row"><dt>Tabbing stickers, 40</dt><dd>A$7.50</dd></div><div class="row"><dt>Bookmark</dt><dd>A$6.00</dd></div><div class="row"><dt>Handwritten note</dt><dd>free</dd></div><div class="row tot"><dt>Shelf value</dt><dd>A$64.99</dd></div><div class="row you"><dt>You pay</dt><dd>A$59.95</dd></div></dl><small>Subscribers get free postage.</small></div>'
    : '<ul class="inside-list" aria-label="What\'s inside">' + P.inside.map(function (x) { return '<li>' + esc(stripE(x)) + '</li>'; }).join('') + '</ul>';

  root.innerHTML = '<div class="pd">' + galleryHTML +
    '<div class="pd-info"><p class="pd-sub">' + esc(coll ? coll.name : 'Chapter & Cup') + '</p><h1>' + esc(name) + '</h1>' +
    '<p class="pd-rate">' + stars(P.rating) + ' <a href="#reviews">' + P.rating + ' (' + P.reviews + ' reviews)</a></p>' +
    '<div class="pd-price"><strong id="price"></strong><small id="priceNote"></small></div>' +
    '<p class="pd-short">' + esc(line) + '</p>' +
    '<form id="form" novalidate>' + (V.length ? '<p class="req-note"><i>*</i> required</p>' : '') + V.map(groupHTML).join('') + persHTML + extraHTML + giftHTML + planHTML +
    '<p class="consent" id="consent" hidden></p>' +
    '<div class="total" aria-live="polite"><div class="tot-l"><span>Total</span> <strong id="tot"></strong></div><small id="brk"></small><small id="apay"></small></div>' +
    '<div class="buy"><div class="qty" id="qtyBox" role="group" aria-label="Quantity"><button type="button" id="qm" aria-label="Fewer">&minus;</button><output id="qv" aria-live="polite">1</output><button type="button" id="qp" aria-label="More">+</button></div><button type="submit" class="btn big" id="add">Add to cart</button></div>' +
    '<p class="trust">Skip, pause or cancel any month before the 20th &middot; Ships from Australia &middot; Secure checkout</p></form>' +
    '<div class="shelved" id="done" hidden role="status"></div></div></div>' +
    '<section class="pd-below" aria-labelledby="inH"><div class="pd-cols"><div><h2 id="inH">What\'s inside</h2>' + inside + '</div><div><h2>About this one</h2><div class="about">' + stripE_html(P.description) + '</div></div></div></section>' +
    (BOX ? '<section class="pd-below" aria-labelledby="hwH"><h2 id="hwH">How it works</h2><ol class="steps"><li><b>Choose your style and drink.</b> Add tropes and spice if you like.</li><li><b>We pick the book and pack it.</b> Wrapped in tissue with a handwritten note.</li><li><b>It posts on the 28th.</b> Skip, pause or cancel any month before the 20th.</li></ol></section>' : '') +
    '<section class="pd-below" aria-labelledby="dlH"><h2 id="dlH">Delivery &amp; postage</h2><dl class="dl"><dt>One-off orders</dt><dd>A$9.95 metro, A$12.95 regional.</dd><dt>Subscriptions</dt><dd>Free postage Australia-wide.</dd><dt>When</dt><dd>' + (BOX ? 'Boxes post on the 28th. ' : '') + 'Australia Post takes 2 to 6 business days.</dd></dl></section>' +
    '<section class="pd-below" id="reviews" aria-labelledby="rvH"><h2 id="rvH">Reviews</h2>' + revs.slice(0, 3).map(function (r) {
      return '<article class="note"><cite>' + esc(pname(r.productId) || name) + '</cite><div>' + stars(r.rating) + '<p>' + esc(r.text) + '</p><small>' + esc(r.name) + ', ' + esc(r.place) + '</small></div></article>';
    }).join('') + '</section>' +
    '<section class="pd-below" aria-labelledby="fqH"><h2 id="fqH">Questions</h2><div class="faq">' + FAQ.map(function (f) { return '<details><summary>' + esc(f[0]) + '</summary><p>' + esc(f[1]) + '</p></details>'; }).join('') + '</div></section>' +
    '<div class="sbar" id="sbar" aria-hidden="true"><div><span>Total</span> <strong id="sbTot"></strong></div><button type="button" class="btn" id="sbAdd" tabindex="-1">Add to cart</button></div>';
  function stripE_html(h) { return String(h).replace(/[\u{1F000}-\u{1FFFF}☀-➿️‍]/gu, '').replace(/ {2,}/g, ' ').replace(/ ([.,!?])/g, '$1'); }

  var form = document.getElementById('form'), bookEl = root.querySelector('.book');
  if (sel.v.tropes) sel.v.tropes.forEach(function (t) { var i = document.getElementById('f_tropes_' + t.replace(/\W/g, '_')); if (i) { i.checked = true; var d = document.getElementById('acc_pers'); if (d) d.open = true; } });
  if (BOX) { var pf = document.getElementById('f_format_paperback'); if (pf) pf.checked = true; }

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
  function persCount() {
    var n = 0;
    PG.forEach(function (g) { if (!visible(g)) return; var x = sel.v[g.key]; if (x != null && x !== '' && !(Array.isArray(x) && !x.length) && !(typeof x === 'string' && !x.trim())) n++; });
    return n;
  }
  function giftCount() { return ['gf_name', 'gf_note', 'gf_date'].filter(function (i) { return document.getElementById(i).value.trim(); }).length; }
  function update() {
    clearHidden();
    G.forEach(function (g) {
      var el = document.getElementById('g_' + g.key), vis = visible(g); el.hidden = !vis;
      if (!vis) Array.prototype.forEach.call(el.querySelectorAll('input,textarea'), function (i) { if (i.type === 'checkbox' || i.type === 'radio') i.checked = false; else i.value = ''; });
      var v = valOf(g), ag = document.getElementById('age_' + g.key); ag.hidden = !(vis && v && v.age);
      if (g.max) {
        var n = (sel.v[g.key] || []).length;
        Array.prototype.forEach.call(el.querySelectorAll('input'), function (i) { i.disabled = n >= g.max && !i.checked; });
      }
    });
    var k = kind(), u = unitPrice(), b = basePrice() + fmtAdd(), xs = extrasSum(), fa = fmtAdd();
    var mon = sub && sub.rolling ? r2(b * (1 - sub.rolling.discountPct / 100)) : 0;
    var pp = {}; prepaid.forEach(function (pl) { pp[pl.id] = r2(pl.price + fa * pl.months); });
    var perBox = [].concat(mon ? [mon] : [], prepaid.map(function (pl) { return pp[pl.id] / pl.months; }));
    var from = perBox.length ? Math.min.apply(null, perBox) : 0;
    document.getElementById('otNote').textContent = m(r2(b + xs)) + ', postage from A$9.95';
    if (hasSub) {
      document.getElementById('subNote').textContent = 'from ' + m(from) + ' a box, free postage';
      var opts = document.getElementById('subSel').options;
      Array.prototype.forEach.call(opts, function (o) {
        var pl = prepaid.filter(function (x) { return x.id === o.value; })[0];
        o.textContent = pl ? pl.months + ' months prepaid: ' + m(pp[pl.id]) + ' (' + m(pp[pl.id] / pl.months) + ' a box)' : 'Monthly: ' + m(mon) + ' a box, cancel anytime';
      });
    }
    var total = k === 'one-off' ? r2(u * sel.qty) : u;
    document.getElementById('price').textContent = m(r2(b));
    document.getElementById('priceNote').textContent = 'GST included';
    document.getElementById('tot').textContent = m(total);
    document.getElementById('sbTot').textContent = m(total);
    var brk = '';
    if (k === 'one-off') brk = 'box ' + m(b) + (xs ? ' + extras ' + m(xs) : '') + (sel.qty > 1 ? ' × ' + sel.qty : '') + ', postage at checkout';
    else if (k === 'rolling') brk = 'box ' + m(mon) + (xs ? ' + extras ' + m(xs) : '') + ' a month, free postage';
    else { var pl = plan(); brk = 'box ' + m(pl.price) + (xs + fa ? ' + extras and upgrades ' + m(xs + fa) + ' × ' + pl.months + ' months' : '') + ', free postage'; }
    document.getElementById('brk').textContent = brk;
    var ap = document.getElementById('apay'); ap.hidden = k === 'rolling'; ap.textContent = 'or 4 interest-free payments of ' + m(total / 4) + ' with Afterpay';
    var p3 = document.getElementById('p3'); if (p3) p3.hidden = !(k === 'prepaid' && P.payInThree);
    var lock = k !== 'one-off'; if (lock) sel.qty = 1;
    document.getElementById('qtyBox').hidden = lock;
    document.getElementById('qv').textContent = sel.qty;
    document.getElementById('qm').disabled = sel.qty <= 1;
    document.getElementById('qp').disabled = sel.qty >= 99;
    var cons = document.getElementById('consent');
    cons.hidden = k === 'one-off';
    if (k === 'rolling') cons.textContent = 'You authorise a monthly payment of ' + m(u) + ' until you cancel. Skip, pause or cancel from your account.';
    if (k === 'prepaid') cons.textContent = 'One payment of ' + m(u) + ' covers ' + plan().months + ' monthly boxes. It does not renew by itself.';
    var pc = document.getElementById('cnt_pers'); if (pc) { var n1 = persCount(); pc.textContent = n1 ? n1 + ' added' : ''; }
    var xc = document.getElementById('cnt_extras'); if (xc) xc.textContent = xs ? '+' + m(xs) : '';
    var gc = giftCount(); document.getElementById('cnt_gift').textContent = gc ? gc + ' added' : '';
    var c = look();
    SP.setBook(root.querySelector('.scene'), c);
    document.getElementById('cap').textContent = c.cap;
  }
  form.addEventListener('change', function (e) {
    var t = e.target, key = t.getAttribute('data-key');
    if (t.name === 'mode') { document.getElementById('subBox').hidden = t.value !== 'sub'; sel.purchase = t.value === 'sub' ? document.getElementById('subSel').value : 'one-time'; }
    else if (t.id === 'subSel') sel.purchase = t.value;
    else if (t.hasAttribute('data-extra')) sel.extras[t.getAttribute('data-extra')] = t.checked;
    else if (key) {
      var g = gOf(key);
      if (g.type === 'check') { sel.v[key] = Array.prototype.map.call(form.querySelectorAll('input[name="g_' + key + '"]:checked'), function (i) { return i.value; }); }
      else if (g.type === 'radio') { sel.v[key] = t.value; document.getElementById('err_' + key).textContent = ''; document.getElementById('g_' + key).classList.remove('bad'); }
    }
    update();
  });
  form.addEventListener('input', function (e) { if (e.target.tagName === 'TEXTAREA' && e.target.hasAttribute('data-key')) sel.v[e.target.getAttribute('data-key')] = e.target.value; update(); });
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
      var x = sel.v[g.key]; if (x == null || x === '' || (Array.isArray(x) && !x.length)) return;
      if (g.type === 'radio') { var v = valOf(g); ids[g.key] = x; labels[g.short] = v ? v.label : x; }
      else if (g.type === 'check') { ids[g.key] = x; labels[g.short] = x.map(function (i) { var v = g.values.filter(function (y) { return y.id === i; })[0]; return v ? v.label : i; }).join(', '); }
      else { var tx = String(x).trim(); if (tx) { ids[g.key] = tx; labels[g.short] = tx; } }
    });
    var gn = document.getElementById('gf_name').value.trim(), gt = document.getElementById('gf_note').value.trim(), gd = document.getElementById('gf_date').value;
    if (gn) { ids.giftTo = gn; labels['Gift for'] = gn; } if (gt) { ids.giftNote = gt; labels['Gift note'] = gt; } if (gd) { ids.giftDate = gd; labels['Send on'] = gd; }
    var ex = extras.filter(function (e) { return sel.extras[e.id]; }), k = kind();
    var meta = { options: ids, optionLabels: labels, extras: ex.map(function (e) { return e.id; }), extraLabels: ex.map(function (e) { return e.label; }),
      purchase: sel.purchase, purchaseLabel: purchaseLabel(), planType: k, payInThree: !!(P.payInThree && k === 'prepaid'), ageRestricted: isAge() };
    if (k === 'prepaid') meta.months = plan().months;
    return { id: P.id + '|' + hash(JSON.stringify([ids, meta.extras, sel.purchase])), kind: 'product', productId: P.id, name: P.name, price: unitPrice(), qty: sel.qty, image: P.images[0], meta: meta };
  }
  function submitCart() {
    if (P.soldOut) { showToast('Sorry, this one is sold out', 'error'); return; }
    if (!validate()) return;
    var it = buildItem(); Cart.add(it);
    var c = look(), d = document.getElementById('done');
    var opts = Object.keys(it.meta.optionLabels).filter(function (k) { return ['Already read', 'Gift note'].indexOf(k) < 0; }).map(function (k) { return esc(it.meta.optionLabels[k]); }).join(' · ');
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
  var rel = (P.related || []).map(function (r) { return (S.products || []).filter(function (x) { return x.id === r; })[0]; }).filter(Boolean);
  (S.products || []).forEach(function (x) { if (rel.length < 7 && x.id !== P.id && rel.indexOf(x) < 0) rel.push(x); });
  document.getElementById('nextList').innerHTML = rel.slice(0, 7).map(function (x, i) {
    var p = SP.pal(i + 2);
    return '<li><a class="nx" href="designs/c-spines/product.html?id=' + encodeURIComponent(x.id) + '" style="--c:' + p.c + ';--h:' + (150 + (i * 23) % 70) + 'px"' + (p.dark ? ' data-dark' : '') + '>' + esc(clean(x.name)) + '</a></li>';
  }).join('');
  document.getElementById('nextSec').hidden = !rel.length;
  update();
})();
