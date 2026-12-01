/* A — Due Date: shared header/footer + homepage */
(function () {
  'use strict';
  var S = window.SITE || {};
  var DIR = 'designs/a-due-date/';
  var MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  var MON3 = MONTHS.map(function (m) { return m.slice(0, 3); });
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function esc(s) { return window.escapeHTML ? window.escapeHTML(s) : String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  /* next cut-off (20th, 11:59pm) and ship date (28th) */
  function cycle() {
    var now = new Date(), y = now.getFullYear(), m = now.getMonth();
    var cut = new Date(y, m, 20, 23, 59, 59);
    if (now > cut) { m++; if (m > 11) { m = 0; y++; } cut = new Date(y, m, 20, 23, 59, 59); }
    return { cut: cut, y: y, m: m, boxNo: (y - 2025) * 12 + m + 1 };
  }
  var C = cycle();
  window.DueDate = { cycle: cycle, MONTHS: MONTHS, MON3: MON3, DIR: DIR };

  /* ---------- header + footer ---------- */
  var page = document.body.getAttribute('data-page');
  var inkSvg = '<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><filter id="ink" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="4" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="2.2"/></filter></svg>';
  function cartN() { var n = window.Cart ? Cart.count() : 0; return pad(n); }
  var hdr = document.getElementById('lib-header');
  if (hdr) {
    var cols = S.collections || [];
    var ddItems = cols.map(function (c) { return '<li><a href="' + DIR + 'shop.html?c=' + encodeURIComponent(c.id) + '">' + esc(strip(c.name)) + '</a></li>'; }).join('') + '<li><a href="' + DIR + 'shop.html">Shop all</a></li>';
    var acct = 'Sign in';
    try { if (localStorage.getItem('cc_demo_user')) acct = 'Account'; } catch (e) {}
    var cur = function (k) { return page === k ? ' class="here" aria-current="page"' : ''; };
    var navLinks =
      '<li class="has-dd"><button type="button" class="dd-btn" aria-expanded="false" aria-haspopup="true">Shop <i class="fa-solid fa-chevron-down" aria-hidden="true"></i></button><ul class="dd-menu">' + ddItems + '</ul></li>' +
      '<li><a href="' + DIR + 'product.html?id=book-brew-box"' + cur('product') + '>Book &amp; Brew Box</a></li>' +
      '<li><a href="' + DIR + 'subscriptions.html"' + cur('subscriptions') + '>Subscriptions</a></li>' +
      '<li><a href="' + DIR + 'index.html#gift">Gifts</a></li>' +
      '<li><a href="' + DIR + 'about.html"' + cur('about') + '>About</a></li>' +
      '<li><a href="' + DIR + 'faq.html"' + cur('faq') + '>FAQ</a></li>';
    hdr.innerHTML = inkSvg +
      '<div class="ann">Free postage on subscriptions &middot; Order by the 20th for this month\'s box</div>' +
      '<div class="lib-in">' +
      '<button type="button" class="tool menu-btn" id="menuBtn" aria-expanded="false" aria-controls="mainNav" aria-label="Open menu"><i class="fa-solid fa-bars" aria-hidden="true"></i></button>' +
      '<a class="logo" href="' + DIR + 'index.html" aria-label="Chapter &amp; Cup, home"><b>Chapter &amp; Cup</b></a>' +
      '<nav class="main-nav" id="mainNav" aria-label="Main"><button type="button" class="tool m-close m-only" id="menuClose" aria-label="Close menu"><i class="fa-solid fa-xmark" aria-hidden="true"></i></button><ul class="nav-list">' + navLinks + '</ul>' +
      '<div class="m-bottom"><button type="button" id="mSearch"><i class="fa-solid fa-magnifying-glass" aria-hidden="true"></i> Search</button><a href="' + DIR + 'account.html" class="acct-l"><i class="fa-regular fa-user" aria-hidden="true"></i> <span>' + acct + '</span></a></div></nav>' +
      '<div class="tools"><button type="button" class="tool" id="searchBtn" aria-expanded="false" aria-controls="searchBox" aria-label="Search"><i class="fa-solid fa-magnifying-glass" aria-hidden="true"></i></button>' +
      '<a class="tool acct-l" href="' + DIR + 'account.html" aria-label="' + acct + '"><i class="fa-regular fa-user" aria-hidden="true"></i><span class="t-txt">' + acct + '</span></a>' +
      '<a class="tool stamp-cart" href="' + DIR + 'cart.html" aria-label="Cart"><i class="fa-solid fa-bag-shopping" aria-hidden="true"></i><span class="t-txt">Cart</span><b class="cn">' + Number(cartN()) + '</b></a></div></div>' +
      '<div class="search-box" id="searchBox"><div class="in"><label class="lab" for="searchIn">Search the catalogue</label><input id="searchIn" type="search" autocomplete="off" placeholder="Search products"><ul class="s-res" id="searchRes"></ul></div></div>' +
      '<div class="scrim" id="scrim"></div>';
    var btn = document.getElementById('menuBtn'), nav = document.getElementById('mainNav'), scrim = document.getElementById('scrim');
    var sBtn = document.getElementById('searchBtn'), sBox = document.getElementById('searchBox'), sIn = document.getElementById('searchIn'), sRes = document.getElementById('searchRes');
    var dd = hdr.querySelector('.has-dd'), ddb = dd.querySelector('.dd-btn');
    function setMenu(o) { nav.classList.toggle('open', o); scrim.classList.toggle('open', o); btn.setAttribute('aria-expanded', o); if (o) { document.getElementById('menuClose').focus(); } else { btn.focus(); } }
    function setDD(o) { dd.classList.toggle('open', o); ddb.setAttribute('aria-expanded', o); }
    function setSearch(o) { sBox.classList.toggle('open', o); sBtn.setAttribute('aria-expanded', o); if (o) sIn.focus(); }
    btn.addEventListener('click', function () { setMenu(true); });
    document.getElementById('menuClose').addEventListener('click', function () { setMenu(false); });
    scrim.addEventListener('click', function () { setMenu(false); });
    ddb.addEventListener('click', function () { setDD(!dd.classList.contains('open')); });
    sBtn.addEventListener('click', function () { setSearch(!sBox.classList.contains('open')); });
    document.getElementById('mSearch').addEventListener('click', function () { setMenu(false); setSearch(true); });
    dd.addEventListener('mouseenter', function () { ddb.setAttribute('aria-expanded', 'true'); });
    dd.addEventListener('mouseleave', function () { ddb.setAttribute('aria-expanded', dd.classList.contains('open')); });
    document.addEventListener('click', function (e) { if (!dd.contains(e.target)) setDD(false); });
    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape') return;
      if (dd.classList.contains('open')) { setDD(false); ddb.focus(); }
      if (sBox.classList.contains('open')) { setSearch(false); sBtn.focus(); }
      if (nav.classList.contains('open')) setMenu(false);
    });
    sIn.addEventListener('input', function () {
      var q = sIn.value.trim().toLowerCase();
      if (!q) { sRes.innerHTML = ''; return; }
      var hits = (S.products || []).filter(function (p) { return strip(p.name).toLowerCase().indexOf(q) > -1; }).slice(0, 6);
      sRes.innerHTML = hits.length ? hits.map(function (p) { return '<li><a href="' + DIR + 'product.html?id=' + encodeURIComponent(p.id) + '">' + esc(strip(p.name)) + '<span>A$' + p.price.toFixed(2) + '</span></a></li>'; }).join('') : '<li class="lab" style="padding:10px 4px">No matches</li>';
    });
    var updCart = function () {
      var n = Cart.count();
      Array.prototype.forEach.call(document.querySelectorAll('.stamp-cart'), function (a) {
        a.querySelector('.cn').textContent = n; a.setAttribute('aria-label', 'Cart, ' + n + (n === 1 ? ' item' : ' items'));
      });
    };
    document.addEventListener('cart:change', updCart); updCart();
  }

  var ftr = document.getElementById('lib-footer');
  if (ftr) {
    var b = S.brand || {}, dues = '';
    for (var i = 0; i < 3; i++) {
      var mm = (C.m + i) % 12;
      dues += '<li><span>' + MONTHS[mm] + ' box</span><span>ships 28 ' + MON3[mm] + '</span></li>';
    }
    ftr.innerHTML = '<div class="wrap"><div class="grid"><div><h2>Postmarked from [suburb], Australia</h2><p>Packed by hand at [Founder name]\'s dining table, usually with a podcast on and a biscuit going soft. Questions go to a real inbox: <a href="mailto:' + esc(b.email || '') + '">' + esc(b.email || '') + '</a>.</p></div>' +
      '<div><span class="lab">Date due</span><ul class="dues">' + dues + '</ul></div>' +
      '<div><span class="lab">Reading room</span><ul><li><a href="' + DIR + 'shop.html">The whole catalogue</a></li><li><a href="' + DIR + 'shop.html?c=book-brew">Book &amp; Brew boxes</a></li><li><a href="' + DIR + 'subscriptions.html">Subscriptions</a></li><li><a href="' + DIR + 'how-it-works.html">How it works</a></li><li><a href="' + DIR + 'how-it-works.html#delivery">Delivery</a></li><li><a href="' + DIR + 'faq.html">Questions</a></li><li><a href="' + DIR + 'about.html">About</a></li><li><a href="' + DIR + 'contact.html">Contact</a></li><li><a href="' + esc(((b.socials || [])[0] || {}).url || '#') + '">Instagram</a></li></ul></div></div>' +
      '<div class="small"><span>Prices in AUD, GST included.</span><span>' + esc(b.abn || '') + '</span><span>Demo site. No real orders. Pictures are stock until the real ones arrive.</span></div></div>';
  }

  /* ---------- catalogue card ---------- */
  var CODE = { 'book-brew': 'ROM 823.92', 'blind-date': 'MYS 823.08', bundles: 'BDL 745.5', 'coffee-tea': 'BEV 641.3', accessories: 'ACC 745.59', 'gift-cards': 'GFT 000.1', subscriptions: 'SUB 658.8' };
  var PFX = { 'book-brew': 'BB', 'blind-date': 'BD', bundles: 'BU', 'coffee-tea': 'CT', accessories: 'AC', 'gift-cards': 'GC' };
  function strip(s) { return String(s || '').replace(/[\u{1F000}-\u{1FFFF}\u{2600}-\u{27BF}\u{FE0F}\u{200D}]/gu, '').replace(/\s+/g, ' ').trim(); }
  window.DueDate.strip = strip;
  window.DueDate.callNo = function (p) {
    var list = (S.products || []).filter(function (x) { return x.collection === p.collection; });
    var n = list.indexOf(p) + 1;
    return (CODE[p.collection] || 'GEN 000') + ' · ' + (PFX[p.collection] || 'XX') + '-' + pad(n);
  };
  window.DueDate.cardHTML = function (p, photo) {
    var coll = (S.collections || []).filter(function (c) { return c.id === p.collection; })[0];
    return '<a class="ic" href="' + DIR + 'product.html?id=' + encodeURIComponent(p.id) + '" data-tab="' + esc(coll ? coll.name : 'Catalogue') + '"><span class="no">' + window.DueDate.callNo(p) + '</span><h3>' + esc(strip(p.name)) + '</h3>' +
      (photo ? '<span class="ph"><img src="' + esc(p.images[0]) + '" alt="" width="360" height="240" loading="lazy"></span>' : '') +
      '<span class="pr"><span>' + (p.subscription ? 'from ' : '') + 'A$' + p.price.toFixed(2) + '</span><span>View</span></span></a>';
  };

  /* ---------- shared blocks (home + product) ---------- */
  var DD = window.DueDate;
  DD.stars = function (n) {
    var r = Math.round(n), t = '';
    for (var i = 1; i <= 5; i++) t += i <= r ? '\u2605' : '\u2606';
    return '<span class="stars" role="img" aria-label="' + n + ' out of 5 stars">' + t + '</span>';
  };
  DD.REVIEWS = [
    ['Jess M.', 'Fitzroy VIC', 'The Lighthouse Keeper\'s Rival', 'Cried on the 86 tram, no regrets. The chai was better than the one I make at home, which I resent.', 5],
    ['Priya S.', 'Parramatta NSW', 'Salt and Second Chances', 'I ticked spice 3 and got spice 3. Finally a shop that reads the form.', 5],
    ['Hannah T.', 'Fremantle WA', 'A Cold Case for Mrs Pettigrew', 'Named the culprit by page 90, was wrong, was thrilled. The tabs in the annotation kit got a workout.', 5],
    ['Mel K.', 'Hobart TAS', 'The Thorn Between Crowns', 'Sprayed edges. I gasped out loud in the lounge room. I am thirty-four.', 5]
  ];
  DD.reviewsHTML = function (list) {
    return list.map(function (r) {
      return '<article class="cm"><div class="meta">' + esc(r[0]) + '<span>' + esc(r[1]) + '</span>' + DD.stars(r[4]) + '</div><div><cite>' + esc(r[2]) + '</cite><p>' + esc(r[3]) + '</p></div></article>';
    }).join('');
  };
  DD.howHTML = function () {
    var st = [['Choose', 'Pick your book style and your drink. Not sure? Tick "Surprise me".'], ['We pack', 'We pick the book, pack it with the drink and a handwritten note, and post it on the 28th.'], ['It arrives', 'It lands by the end of the month. Skip, pause or cancel any time before the 20th.']];
    return '<ol class="how">' + st.map(function (x, i) { return '<li><span class="lab">Step ' + (i + 1) + '</span><h3>' + x[0] + '</h3><p>' + x[1] + '</p></li>'; }).join('') + '</ol>';
  };
  DD.deliveryHTML = function () {
    var r = (S.shipping && S.shipping.rates) || { standardMetro: 9.95, standardRegional: 12.95 };
    return '<dl class="terms"><div><dt>One-off</dt><dd>A$' + r.standardMetro.toFixed(2) + ' metro, A$' + r.standardRegional.toFixed(2) + ' regional.</dd></div><div><dt>Subscribers</dt><dd>Free postage on monthly and prepaid plans.</dd></div><div><dt>Posts</dt><dd>The 28th of each month. Order by the 20th to be in.</dd></div><div><dt>Takes</dt><dd>2 to 6 business days by Australia Post. You get a tracking email.</dd></div></dl>';
  };
  DD.faqHTML = function () {
    var q = [
      ['What is in a box?', 'One brand-new book in your style and format, a drink (coffee, tea or hot chocolate), a small sweet treat, a bookmark and a handwritten note. Extras like the annotation kit are optional.'],
      ['Can I choose the book?', 'You choose the style, tropes, spice level and what to avoid, and we choose the actual book so it stays a surprise. Add titles you have read and we will skip them.'],
      ['Can I skip, pause or cancel?', 'Yes. Skip, pause or cancel any month before the 20th from your account. No fee and no phone call. Prepaid plans do not renew on their own.'],
      ['How long does delivery take?', 'We post on the 28th. Australia Post then takes 2 to 6 business days, depending on where you live.'],
      ['What if I have already read it?', 'List your read books or paste your StoryGraph or Goodreads link when you personalise your box. If a repeat still slips through, message us and we will swap it.'],
      ['Can I send it as a gift?', 'Yes. Open "Make it a gift" on the box page, add their name, a note and a send date. You can also buy 3, 6 or 12 months prepaid.']
    ];
    return '<div class="faq">' + q.map(function (x) { return '<details><summary>' + esc(x[0]) + '</summary><p>' + esc(x[1]) + '</p></details>'; }).join('') + '</div>';
  };

  if (page !== 'home') return;

  /* ---------- home ---------- */
  var cutTxt = C.cut.getDate() + ' ' + MON3[C.m];
  var set = function (id, t) { var e = document.getElementById(id); if (e) e.textContent = t; };
  set('hMonth', MONTHS[C.m]); set('hNo', 'No. ' + pad(C.boxNo)); set('hDue', C.cut.getDate() + ' ' + MON3[C.m].toUpperCase());
  set('hShip', 'SHIPS 28 ' + MON3[C.m].toUpperCase()); set('bandDue', C.cut.getDate() + ' ' + MONTHS[C.m]); set('bandShip', '28 ' + MONTHS[C.m]);
  set('slotNo', 'BOX ' + pad(C.boxNo));
  var DOW = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  set('bandDay', DOW[C.cut.getDay()]);

  function tick() {
    var ms = Math.max(0, C.cut - new Date()), d = Math.floor(ms / 864e5), h = Math.floor(ms % 864e5 / 36e5), m = Math.floor(ms % 36e5 / 6e4), s = Math.floor(ms % 6e4 / 1e3);
    set('cD', pad(d)); set('cH', pad(h)); set('cM', pad(m)); set('cS', pad(s));
  }
  tick(); setInterval(tick, 1000);

  /* past boxes */
  var past = [
    ['The Lighthouse Keeper\'s Rival', 'A. M. Hartigan', 'Chai latte mix, a tin of it', 'Enemies-to-lovers, small-town. Spice 2.'],
    ['Salt and Second Chances', 'Tessa Bellweather', 'Cinnamon hot chocolate', 'Second chance, forced proximity. Spice 3.'],
    ['A Cold Case for Mrs Pettigrew', 'R. J. Okonkwo', 'Earl Grey crème, loose-leaf', 'Cosy mystery, a village fete. Closed door.'],
    ['The Thorn Between Crowns', 'Imogen Vale', 'Vanilla bean latte', 'Romantasy, slow burn, sprayed edges.']
  ];
  var tb = document.getElementById('pastRows');
  if (tb) tb.innerHTML = past.map(function (r, i) {
    var mm = (C.m - 1 - i + 24) % 12, yy = C.y - (C.m - 1 - i < 0 ? 1 : 0);
    return '<tr><td class="date">' + MON3[mm].toUpperCase() + ' ' + yy + '</td><td class="t">' + esc(r[0]) + '<small>' + esc(r[1]) + '</small></td><td>' + esc(r[2]) + '</td><td class="tags">' + esc(r[3]) + '</td></tr>';
  }).join('');

  /* inside + value */
  var inside = [['One new paperback (your style)', 27.99], ['Drink for two or three cups, your pick', 17.5], ['Something sweet, local where we can', 8], ['Bookmark, printed here in Australia', 6.95], ['Tissue, ribbon, handwritten note', 5]];
  var total = inside.reduce(function (n, x) { return n + x[1]; }, 0), price = 59.95;
  var ul = document.getElementById('insideList');
  if (ul) ul.innerHTML = inside.map(function (x) { return '<li><span>' + esc(x[0]) + '</span><span>' + x[1].toFixed(2) + '</span></li>'; }).join('');
  set('insTot', 'A$' + total.toFixed(2)); set('insPrice', 'A$' + price.toFixed(2)); set('insSave', 'A$' + (total - price).toFixed(2));

  /* shelf */
  var feat = ['book-brew-box', 'blind-date', 'tea-time-tales', 'cozy-night-in', 'romantasy-bundle', 'reading-journal', 'candle', 'gift-card'];
  var cat = document.getElementById('cat');
  if (cat) cat.innerHTML = feat.map(function (id) {
    var p = (S.products || []).filter(function (x) { return x.id === id; })[0];
    return p ? window.DueDate.cardHTML(p, true) : '';
  }).join('');

  /* comments */
  var cm = document.getElementById('comments');
  if (cm) cm.innerHTML = DD.reviewsHTML(DD.REVIEWS);
  var hm = document.getElementById('howMount'); if (hm) hm.innerHTML = DD.howHTML();
  var dm = document.getElementById('deliveryMount'); if (dm) dm.insertAdjacentHTML('beforeend', DD.deliveryHTML());
  var fm = document.getElementById('faqMount'); if (fm) fm.insertAdjacentHTML('beforeend', DD.faqHTML());
})();

/* In-page "#" links: pages use <base href="../../">, which would send "#id" links to the
   demo root. Handle them here so they scroll within the current page instead. */
document.addEventListener('click', function (e) {
  var a = e.target.closest && e.target.closest('a[href^="#"]');
  if (!a || e.defaultPrevented) return;
  e.preventDefault();
  var id = a.getAttribute('href').slice(1);
  if (!id) return;
  var t = document.getElementById(id);
  if (!t) return;
  if (!/^(A|BUTTON|INPUT|SELECT|TEXTAREA)$/.test(t.tagName) && !t.hasAttribute('tabindex')) t.setAttribute('tabindex', '-1');
  t.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  t.focus({ preventScroll: true });
  try { history.replaceState(null, '', location.pathname + location.search + '#' + id); } catch (err) {}
});
