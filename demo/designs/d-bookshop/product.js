/* D Bookshop: product page */
(function () {
  'use strict';
  var S = window.SITE || {}, D = window.D, strip = D.cleanName, esc = D.esc, DIR = 'designs/d-bookshop/';
  var MON3 = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  var root = document.getElementById('pdRoot');
  var id = new URLSearchParams(location.search).get('id') || '';
  var P = (S.products || []).filter(function (p) { return p.id === id; })[0] || (S.products || [])[0];
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (!P) {
    document.title = 'Not on the shelf | Chapter & Cup';
    root.innerHTML = '<div class="nf"><span class="lab">Item not found</span><h1 style="margin:10px 0 16px">That one isn\'t on the shelf.</h1><p>It may have sold out or moved. The shop has everything we\'ve got right now.</p><a class="btn" href="' + DIR + 'shop.html">Browse the shop</a></div>';
    return;
  }
  document.title = strip(P.name) + ' | Chapter & Cup';

  var ROMANCE = ['romance', 'dark-romance', 'romantasy'];
  var SUB = S.subscription || { options: [], freeShipping: false, payInThree: true, note: '' };
  var prepaid = (SUB.options || []).map(function (o) { return { id: o.id, months: o.months, save: o.save, label: o.label }; });

  /* ---------- option definitions ---------- */
  function fromData(key) {
    var s = (S.optionSets || {})[key]; if (!s) return null;
    var d = { key: key, label: strip(s.label), short: s.short || strip(s.label), note: s.note, type: 'single', req: true,
      values: s.values.map(function (v) { return { id: v.id, label: strip(v.label), price: v.price, ageRestricted: v.ageRestricted }; }) };
    if (s.showIf) d.show = function (sel) { return Object.keys(s.showIf).every(function (k) { return s.showIf[k].indexOf(sel[k]) > -1; }); };
    return d;
  }
  function V(arr) { return arr.map(function (a) { return { id: a[0], label: a[1], hint: a[2], ageRestricted: a[3], add: a[4] }; }); }
  var MINE = {
    spice: { label: 'Spice level', short: 'Spice level', note: 'romance and romantasy picks only', type: 'single', values: V([['none', 'No spice'], ['spicy', 'Spicy'], ['very-spicy', 'Very spicy (18+)', '', true]]),
      show: function (sel) { return ROMANCE.indexOf(sel.genre) > -1; } },
    gnote: { label: 'Gift message', short: 'Gift message', type: 'text', rows: 3, max: 220, hint: 'We write it by hand on a card.', ph: 'Happy birthday. Don\'t start this at 11pm.', show: function () { return !!ex['gift-wrap']; } }
  };
  var vKeys = ['genre', 'drink', 'spice'], pKeys = [], gKeys = ['gnote'];
  if (P.apparel) vKeys.push('size');
  var defs = {}, keys = vKeys.concat(pKeys, gKeys);
  keys.forEach(function (k) { defs[k] = MINE[k] ? Object.assign({ key: k }, MINE[k]) : fromData(k); });
  vKeys = vKeys.filter(function (k) { return defs[k]; });
  keys = vKeys.concat(pKeys, gKeys);
  vKeys.forEach(function (k) { defs[k].req = true; });

  var EXDESC = { 'annotation-kit': 'Tabs, a pen that won\'t bleed, highlighters', candle: 'Hand-poured soy, smells like a bookshop', 'gift-wrap': 'Tissue, ribbon and a note card' };
  var extras = ((S.optionSets || {}).addons || { values: [] }).values.map(function (e) { return { id: e.id, label: strip(e.label), price: e.price }; });

  var sel = {}, ex = {}, purchase = 'one-time', mode = 'one', qty = 1;
  var DEFPLAN = '6mo';
  keys.forEach(function (k) { if (defs[k].def) sel[k] = defs[k].def; if (defs[k].type === 'multi') sel[k] = []; });

  /* ---------- logic ---------- */
  function r2(n) { return Math.round((n + 1e-9) * 100) / 100; }
  function money(n) { n = r2(n); return Math.abs(n - Math.round(n)) < 0.001 ? 'A$' + Math.round(n) : 'A$' + n.toFixed(2); }
  function vis(k) { var d = defs[k]; return !d.show || d.show(sel); }
  function selVal(k) { var d = defs[k], v = sel[k]; return d.values && v && !Array.isArray(v) ? d.values.filter(function (x) { return x.id === v; })[0] : null; }
  function basePrice() { var p = P.price; keys.forEach(function (k) { var v = vis(k) && selVal(k); if (v && v.price) p = v.price; }); return p; }
  function upSum() { var n = 0; keys.forEach(function (k) { var v = vis(k) && selVal(k); if (v && v.add) n += v.add; }); return n; }
  function exSum() { return extras.reduce(function (n, e) { return n + (ex[e.id] ? e.price : 0); }, 0); }
  function kind() { return mode === 'one' ? 'one-off' : 'prepaid'; }
  function plan() { return prepaid.filter(function (p) { return p.id === purchase; })[0]; }
  function perBox() { return exSum() + upSum(); }
  function perBoxPrice(pl) { return r2(P.price * (1 - pl.save)); }
  function planTotal(pl) { return r2((perBoxPrice(pl) + perBox()) * pl.months); }
  function unit() {
    if (kind() === 'prepaid') return planTotal(plan());
    return r2(basePrice() + perBox());
  }
  function postage() { return true; }
  function isAge() { return !!P.ageRestricted || keys.some(function (k) { var v = vis(k) && selVal(k); return v && v.ageRestricted; }); }
  function purchaseLabel() { return kind() === 'prepaid' ? 'Subscription \u00b7 ' + plan().months + ' months' : 'One-time'; }
  function hash(s) { var h = 5381; for (var i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return (h >>> 0).toString(36); }
  function textVal(k) { var v = sel[k]; return v && String(v).trim() ? String(v).trim() : ''; }
  function missing() { return vKeys.concat(pKeys).filter(function (k) { return defs[k].req && vis(k) && !sel[k]; }); }

  /* ---------- markup ---------- */
  function groupHTML(k) {
    var d = defs[k], body = '', legend = esc(d.label) + (d.req ? ' <span class="req" aria-hidden="true">*</span><span class="sr"> (required)</span>' : '') + (d.note ? '<small>' + esc(d.note) + '</small>' : '');
    if (d.type === 'text') {
      body = '<textarea class="fld" id="f_' + k + '" data-text="' + k + '" rows="' + d.rows + '"' + (d.max ? ' maxlength="' + d.max + '"' : '') + ' placeholder="' + esc(d.ph || '') + '" aria-describedby="h_' + k + '"></textarea><p class="hint" id="h_' + k + '">' + esc(d.hint) + '</p>';
    } else if (d.type === 'line') {
      body = '<input class="fld one-line" type="text" id="f_' + k + '" data-text="' + k + '" maxlength="60" placeholder="' + esc(d.ph || '') + '" autocomplete="off">';
    } else if (d.type === 'date') {
      var t = new Date(), min = t.getFullYear() + '-' + ('0' + (t.getMonth() + 1)).slice(-2) + '-' + ('0' + t.getDate()).slice(-2);
      body = '<input class="fld one-line" type="date" id="f_' + k + '" data-text="' + k + '" min="' + min + '" aria-describedby="h_' + k + '" style="max-width:240px"><p class="hint" id="h_' + k + '">' + esc(d.hint) + '</p>';
    } else {
      body = '<div class="ticks' + (d.cls ? ' ' + d.cls : '') + '">' + d.values.map(function (v) {
        var rid = 'o_' + k + '_' + v.id;
        return '<div class="tick"><input type="' + (d.type === 'multi' ? 'checkbox' : 'radio') + '" id="' + rid + '" name="o_' + k + '" value="' + esc(v.id) + '" data-key="' + k + '"' + (d.def === v.id ? ' checked' : '') + '><label for="' + rid + '"><span>' + esc(v.label) + (v.hint ? '<small>' + esc(v.hint) + '</small>' : '') + '</span>' + (v.add ? '<span class="pp">+A$' + v.add + '</span>' : '') + '</label></div>';
      }).join('') + '</div><div class="age" id="age_' + k + '" hidden>18+. We check your age at checkout.</div>';
    }
    return '<fieldset id="g_' + k + '" data-key="' + k + '"><legend>' + legend + '</legend>' + body + '<p class="err" id="err_' + k + '" role="alert"></p></fieldset>';
  }
  function accHTML(aid, title, inner, countId) {
    return '<div class="acc" id="acc_' + aid + '"><h2 class="acc-t"><button type="button" class="acc-h" id="ah_' + aid + '" aria-expanded="false" aria-controls="ap_' + aid + '"><span>' + title + '</span><span class="acc-n" id="' + countId + '"></span><span class="acc-i" aria-hidden="true"></span></button></h2><div class="acc-p" id="ap_' + aid + '" role="region" aria-labelledby="ah_' + aid + '" hidden>' + inner + '</div></div>';
  }
  function extrasHTML() {
    return '<div class="ticks one">' + extras.map(function (e) {
      return '<div class="tick"><input type="checkbox" id="x_' + e.id + '" data-extra="' + e.id + '"><label for="x_' + e.id + '"><span>' + esc(e.label) + '<small>' + esc(EXDESC[e.id] || '') + '</small></span><span class="pp">+A$' + e.price.toFixed(2) + '</span></label></div>';
    }).join('') + '</div>';
  }
  function purchaseHTML() {
    var rows = '<div class="opt"><input type="radio" id="p_one" name="mode" value="one" checked><label for="p_one"><b>One-time purchase</b><span id="po_one"></span></label></div>' +
      '<div class="opt"><input type="radio" id="p_sub" name="mode" value="sub"><label for="p_sub"><b>Subscribe &amp; save</b><span id="po_sub"></span></label></div>';
    return rows + '<div class="plan" id="planWrap" hidden><label for="plan">Choose your subscription</label><select id="plan">' + prepaid.map(function (o) { return '<option value="' + o.id + '"' + (o.id === DEFPLAN ? ' selected' : '') + '>' + o.months + ' months: save ' + Math.round(o.save * 100) + '%</option>'; }).join('') + '</select><p class="hint">' + esc(SUB.note) + '</p><p class="hint" id="pay3" hidden>Pay in 3 available at checkout</p></div>';
  }
  function dateStr(d) { return ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][d.getDay()] + ' ' + d.getDate() + ' ' + MON3[d.getMonth()]; }
  var C = D.shipDates(), shipDate = C.ship;
  var plain = strip(P.short || '');


  function callNo(p) { var n = (p.id || '').split('').reduce(function (a, c) { return (a * 31 + c.charCodeAt(0)) % 900; }, 7) + 100; return 'BB ' + n + '.' + (n % 90 + 10) + ' · ' + (p.id || '').slice(0, 2).toUpperCase() + '-' + ('0' + (n % 40 + 1)).slice(-2); }
  var REVIEWS = [
    ['Jess M.', 'Fitzroy VIC', 'The Lighthouse Keeper\'s Rival', 'Cried on the 86 tram, no regrets. The chai was better than the one I make at home, which I resent.', 5],
    ['Priya S.', 'Parramatta NSW', 'Salt and Second Chances', 'I ticked spice 3 and got spice 3. Finally a shop that reads the form.', 5],
    ['Hannah T.', 'Fremantle WA', 'A Cold Case for Mrs Pettigrew', 'Named the culprit by page 90, was wrong, was thrilled. The tabs in the annotation kit got a workout.', 5],
    ['Mel K.', 'Hobart TAS', 'The Thorn Between Crowns', 'Sprayed edges. I gasped out loud in the lounge room. I am thirty-four.', 5]
  ];
  function reviewsHTML(list) {
    return list.map(function (r) { return '<article class="rv"><div class="who"><b>' + esc(r[0]) + '</b><span>' + esc(r[1]) + '</span>' + D.stars(r[4]) + '</div><div><cite>' + esc(r[2]) + '</cite><p>' + esc(r[3]) + '</p></div></article>'; }).join('');
  }
  function howHTML() {
    var st = [['Choose', 'Pick your genre and your drink. Not sure? Tick "Surprise me".'], ['We pack', 'We wrap a Blind Date with a Book with your merch and drink, and post it on the 28th.'], ['It arrives', 'One-off, or a new book and drink each month if you subscribe. Skip or cancel before the 20th.']];
    return '<ol class="how">' + st.map(function (x, i) { return '<li><span class="lab">Step ' + (i + 1) + '</span><h3>' + x[0] + '</h3><p>' + x[1] + '</p></li>'; }).join('') + '</ol>';
  }
  function deliveryHTML() {
    var r = (S.shipping && S.shipping.rates) || { standardMetro: 9.95, standardRegional: 12.95 };
    return '<dl class="terms"><div><dt>One-time</dt><dd>A$' + r.standardMetro.toFixed(2) + ' metro, A$' + r.standardRegional.toFixed(2) + ' regional.</dd></div><div><dt>Subscribers</dt><dd>Postage applies to every box, from A$9.95 per box.</dd></div><div><dt>Posts</dt><dd>The 28th of each month. Order by the 20th to be in.</dd></div><div><dt>Takes</dt><dd>2 to 6 business days by Australia Post. You get a tracking email.</dd></div></dl>';
  }
  function faqHTML() {
    var q = [
      ['What is in a bundle?', 'The merch listed under "What\'s inside", a Blind Date with a Book wrapped in your genre, and the drink you choose. Add-ons are optional.'],
      ['Can I choose the book?', 'You choose the genre and spice level, and we choose the actual book so it stays a surprise.'],
      ['Can I subscribe?', 'Yes. Any bundle can be bought once or as a 3, 6 or 12 month subscription. You get a new book and drink each month in the bundle\'s style, and a saving of 5%, 10% or 15%.'],
      ['Can I skip or cancel?', 'Skip or cancel before the 20th from your account. No fee and no phone call.'],
      ['How long does delivery take?', 'We post on the 28th. Australia Post then takes 2 to 6 business days, depending on where you live.'],
      ['Can I send it as a gift?', 'Yes. Tick "Gift wrap & note" and write your message. We wrap it and handwrite the card.']
    ];
    return '<div class="faq">' + q.map(function (x) { return '<details><summary>' + esc(x[0]) + '</summary><p>' + esc(x[1]) + '</p></details>'; }).join('') + '</div>';
  }

  var coll = (S.seasons || []).filter(function (c) { return c.id === P.season; })[0];
  var imgs = P.images || [];
  var gal = '<div class="cardrec"><div class="callno"><span>' + esc(callNo(P)) + '</span>' + (P.badge ? '<span class="badge">' + esc(P.badge) + '</span>' : '') + '</div>' +
    '<div class="track" id="track" tabindex="0" aria-label="Pictures of ' + esc(strip(P.name)) + ', swipe for more">' + imgs.map(function (s, i) { return '<div class="slide"><img src="' + esc(s) + '" alt="' + esc(strip(P.name)) + ', picture ' + (i + 1) + ' of ' + imgs.length + '" width="640" height="480"' + (i ? ' loading="lazy"' : '') + '></div>'; }).join('') + '</div>' +
    (imgs.length > 1 ? '<div class="thumbs" role="group" aria-label="Pictures">' + imgs.slice(0, 4).map(function (s, i) { return '<button type="button" data-i="' + i + '" aria-pressed="' + (i === 0) + '" aria-label="Show picture ' + (i + 1) + ' of ' + imgs.length + '"><img src="' + esc(s) + '" alt="" width="54" height="40"></button>'; }).join('') + '</div>' : '') + '</div>';

  var ratingHTML = P.rating ? '<p class="rate"><a href="designs/d-bookshop/product.html' + location.search + '#reviews">' + D.stars(P.rating) + ' <span>' + P.rating.toFixed(1) + ' &middot; ' + P.reviews + ' reviews</span></a></p>' : '';
  var variantsHTML = vKeys.map(groupHTML).join('');

  root.innerHTML =
    '<p class="crumbs"><a href="' + DIR + 'index.html">Home</a> / <a href="' + DIR + 'shop.html' + (coll ? '?season=' + encodeURIComponent(coll.id) : '') + '">' + esc(coll ? strip(coll.name) : 'Shop') + '</a> / ' + esc(strip(P.name)) + '</p>' +
    '<div class="pd"><aside class="rec" aria-label="Pictures">' + gal + '</aside>' +
    '<div class="buyc"><h1>' + esc(strip(P.name)) + '</h1>' + ratingHTML +
    '<p class="price">' + 'A$' + P.price.toFixed(2) + (P.compareAt ? ' <s>A$' + P.compareAt.toFixed(2) + '</s>' : '') + '</p><p class="plainline">' + esc(plain) + '</p>' +
    '<form class="slip" id="pdForm" novalidate aria-label="Build your bundle"><div class="req-note"><span class="req" aria-hidden="true">*</span> required</div>' +
    '<div class="slipbody">' + variantsHTML +
    '<fieldset id="g_addons"><legend>Add-ons <small>optional, charged each month on a subscription</small></legend>' + extrasHTML() + '</fieldset>' + gKeys.map(groupHTML).join('') +
    '<fieldset class="how" id="g_purchase"><legend>How would you like it?</legend>' + purchaseHTML() + '</fieldset>' +
    '<div class="fee" aria-live="polite"><div><span class="lab">Total</span> <span class="amt" id="amt"></span></div><p class="brk" id="brk"></p><p class="ap" id="ap" hidden></p></div>' +
    '<p class="consent" id="consent" hidden></p>' +
    '<div class="buy"><div class="qty" id="qtyBox" role="group" aria-label="Quantity"><button type="button" id="qm" aria-label="Fewer">&minus;</button><output id="qv">1</output><button type="button" id="qp" aria-label="More">+</button></div>' +
    '<button type="submit" class="btn big" id="pdAdd"><span>Add to cart</span><small>into your cart</small></button><button type="button" class="btn alt big" id="pdBuy">Buy now</button></div>' +
    '<p class="todo" id="todo" role="status"></p>' +
    '<p class="trust">Skip or cancel before the 20th &middot; Ships from Australia &middot; Secure checkout</p>' +
    '</div></form></div></div>';

  /* sticky mobile bar */
  var bar = document.createElement('div'); bar.className = 'sbar'; bar.id = 'sbar';
  bar.innerHTML = '<div><span class="lab">Total</span><b id="sbAmt"></b></div><button type="button" class="btn" id="sbAdd">Add to cart</button>';
  document.body.appendChild(bar);

  /* below the columns */
  var main = document.getElementById('main');
  function section(cls, idAttr, html) { var s = document.createElement('section'); s.className = cls; if (idAttr) s.id = idAttr; s.innerHTML = '<div class="wrap">' + html + '</div>'; main.appendChild(s); return s; }
  var inside = (P.includes || []).map(strip).filter(Boolean);
  section('s tight below', 'inside', '<div class="inside"><div class="copy"><span class="lab">What\'s inside</span><h2 style="margin:8px 0 18px">' + esc(strip(P.name)) + '</h2>' + (P.description || '') + '</div><div class="slipbox"><h3>In the parcel</h3><ul>' + inside.map(function (x) { return '<li><span>' + esc(x) + '</span></li>'; }).join('') + '</ul></div></div>');
  section('s tight below alt', 'how', '<span class="lab">How it works</span><h2 style="margin:8px 0 22px">Three steps</h2>' + howHTML());
  section('s tight below', 'delivery', '<span class="lab">Delivery and postage</span><h2 style="margin:8px 0 18px">When it arrives</h2>' + deliveryHTML());
  var revs = REVIEWS;
  if (revs.length) section('s tight below alt', 'reviews', '<span class="lab">Reader reviews</span><h2 style="margin:8px 0 18px">Reviews</h2><div class="comments">' + reviewsHTML(revs) + '</div>');
  section('s tight below', 'faq', '<span class="lab">Questions</span><h2 style="margin:8px 0 18px">Quick answers</h2>' + faqHTML());

  var rel = (P.related || []).map(function (r) { return (S.products || []).filter(function (x) { return x.id === r; })[0]; }).filter(Boolean).slice(0, 4);
  if (rel.length) {
    var sec = document.createElement('section'); sec.className = 'related'; sec.setAttribute('aria-labelledby', 'relH');
    sec.innerHTML = '<div class="wrap"><span class="lab">You may also like</span><h2 id="relH" style="margin:8px 0 30px">On the same table</h2><div class="relgrid">' + rel.map(function (p) { return D.card(p); }).join('') + '</div></div>';
    main.appendChild(sec);
  }

  var form = document.getElementById('pdForm');
  function $(i) { return document.getElementById(i); }

  /* gallery */
  var track = $('track'), th = document.querySelector('.thumbs');
  function goto(i) { track.scrollTo({ left: i * track.clientWidth, behavior: reduce ? 'auto' : 'smooth' }); }
  if (th) {
    th.addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) goto(+b.getAttribute('data-i')); });
    var tmr; track.addEventListener('scroll', function () {
      clearTimeout(tmr); tmr = setTimeout(function () {
        var i = Math.round(track.scrollLeft / Math.max(1, track.clientWidth));
        Array.prototype.forEach.call(th.children, function (x, n) { x.setAttribute('aria-pressed', n === i); });
      }, 60);
    });
  }

  /* accordions */
  function setAcc(aid, open) { var b = $('ah_' + aid), p = $('ap_' + aid); if (!b) return; b.setAttribute('aria-expanded', open); p.hidden = !open; }
  Array.prototype.forEach.call(document.querySelectorAll('.acc-h'), function (b) {
    b.addEventListener('click', function () { setAcc(b.id.slice(3), b.getAttribute('aria-expanded') !== 'true'); });
  });

  /* ---------- live update ---------- */
  function update() {
    [vKeys, pKeys, gKeys].forEach(function (list) { list.forEach(function (k) {
      var g = $('g_' + k), v = vis(k);
      if (!v && (sel[k] && (!Array.isArray(sel[k]) || sel[k].length) && !defs[k].def)) {
        sel[k] = defs[k].type === 'multi' ? [] : undefined;
        Array.prototype.forEach.call(g.querySelectorAll('input,textarea'), function (i) { if (i.type === 'radio' || i.type === 'checkbox') i.checked = false; else i.value = ''; });
      }
      g.hidden = !v;
      var ag = $('age_' + k), cur = v && selVal(k);
      if (ag) ag.hidden = !(cur && cur.ageRestricted);
      if (defs[k].type === 'multi' && defs[k].max) {
        var full = sel[k].length >= defs[k].max;
        Array.prototype.forEach.call(g.querySelectorAll('input'), function (i) { i.disabled = full && !i.checked; });
      }
    }); });
    var k = kind(), u = unit();
    var exs = exSum();
    var one = r2(basePrice() + perBox());
    $('po_one').textContent = formatAUD(one) + ', postage from A$9.95';
    $('po_sub').textContent = 'from ' + money(perBoxPrice(prepaid[prepaid.length - 1])) + ' a box + postage';
    $('planWrap').hidden = mode !== 'sub';
    $('pay3').hidden = !(k === 'prepaid' && SUB.payInThree);
    var lock = k !== 'one-off'; if (lock) qty = 1;
    $('qtyBox').hidden = lock; $('qv').textContent = qty;
    $('qm').disabled = qty <= 1; $('qp').disabled = qty >= 99;
    var tot = r2(u * qty);
    $('amt').textContent = formatAUD(tot); $('sbAmt').textContent = formatAUD(tot);
    var parts = [], pl = k === 'prepaid' ? plan() : null;
    parts.push('bundle ' + formatAUD(pl ? perBoxPrice(pl) : P.price) + (pl ? ' a box after ' + Math.round(pl.save * 100) + '% off' : ''));
    if (exs) parts.push('add-ons ' + formatAUD(exs) + (pl ? ' a box' : ''));
    var brk = parts.join(' + ');
    if (pl) brk += ', × ' + pl.months + ' months. One payment, + postage per box.';
    else { if (qty > 1) brk = '(' + brk + ') × ' + qty; brk += '. Postage from A$9.95 is added at checkout.'; }
    $('brk').textContent = brk;
    var ap = $('ap'); ap.hidden = false; ap.textContent = 'or 4 payments of ' + formatAUD(tot / 4) + ' with Afterpay' + (pl && SUB.payInThree ? '. Pay in 3 available at checkout.' : '.');
    var c = $('consent');
    if (pl) { c.hidden = false; c.textContent = 'One payment of ' + formatAUD(u) + ' today covers ' + pl.months + ' monthly bundles. ' + SUB.note; }
    else c.hidden = true;
    var m = missing();
    $('todo').textContent = m.length ? 'Still to choose: ' + m.map(function (x) { return defs[x].short.toLowerCase(); }).join(', ') + '.' : '';
  }

  form.addEventListener('change', function (e) {
    var t = e.target, k = t.getAttribute('data-key');
    if (k) {
      var d = defs[k];
      if (d.type === 'multi') sel[k] = Array.prototype.map.call(form.querySelectorAll('input[name="o_' + k + '"]:checked'), function (i) { return i.value; });
      else sel[k] = t.value;
      $('err_' + k).textContent = ''; $('g_' + k).classList.remove('bad');
    } else if (t.hasAttribute('data-extra')) ex[t.getAttribute('data-extra')] = t.checked;
    else if (t.name === 'mode') { mode = t.value; purchase = mode === 'one' ? 'one-time' : $('plan').value; }
    else if (t.id === 'plan') purchase = t.value;
    update();
  });
  form.addEventListener('input', function (e) { var t = e.target.getAttribute('data-text'); if (t) { sel[t] = e.target.value; update(); } });
  $('qm').addEventListener('click', function () { qty = Math.max(1, qty - 1); update(); });
  $('qp').addEventListener('click', function () { qty = Math.min(99, qty + 1); update(); });

  /* ---------- add to cart ---------- */
  function validate() {
    var first = null;
    vKeys.concat(pKeys).forEach(function (k) {
      var d = defs[k], g = $('g_' + k), er = $('err_' + k);
      if (d.req && vis(k) && !sel[k]) { er.textContent = 'Please choose your ' + d.short.toLowerCase() + '.'; g.classList.add('bad'); if (!first) first = g; }
      else { er.textContent = ''; g.classList.remove('bad'); }
    });
    if (first) {
      first.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
      var i = first.querySelector('input'); if (i) i.focus({ preventScroll: true });
      showToast('Please choose the options marked *.', 'error'); return false;
    }
    return true;
  }
  function build() {
    var ids = {}, labels = {};
    keys.forEach(function (k) {
      var d = defs[k]; if (!vis(k)) return; var v = sel[k];
      if (d.type === 'text' || d.type === 'date' || d.type === 'line') { if (textVal(k)) { ids[k] = textVal(k); labels[d.short] = textVal(k); } return; }
      if (d.type === 'multi') { if (v && v.length) { ids[k] = v.slice(); labels[d.short] = v.map(function (x) { return d.values.filter(function (y) { return y.id === x; })[0].label; }).join(', '); } return; }
      var o = selVal(k); if (o) { ids[k] = o.id; labels[d.short] = o.label; }
    });
    var xs = extras.filter(function (e) { return ex[e.id]; }), k = kind();
    var meta = { options: ids, optionLabels: labels, extras: xs.map(function (e) { return e.id; }), extraLabels: xs.map(function (e) { return e.label; }),
      purchase: purchase, purchaseLabel: purchaseLabel(), planType: k, payInThree: !!(SUB.payInThree && k === 'prepaid'), ageRestricted: isAge() };
    if (k === 'prepaid') meta.months = plan().months;
    return { id: P.id + '|' + hash(JSON.stringify([ids, meta.extras, purchase])), kind: 'product', productId: P.id, name: strip(P.name), price: unit(), qty: qty, image: imgs[0], meta: meta };
  }
  function addToCart(go) {
    if (P.soldOut) { showToast('Sorry, this one is sold out.', 'error'); return; }
    if (!validate()) return;
    var item = build(); Cart.add(item); if (go) { location.href = DIR + 'checkout.html'; return; } confirmBox(item);
  }
  form.addEventListener('submit', function (e) { e.preventDefault(); addToCart(); });
  $('sbAdd').addEventListener('click', function () { addToCart(); });
  $('pdBuy').addEventListener('click', function () { addToCart(true); });

  /* sticky bar shows once the main button is off screen */
  var addBtn = $('pdAdd');
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (en) { document.body.classList.toggle('sbar-on', !en[0].isIntersecting); }, { threshold: 0 }).observe(addBtn);
  }

  function confirmBox(it) {
    var back = document.activeElement;
    var ov = document.createElement('div'); ov.className = 'co-ov';
    var lines = Object.keys(it.meta.optionLabels).slice(0, 8).map(function (k) { return '<li>' + esc(k) + ': ' + esc(it.meta.optionLabels[k]) + '</li>'; }).join('');
    ov.innerHTML = '<div class="co-box" role="dialog" aria-modal="true" aria-labelledby="coH"><div class="in"><h2 id="coH">Added to your cart</h2><ul><li>' + esc(it.name) + ' x ' + it.qty + '</li><li>' + esc(it.meta.purchaseLabel) + '</li>' + lines + '<li><b>' + formatAUD(it.price * it.qty) + '</b></li></ul><div class="acts"><a class="btn" href="' + DIR + 'cart.html" id="coCart">View cart</a><button type="button" class="btn alt" id="coKeep">Keep browsing</button></div></div></div>';
    document.body.appendChild(ov);
    var a = $('coCart'), b = $('coKeep');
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
