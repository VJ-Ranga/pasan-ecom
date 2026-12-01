/* A — Due Date: product page = request slip */
(function () {
  'use strict';
  var S = window.SITE || {}, DD = window.DueDate, strip = DD.strip, esc = window.escapeHTML, DIR = DD.DIR;
  var root = document.getElementById('pdRoot');
  var id = new URLSearchParams(location.search).get('id') || 'book-brew-box';
  var P = (S.products || []).filter(function (p) { return p.id === id; })[0];
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (!P) {
    document.title = 'Not on the shelf | Chapter & Cup';
    root.innerHTML = '<div class="nf"><span class="lab">Item not found</span><h1 style="margin:10px 0 16px">That one isn\'t on the shelf.</h1><p>It may have sold out or moved. The catalogue has everything we\'ve got right now.</p><a class="btn" href="shop.html">Browse the catalogue</a></div>';
    return;
  }
  document.title = strip(P.name) + ' | Chapter & Cup';

  var ROMANCE = ['romance', 'dark-romance', 'romantasy'];
  var isBox = ['book-brew', 'blind-date'].indexOf(P.collection) > -1 || P.id === 'spicy-after-dark';
  var hasStyle = P.options.indexOf('style') > -1;
  var hasDrink = P.options.some(function (k) { return k === 'drink' || k === 'teaFlavour' || k === 'coffeeFormat'; });
  var hasTeaFlavour = P.options.indexOf('teaFlavour') > -1;
  var sub = P.subscription, prepaid = (sub && sub.prepaid) || [];

  /* ---------- option definitions ---------- */
  function fromData(key) {
    var s = (S.optionSets || {})[key]; if (!s) return null;
    var d = { key: key, label: strip(s.label), short: s.short || strip(s.label), note: s.note, type: 'single', req: true,
      values: s.values.map(function (v) { return { id: v.id, label: strip(v.label), price: v.price, ageRestricted: v.ageRestricted }; }) };
    if (s.showIf) d.show = function (sel) { return Object.keys(s.showIf).every(function (k) { return s.showIf[k].indexOf(sel[k]) > -1; }); };
    return d;
  }
  function V(arr) { return arr.map(function (a) { return { id: a[0], label: a[1], hint: a[2], ageRestricted: a[3] }; }); }
  var MINE = {
    tropes: { label: 'Tropes you want', short: 'Tropes', note: 'up to 3', type: 'multi', max: 3, values: V([['enemies', 'Enemies to lovers'], ['slowburn', 'Slow burn'], ['found', 'Found family'], ['grumpy', 'Grumpy and sunshine'], ['fake', 'Fake dating'], ['second', 'Second chance'], ['forced', 'Forced proximity'], ['small', 'Small town'], ['morally', 'Morally grey'], ['why', 'Why choose']]) },
    spice2: { label: 'Spice', short: 'Spice', note: 'romance picks only', type: 'single', req: true, cls: 'one',
      values: V([['closed', 'Closed door', 'kissing at most, then the door shuts'], ['1', '1 of 5', 'fade to black'], ['2', '2 of 5', 'a bit of heat'], ['3', '3 of 5', 'open door'], ['4', '4 of 5', 'properly steamy, 18+', true], ['5', '5 of 5', 'no curtains, 18+', true]]),
      show: function (sel) { return hasStyle ? ROMANCE.indexOf(sel.style) > -1 : (/spic|romance/.test(P.id) || !!P.ageRestricted); } },
    warnings: { label: 'Content warnings to avoid', short: 'Avoid', note: 'we skip any book that carries these', type: 'multi', values: V([['cheat', 'Cheating'], ['violence', 'On-page violence'], ['parent', 'Death of a parent'], ['assault', 'Sexual assault'], ['animal', 'Animal harm'], ['child', 'Harm to a child'], ['selfharm', 'Self-harm'], ['stalk', 'Stalking'], ['fertility', 'Miscarriage or infertility'], ['abuse', 'Abuse']]) },
    format: { label: 'Format', short: 'Format', type: 'single', req: true, def: 'paperback', values: V([['paperback', 'Paperback'], ['hardcover', 'Hardcover'], ['special', 'Special edition', 'sprayed edges or exclusive cover, signed when we have one']]) },
    taking: { label: 'How you take it', short: 'How you take it', type: 'single', values: V([['sweet', 'Sweet'], ['unsweet', 'Not sweet'], ['nocaf', 'Caffeine-free, please']]) },
    leaf: { label: 'Tea style', short: 'Tea style', type: 'single', values: V([['loose', 'Loose-leaf'], ['bags', 'Teabags']]),
      show: function (sel) { return hasTeaFlavour || sel.drink === 'tea'; } },
    already: { label: 'Already read', short: 'Already read', type: 'text', rows: 3, hint: 'Type titles, or paste your StoryGraph or Goodreads link. We won\'t send a repeat.', ph: 'e.g. Fourth Wing, Book Lovers, goodreads.com/user/show/...' },
    gift: { label: 'Gift note', short: 'Gift note', type: 'text', rows: 3, max: 220, hint: 'Optional. We write it by hand on a card.', ph: 'Happy birthday. Don\'t start this at 11pm.' },
    giftdate: { label: 'Send on or after', short: 'Send date', type: 'date', hint: 'Optional. Leave blank for the next packing day.' }
  };
  var keys = [];
  P.options.forEach(function (k) { keys.push(isBox && k === 'spice' ? 'spice2' : k); });
  if (isBox) {
    ['tropes', 'spice2', 'warnings', 'format'].forEach(function (k) { if (keys.indexOf(k) < 0) keys.push(k); });
    if (hasDrink) keys.push('taking', 'leaf');
    keys.push('already', 'gift', 'giftdate');
  }
  var defs = {};
  keys.forEach(function (k) { defs[k] = MINE[k] ? Object.assign({ key: k }, MINE[k]) : fromData(k); });
  keys = keys.filter(function (k) { return defs[k]; });

  var extras = (P.extras || []).map(function (e) { return { id: e.id, label: strip(e.label), price: e.price }; });
  if (isBox && !extras.some(function (e) { return e.id === 'annot'; })) extras.push({ id: 'annot', label: 'Annotation kit: tabs, pen, highlighters', price: 12 });

  var sel = {}, ex = {}, purchase = 'one-time', qty = 1;
  keys.forEach(function (k) { if (defs[k].def) sel[k] = defs[k].def; if (defs[k].type === 'multi') sel[k] = []; });

  /* ---------- logic ---------- */
  function r2(n) { return Math.round(n * 100) / 100; }
  function vis(k) { var d = defs[k]; return !d.show || d.show(sel); }
  function selVal(k) { var d = defs[k], v = sel[k]; return d.values && v && !Array.isArray(v) ? d.values.filter(function (x) { return x.id === v; })[0] : null; }
  function basePrice() { var p = P.price; keys.forEach(function (k) { var v = vis(k) && selVal(k); if (v && v.price) p = v.price; }); return p; }
  function exSum() { return extras.reduce(function (n, e) { return n + (ex[e.id] ? e.price : 0); }, 0); }
  function kind() { return purchase === 'one-time' ? 'one-off' : purchase === 'rolling' ? 'rolling' : 'prepaid'; }
  function plan() { return prepaid.filter(function (p) { return p.id === purchase; })[0]; }
  function unit() {
    var k = kind();
    if (k === 'rolling') return r2(basePrice() * (1 - sub.rolling.discountPct / 100)) + exSum();
    if (k === 'prepaid') return r2(plan().price + exSum() * plan().months);
    return r2(basePrice() + exSum());
  }
  function isAge() { return !!P.ageRestricted || keys.some(function (k) { var v = vis(k) && selVal(k); return v && v.ageRestricted; }); }
  function purchaseLabel() { var k = kind(); return k === 'rolling' ? 'Subscribe & save ' + sub.rolling.discountPct + '% (monthly)' : k === 'prepaid' ? 'Prepaid ' + plan().months + ' months' : 'One-time purchase'; }
  function hash(s) { var h = 5381; for (var i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return (h >>> 0).toString(36); }

  /* ---------- markup ---------- */
  function groupHTML(k) {
    var d = defs[k], body = '';
    if (d.type === 'text') {
      body = '<textarea class="fld" id="f_' + k + '" data-text="' + k + '" rows="' + d.rows + '"' + (d.max ? ' maxlength="' + d.max + '"' : '') + ' placeholder="' + esc(d.ph || '') + '" aria-describedby="h_' + k + '"></textarea><p class="hint" id="h_' + k + '">' + esc(d.hint) + '</p>';
    } else if (d.type === 'date') {
      var t = new Date(), min = t.getFullYear() + '-' + ('0' + (t.getMonth() + 1)).slice(-2) + '-' + ('0' + t.getDate()).slice(-2);
      body = '<input class="fld" type="date" id="f_' + k + '" data-text="' + k + '" min="' + min + '" aria-describedby="h_' + k + '" style="max-width:240px;min-height:36px"><p class="hint" id="h_' + k + '">' + esc(d.hint) + '</p>';
    } else {
      body = '<div class="ticks' + (d.cls ? ' ' + d.cls : '') + '">' + d.values.map(function (v) {
        var rid = 'o_' + k + '_' + v.id;
        return '<div class="tick"><input type="' + (d.type === 'multi' ? 'checkbox' : 'radio') + '" id="' + rid + '" name="o_' + k + '" value="' + esc(v.id) + '" data-key="' + k + '"' + (d.def === v.id ? ' checked' : '') + '><label for="' + rid + '"><span>' + esc(v.label) + (v.hint ? '<small>' + esc(v.hint) + '</small>' : '') + '</span></label></div>';
      }).join('') + '</div><div class="age" id="age_' + k + '" hidden>18+. We check your age at checkout.</div>';
    }
    return '<fieldset id="g_' + k + '" data-key="' + k + '"><legend>' + esc(d.label) + (d.note ? '<small>' + esc(d.note) + '</small>' : '') + '</legend>' + body + '<p class="err" id="err_' + k + '" role="alert"></p></fieldset>';
  }
  function extrasHTML() {
    if (!extras.length) return '';
    return '<fieldset><legend>Extras<small>optional</small></legend><div class="ticks">' + extras.map(function (e) {
      return '<div class="tick"><input type="checkbox" id="x_' + e.id + '" data-extra="' + e.id + '"><label for="x_' + e.id + '"><span>' + esc(e.label) + '</span><span class="pp">+A$' + e.price.toFixed(2) + '</span></label></div>';
    }).join('') + '</div></fieldset>';
  }
  function purchaseHTML() {
    if (!sub) return '';
    var rows = '<div class="tick"><input type="radio" id="p_one" name="purchase" value="one-time" checked><label for="p_one"><span>One-time<small>a single box, postage extra</small></span><span class="pp" data-pp="one-time"></span></label></div>';
    if (sub.rolling) rows += '<div class="tick"><input type="radio" id="p_roll" name="purchase" value="rolling"><label for="p_roll"><span>Monthly, save ' + sub.rolling.discountPct + '%<small>skip or cancel any time, free postage</small></span><span class="pp" data-pp="rolling"></span></label></div>';
    prepaid.forEach(function (pl) {
      rows += '<div class="tick"><input type="radio" id="p_' + pl.id + '" name="purchase" value="' + pl.id + '"><label for="p_' + pl.id + '"><span>Prepaid, ' + pl.months + ' months<small>free postage' + (P.payInThree ? ', pay in 3 available' : '') + '</small></span><span class="pp" data-pp="' + pl.id + '"></span></label></div>';
    });
    return '<fieldset><legend>Loan period</legend><div class="ticks one">' + rows + '</div></fieldset>';
  }

  var coll = (S.collections || []).filter(function (c) { return c.id === P.collection; })[0];
  var imgs = P.images || [];
  root.innerHTML =
    '<p class="crumbs"><a href="' + DIR + 'index.html">Home</a> / <a href="shop.html?c=' + encodeURIComponent(P.collection) + '">' + esc(coll ? coll.name : 'Catalogue') + '</a> / ' + esc(strip(P.name)) + '</p>' +
    '<div class="pd"><aside class="rec" aria-label="Catalogue record"><div class="cardrec"><div class="callno"><span>' + esc(DD.callNo(P)) + '</span>' + (P.badge ? '<span class="badge">' + esc(P.badge) + '</span>' : '') + '</div>' +
    '<div class="ph"><img id="recImg" src="' + esc(imgs[0] || '') + '" alt="' + esc(strip(P.name)) + '" width="640" height="480"></div>' +
    (imgs.length > 1 ? '<div class="thumbs" role="group" aria-label="Pictures">' + imgs.map(function (s, i) { return '<button type="button" data-i="' + i + '" aria-pressed="' + (i === 0) + '" aria-label="Picture ' + (i + 1) + ' of ' + imgs.length + '"><img src="' + esc(s) + '" alt="" width="54" height="40"></button>'; }).join('') + '</div>' : '') +
    '<div class="body"><h1>' + esc(strip(P.name)) + '</h1><p class="std">' + esc(strip(P.short)) + '</p></div>' +
    '<dl><div><dt>Holdings</dt><dd><ul class="hold">' + (P.inside || []).map(function (x) { return '<li>' + esc(strip(x)) + '</li>'; }).join('') + '</ul></dd></div>' +
    '<div><dt>Loan</dt><dd>' + (sub ? 'One-off, monthly or prepaid.' : 'One-off purchase.') + ' Postage from A$9.95.</dd></div></dl></div></aside>' +
    '<div><form class="slip" id="pdForm" novalidate aria-label="Request slip"><header><span>Request slip</span><span>Please print clearly</span></header>' +
    '<div class="slipbody" style="padding:0 20px 24px">' + keys.map(groupHTML).join('') + extrasHTML() + purchaseHTML() +
    '<div class="fee"><div><span class="lab">Total due</span><span class="amt" id="amt" aria-live="polite"></span><small id="amtNote">GST included</small></div>' +
    '<div class="qty" role="group" aria-label="Quantity"><button type="button" id="qm" aria-label="Fewer">&minus;</button><output id="qv">1</output><button type="button" id="qp" aria-label="More">+</button></div></div>' +
    '<div class="buy"><button type="submit" class="btn" id="pdAdd">Stamp it and add to cart</button></div><p class="consent" id="consent" hidden></p></div></form></div></div>';

  /* related */
  var rel = (P.related || []).map(function (r) { return (S.products || []).filter(function (x) { return x.id === r; })[0]; }).filter(Boolean).slice(0, 4);
  if (rel.length) {
    var sec = document.createElement('section'); sec.className = 'related'; sec.setAttribute('aria-labelledby', 'relH');
    sec.innerHTML = '<div class="wrap"><span class="lab">Also borrowed with this</span><h2 id="relH" style="margin:8px 0 30px">Nearby on the shelf</h2><div class="cat" style="margin-top:12px">' + rel.map(function (p) { return DD.cardHTML(p, false); }).join('') + '</div></div>';
    document.getElementById('main').appendChild(sec);
  }

  var form = document.getElementById('pdForm');

  /* gallery */
  var th = document.querySelector('.thumbs');
  if (th) th.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    document.getElementById('recImg').src = imgs[+b.getAttribute('data-i')];
    Array.prototype.forEach.call(th.children, function (x) { x.setAttribute('aria-pressed', x === b); });
  });

  /* ---------- live update ---------- */
  function update() {
    keys.forEach(function (k) {
      var g = document.getElementById('g_' + k), v = vis(k);
      if (!v && (sel[k] && (!Array.isArray(sel[k]) || sel[k].length) && !defs[k].def)) {
        sel[k] = defs[k].type === 'multi' ? [] : undefined;
        Array.prototype.forEach.call(g.querySelectorAll('input'), function (i) { i.checked = false; });
      }
      g.hidden = !v;
      var ag = document.getElementById('age_' + k), cur = v && selVal(k);
      if (ag) ag.hidden = !(cur && cur.ageRestricted);
      if (defs[k].type === 'multi' && defs[k].max) {
        var full = sel[k].length >= defs[k].max;
        Array.prototype.forEach.call(g.querySelectorAll('input'), function (i) { i.disabled = full && !i.checked; });
      }
    });
    var k = kind(), u = unit();
    document.getElementById('amt').textContent = formatAUD(u);
    document.getElementById('amtNote').textContent = k === 'rolling' ? 'each month, GST included' : k === 'prepaid' ? 'for ' + plan().months + ' months, GST included' : 'GST included';
    if (sub) {
      var map = { 'one-time': r2(basePrice() + exSum()), rolling: sub.rolling ? r2(basePrice() * (1 - sub.rolling.discountPct / 100)) + exSum() : 0 };
      prepaid.forEach(function (pl) { map[pl.id] = r2(pl.price + exSum() * pl.months); });
      Array.prototype.forEach.call(form.querySelectorAll('[data-pp]'), function (el) {
        var key = el.getAttribute('data-pp'), pl = prepaid.filter(function (x) { return x.id === key; })[0];
        el.innerHTML = formatAUD(map[key]) + (key === 'rolling' ? '<small>a month</small>' : pl ? '<small>' + formatAUD(map[key] / pl.months) + ' a box</small>' : '');
      });
    }
    var lock = k !== 'one-off'; if (lock) qty = 1;
    document.getElementById('qv').textContent = qty;
    document.getElementById('qm').disabled = lock || qty <= 1;
    document.getElementById('qp').disabled = lock || qty >= 99;
    var c = document.getElementById('consent');
    if (k === 'rolling') { c.hidden = false; c.textContent = 'You authorise a payment of ' + formatAUD(u) + ' each month until you cancel. Skip, pause or cancel from your account up to 5 days before packing.'; }
    else if (k === 'prepaid') { c.hidden = false; c.textContent = 'One payment of ' + formatAUD(u) + ' today covers ' + plan().months + ' monthly boxes. It does not renew by itself.'; }
    else c.hidden = true;
  }

  form.addEventListener('change', function (e) {
    var t = e.target, k = t.getAttribute('data-key');
    if (k) {
      var d = defs[k];
      if (d.type === 'multi') sel[k] = Array.prototype.map.call(form.querySelectorAll('input[name="o_' + k + '"]:checked'), function (i) { return i.value; });
      else sel[k] = t.value;
      document.getElementById('err_' + k).textContent = ''; document.getElementById('g_' + k).classList.remove('bad');
    } else if (t.hasAttribute('data-extra')) ex[t.getAttribute('data-extra')] = t.checked;
    else if (t.name === 'purchase') purchase = t.value;
    update();
  });
  form.addEventListener('input', function (e) { var t = e.target.getAttribute('data-text'); if (t) sel[t] = e.target.value; });
  document.getElementById('qm').addEventListener('click', function () { qty = Math.max(1, qty - 1); update(); });
  document.getElementById('qp').addEventListener('click', function () { qty = Math.min(99, qty + 1); update(); });

  /* ---------- add to cart ---------- */
  function validate() {
    var first = null;
    keys.forEach(function (k) {
      var d = defs[k], g = document.getElementById('g_' + k), er = document.getElementById('err_' + k);
      if (d.req && vis(k) && !sel[k]) { er.textContent = 'Please tick one for "' + d.label + '".'; g.classList.add('bad'); if (!first) first = g; }
      else { er.textContent = ''; g.classList.remove('bad'); }
    });
    if (first) {
      first.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
      var i = first.querySelector('input'); if (i) i.focus({ preventScroll: true });
      showToast('A few boxes still need a tick.', 'error'); return false;
    }
    return true;
  }
  function build() {
    var ids = {}, labels = {};
    keys.forEach(function (k) {
      var d = defs[k]; if (!vis(k)) return; var v = sel[k];
      if (d.type === 'text' || d.type === 'date') { if (v && String(v).trim()) { ids[k] = String(v).trim(); labels[d.short] = String(v).trim(); } return; }
      if (d.type === 'multi') { if (v && v.length) { ids[k] = v.slice(); labels[d.short] = v.map(function (x) { return d.values.filter(function (y) { return y.id === x; })[0].label; }).join(', '); } return; }
      var o = selVal(k); if (o) { ids[k] = o.id; labels[d.short] = o.label; }
    });
    var xs = extras.filter(function (e) { return ex[e.id]; }), k = kind();
    var meta = { options: ids, optionLabels: labels, extras: xs.map(function (e) { return e.id; }), extraLabels: xs.map(function (e) { return e.label; }),
      purchase: purchase, purchaseLabel: purchaseLabel(), planType: k, payInThree: !!(P.payInThree && k === 'prepaid'), ageRestricted: isAge() };
    if (k === 'prepaid') meta.months = plan().months;
    return { id: P.id + '|' + hash(JSON.stringify([ids, meta.extras, purchase])), kind: 'product', productId: P.id, name: strip(P.name), price: unit(), qty: qty, image: imgs[0], meta: meta };
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (P.soldOut) { showToast('Sorry, this one is sold out.', 'error'); return; }
    if (!validate()) return;
    var item = build(); Cart.add(item); confirmBox(item);
  });

  function confirmBox(it) {
    var back = document.activeElement;
    var ov = document.createElement('div'); ov.className = 'co-ov';
    var lines = Object.keys(it.meta.optionLabels).slice(0, 6).map(function (k) { return '<li>' + esc(k) + ': ' + esc(it.meta.optionLabels[k]) + '</li>'; }).join('');
    ov.innerHTML = '<div class="co-box" role="dialog" aria-modal="true" aria-labelledby="coH"><div class="hd">Check-out card</div><span class="stamp" aria-hidden="true">CHECKED OUT</span><div class="in"><h2 id="coH">On your card.</h2><ul><li>' + esc(it.name) + ' x ' + it.qty + '</li><li>' + esc(it.meta.purchaseLabel) + '</li>' + lines + '<li><b>' + formatAUD(it.price * it.qty) + '</b></li></ul><div class="acts"><a class="btn" href="cart.html" id="coCart">View cart</a><button type="button" class="btn alt" id="coKeep">Keep browsing</button></div></div></div>';
    document.body.appendChild(ov);
    var a = document.getElementById('coCart'), b = document.getElementById('coKeep');
    function close() { ov.remove(); document.removeEventListener('keydown', kd); if (back && back.focus) back.focus(); }
    function kd(e) {
      if (e.key === 'Escape') close();
      else if (e.key === 'Tab') { if (e.shiftKey && document.activeElement === a) { e.preventDefault(); b.focus(); } else if (!e.shiftKey && document.activeElement === b) { e.preventDefault(); a.focus(); } }
    }
    document.addEventListener('keydown', kd); b.addEventListener('click', close);
    ov.addEventListener('click', function (e) { if (e.target === ov) close(); });
    a.focus();
  }

  update();
})();
