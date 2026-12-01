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
    root.innerHTML = '<div class="nf"><h1>Not on the shelf</h1><p style="margin-top:16px">We couldn\'t find that one. It may have sold out or moved.</p><a class="btn" href="designs/c-spines/index.html#range">Back to the shelves</a></div>';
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
    push({ key: 'tropes', label: 'Tropes', short: 'Tropes', type: 'check', max: 3, note: 'pick up to 3', values: TROPES.map(function (t) { return { id: t[0], label: t[1] }; }) });
    push({ key: 'heat', label: 'Spice level', short: 'Spice', type: 'radio', required: true, note: 'closed door to 5', values: [
      { id: 'closed', label: 'Closed door' }, { id: '1', label: '1 Sweet' }, { id: '2', label: '2 Warm' }, { id: '3', label: '3 Steamy' }, { id: '4', label: '4 Hot', age: true }, { id: '5', label: '5 Very hot', age: true }],
      vis: function () { return hasOpt('style') ? ROM.indexOf(sel.v.style) > -1 : /spic|romance/.test(P.id); } });
    push({ key: 'read', label: 'Already read', short: 'Already read', type: 'text', hint: 'Paste your StoryGraph or Goodreads link, or type a few titles. We won\'t send a repeat.' });
    push({ key: 'cw', label: 'Content warnings to avoid', short: 'Avoiding', type: 'check', note: 'optional', values: CW.map(function (c) { return { id: c, label: c }; }) });
    push({ key: 'format', label: 'Format', short: 'Format', type: 'radio', required: true, note: 'special editions subject to stock', values: [
      { id: 'paperback', label: 'Paperback' }, { id: 'hardcover', label: 'Hardcover', add: 6 }, { id: 'special', label: 'Special edition, sprayed edges', add: 12 }] });
    rest.forEach(function (k) { push(fromSet(k)); });
    if (hasOpt('drink') || hasOpt('teaFlavour')) {
      push({ key: 'leaf', label: 'Loose-leaf or bags', short: 'Tea format', type: 'radio', note: 'tea only', values: [{ id: 'loose', label: 'Loose-leaf' }, { id: 'bags', label: 'Tea bags' }], vis: function () { return sel.v.drink === 'tea' || hasOpt('teaFlavour'); } });
      push({ key: 'how', label: 'How you take it', short: 'How you take it', type: 'radio', note: 'optional', values: [{ id: 'sweet', label: 'Sweet' }, { id: 'not-sweet', label: 'Not sweet' }, { id: 'decaf', label: 'No caffeine please' }] });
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

  /* ---------- markup ---------- */
  function chip(g, v) {
    var rid = 'f_' + g.key + '_' + String(v.id).replace(/\W/g, '_'), t = g.type === 'check' ? 'checkbox' : 'radio';
    var add = v.add ? ' <em>+A$' + v.add + '</em>' : (v.price ? '' : '');
    return '<span class="chip" style="--c:' + SP.pal(collIdx + 1).c + '"><input type="' + t + '" id="' + rid + '" name="g_' + g.key + '" value="' + esc(v.id) + '" data-key="' + g.key + '"><label for="' + rid + '">' + esc(v.label) + add + '</label></span>';
  }
  function groupHTML(g) {
    var leg = '<legend>' + esc(g.label) + (g.required ? '<i aria-hidden="true"> *</i>' : '') + (g.note ? '<small>' + esc(g.note) + '</small>' : '') + '</legend>';
    var body = g.type === 'text'
      ? '<textarea id="f_' + g.key + '" name="g_' + g.key + '" data-key="' + g.key + '" maxlength="500" aria-label="' + esc(g.label) + '"></textarea><p class="hint">' + esc(g.hint) + '</p>'
      : '<div class="chips">' + g.values.map(function (v) { return chip(g, v); }).join('') + '</div>';
    return '<fieldset class="opt" id="g_' + g.key + '" data-key="' + g.key + '">' + leg + body + '<div class="age" id="age_' + g.key + '" hidden>18+. You\'ll confirm your age at checkout.</div><div class="err" id="err_' + g.key + '" role="alert"></div></fieldset>';
  }
  function extrasHTML() {
    if (!extras.length) return '';
    return '<fieldset class="opt"><legend>Extras<small>optional</small></legend><div class="chips">' + extras.map(function (e) {
      return '<span class="chip" style="--c:' + SP.pal(collIdx + 1).c + '"><input type="checkbox" id="x_' + e.id + '" data-extra="' + esc(e.id) + '"><label for="x_' + e.id + '">' + esc(e.label) + ' <em>+A$' + e.price + '</em></label></span>';
    }).join('') + '</div></fieldset>';
  }
  function plansHTML() {
    if (!sub) return '';
    var h = '<label class="plan"><input type="radio" name="purchase" value="one-time" checked><span><b>One-time<small>Single order, postage at checkout</small></b><span class="p" data-pp="one-time"></span></span></label>';
    if (sub.rolling) h += '<label class="plan"><input type="radio" name="purchase" value="rolling"><span><b>Monthly, save ' + sub.rolling.discountPct + '%<small>Free postage. Skip, pause or cancel any time</small></b><span class="p" data-pp="rolling"></span></span></label>';
    prepaid.forEach(function (pl) {
      h += '<label class="plan"><input type="radio" name="purchase" value="' + pl.id + '"><span><b>Prepaid, ' + pl.months + ' months<small>Free postage' + (P.payInThree ? ', pay in 3 available' : '') + '</small></b><span class="p" data-pp="' + pl.id + '"></span></span></label>';
    });
    return '<fieldset class="opt"><legend>How you buy</legend><div class="plans">' + h + '</div></fieldset>';
  }

  root.innerHTML = '<div class="pd"><div class="pd-stage" aria-label="Book preview"><div class="shelfrow">' + SP.bookHTML('') + '<div class="stand" id="stand" aria-hidden="true"></div><div class="neighbour b" aria-hidden="true"></div></div><div class="floor wide"></div>' +
    '<div style="text-align:center"><button type="button" class="turn" id="turn" aria-pressed="false">Turn the book</button></div><p class="cap" id="cap" aria-live="polite"></p></div>' +
    '<div><p class="pd-sub">' + esc(coll ? coll.name : 'Chapter & Cup') + '</p><h1>' + esc(name) + '</h1>' +
    '<div class="pd-price"><strong id="price"></strong><small id="priceNote"></small></div>' +
    '<p class="pd-short">' + esc(stripE(P.short)) + '</p>' +
    '<form id="form" novalidate>' + G.map(groupHTML).join('') + extrasHTML() + plansHTML() +
    '<p class="consent" id="consent" hidden></p>' +
    '<div class="buy"><div class="qty" role="group" aria-label="Quantity"><button type="button" id="qm" aria-label="Fewer">&minus;</button><output id="qv" aria-live="polite">1</output><button type="button" id="qp" aria-label="More">+</button></div><button type="submit" class="btn" id="add">Add to cart</button></div></form>' +
    '<div class="shelved" id="done" hidden role="status"></div>' +
    '<div style="margin-top:48px"><h2 style="font-size:22px">About this one</h2><div style="margin-top:12px">' + stripE_html(P.description) + '</div>' +
    '<ul class="inside-list" aria-label="What\'s inside">' + P.inside.map(function (x) { return '<li>' + esc(stripE(x)) + '</li>'; }).join('') + '</ul></div></div></div>';
  function stripE_html(h) { return String(h).replace(/[\u{1F000}-\u{1FFFF}☀-➿️‍]/gu, '').replace(/ {2,}/g, ' ').replace(/ ([.,!?])/g, '$1'); }

  var form = document.getElementById('form'), bookEl = root.querySelector('.book');
  if (sel.v.tropes) sel.v.tropes.forEach(function (t) { var i = document.getElementById('f_tropes_' + t.replace(/\W/g, '_')); if (i) i.checked = true; });
  if (BOX) { var pf = document.getElementById('f_format_paperback'); if (pf) pf.checked = true; }

  /* ---------- live update ---------- */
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
    var k = kind(), u = unitPrice();
    document.getElementById('price').textContent = formatAUD(u);
    document.getElementById('priceNote').textContent = k === 'rolling' ? 'per month, GST included' : (k === 'prepaid' ? 'for ' + plan().months + ' months, GST included' : 'GST included');
    if (sub) {
      var b = basePrice() + fmtAdd(), map = { 'one-time': r2(b + extrasSum()), rolling: sub.rolling ? r2(b * (1 - sub.rolling.discountPct / 100) + extrasSum()) : 0 };
      prepaid.forEach(function (pl) { map[pl.id] = r2(pl.price + (extrasSum() + fmtAdd()) * pl.months); });
      Array.prototype.forEach.call(form.querySelectorAll('[data-pp]'), function (el) {
        var key = el.getAttribute('data-pp'), pl = prepaid.filter(function (x) { return x.id === key; })[0];
        el.innerHTML = formatAUD(map[key]) + (key === 'rolling' ? '<small>a month</small>' : (pl ? '<small>' + formatAUD(map[key] / pl.months) + ' a box</small>' : ''));
      });
    }
    var lock = k !== 'one-off'; if (lock) sel.qty = 1;
    document.getElementById('qv').textContent = sel.qty;
    document.getElementById('qm').disabled = lock || sel.qty <= 1;
    document.getElementById('qp').disabled = lock || sel.qty >= 99;
    var cons = document.getElementById('consent');
    cons.hidden = k === 'one-off';
    if (k === 'rolling') cons.textContent = 'You authorise a monthly payment of ' + formatAUD(u) + ' until you cancel. Skip, pause or cancel from your account.';
    if (k === 'prepaid') cons.textContent = 'One payment of ' + formatAUD(u) + ' covers ' + plan().months + ' monthly boxes. It does not renew by itself.';
    var c = look();
    SP.setBook(root.querySelector('.scene'), c);
    var st = document.getElementById('stand');
    st.style.setProperty('--cover', c.cover); st.textContent = c.title; st.classList.toggle('foil', !!c.foil);
    if (c.dark) st.setAttribute('data-dark', ''); else st.removeAttribute('data-dark');
    st.style.setProperty('--sh', '300px');
    document.getElementById('cap').textContent = c.cap;
  }
  form.addEventListener('change', function (e) {
    var t = e.target, key = t.getAttribute('data-key');
    if (t.name === 'purchase') sel.purchase = t.value;
    else if (t.hasAttribute('data-extra')) sel.extras[t.getAttribute('data-extra')] = t.checked;
    else if (key) {
      var g = gOf(key);
      if (g.type === 'check') { sel.v[key] = Array.prototype.map.call(form.querySelectorAll('input[name="g_' + key + '"]:checked'), function (i) { return i.value; }); }
      else if (g.type === 'radio') { sel.v[key] = t.value; document.getElementById('err_' + key).textContent = ''; document.getElementById('g_' + key).classList.remove('bad'); }
    }
    update();
  });
  form.addEventListener('input', function (e) { if (e.target.tagName === 'TEXTAREA') sel.v[e.target.getAttribute('data-key')] = e.target.value; });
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
    var ex = extras.filter(function (e) { return sel.extras[e.id]; }), k = kind();
    var meta = { options: ids, optionLabels: labels, extras: ex.map(function (e) { return e.id; }), extraLabels: ex.map(function (e) { return e.label; }),
      purchase: sel.purchase, purchaseLabel: purchaseLabel(), planType: k, payInThree: !!(P.payInThree && k === 'prepaid'), ageRestricted: isAge() };
    if (k === 'prepaid') meta.months = plan().months;
    return { id: P.id + '|' + hash(JSON.stringify([ids, meta.extras, sel.purchase])), kind: 'product', productId: P.id, name: P.name, price: unitPrice(), qty: sel.qty, image: P.images[0], meta: meta };
  }
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (P.soldOut) { showToast('Sorry, this one is sold out', 'error'); return; }
    if (!validate()) return;
    var it = buildItem(); Cart.add(it);
    var c = look(), d = document.getElementById('done');
    var opts = Object.keys(it.meta.optionLabels).filter(function (k) { return k !== 'Already read'; }).map(function (k) { return esc(it.meta.optionLabels[k]); }).join(' · ');
    d.hidden = false;
    d.innerHTML = '<div class="mini" style="--c:' + c.cover + '"' + (c.dark ? ' data-dark' : '') + ' aria-hidden="true">' + esc(name) + '</div><div><h2 tabindex="-1" id="doneH">On your shelf</h2><p><strong>' + esc(name) + '</strong>, ' + esc(it.meta.purchaseLabel) + ', qty ' + it.qty + ', ' + formatAUD(it.price * it.qty) + '.</p>' + (opts ? '<p style="color:var(--muted);font-size:15px">' + opts + '</p>' : '') +
      '<div class="acts"><a class="btn" href="cart.html">View cart</a><a class="btn alt" href="checkout.html">Checkout</a></div></div>';
    document.getElementById('doneH').focus();
  });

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
