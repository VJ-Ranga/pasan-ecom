/* Margins: shared header, footer, home page behaviour */
(function () {
  'use strict';
  var S = window.SITE || {};
  var D = 'designs/b-margins/';
  var isHome = document.body.classList.contains('page-home');
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function strip(s) { return String(s || '').replace(/[\u{1F000}-\u{1FFFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}️‍]/gu, '').replace(/\s+/g, ' ').replace(/\s+\(/g, ' (').trim(); }
  window.MG = { esc: esc, strip: strip, D: D, reduce: reduce };

  /* ---------- header: traditional e-commerce layout ---------- */
  var path = location.pathname, onProd = /product\.html$/.test(path);
  var colls = (S.collections || []).map(function (c) { return '<li role="none"><a role="menuitem" href="shop.html?c=' + encodeURIComponent(c.id) + '">' + esc(strip(c.name)) + '</a></li>'; }).join('');
  function nl(key, label, href, extra) {
    var cur = extra && extra.cur ? ' aria-current="page"' : '';
    return '<li><a class="nl" data-nav="' + key + '" href="' + href + '"' + cur + '>' + label + '</a></li>';
  }
  var navItems =
    '<li class="has-dd"><button type="button" class="nl dd-btn" aria-expanded="false" aria-controls="ddShop" data-nav="shop">Shop <i class="fa-solid fa-chevron-down" aria-hidden="true"></i></button>' +
    '<ul class="dd" id="ddShop" role="menu"><li role="none"><a role="menuitem" href="shop.html">Shop all</a></li>' + colls + '</ul></li>' +
    nl('box', 'Book &amp; Brew Box', D + 'product.html?id=book-brew-box', { cur: onProd && /id=book-brew-box/.test(location.search) }) +
    nl('subs', 'Subscriptions', 'subscriptions.html') +
    nl('gifts', 'Gifts', D + 'index.html#gift') +
    nl('about', 'About', 'about.html') +
    nl('faq', 'FAQ', D + 'index.html#faq');
  var cartLink = '<a class="hd-ic" href="cart.html" aria-label="Cart"><i class="fa-solid fa-bag-shopping" aria-hidden="true"></i><span class="hd-t">Cart</span> <span class="cart-badge" hidden>0</span></a>';
  var hdr = document.getElementById('mh-root');
  hdr.outerHTML = '<a class="skip" href="' + esc(location.pathname + location.search) + '#main">Skip to content</a>' +
    '<header class="mh"><p class="ann">Free postage on subscriptions &middot; Order by the 20th for this month\'s box</p>' +
    '<div class="bar"><button type="button" class="hd-burger" aria-label="Open menu" aria-expanded="false" aria-controls="mnav"><i class="fa-solid fa-bars" aria-hidden="true"></i></button>' +
    '<a class="logo" href="' + D + 'index.html">Chapter <span>&amp;</span> Cup</a>' +
    '<nav class="mnav" id="mnav" aria-label="Main"><button type="button" class="mnav-x" aria-label="Close menu"><i class="fa-solid fa-xmark" aria-hidden="true"></i></button><ul class="nav">' + navItems + '</ul>' +
    '<div class="mnav-foot"><a class="hd-ic" href="account.html"><i class="fa-regular fa-user" aria-hidden="true"></i> Sign in</a><button type="button" class="hd-ic hd-search-m"><i class="fa-solid fa-magnifying-glass" aria-hidden="true"></i> Search</button></div></nav>' +
    '<div class="hd-right"><button type="button" class="hd-ic hd-search" aria-label="Search" aria-expanded="false" aria-controls="hdSearch"><i class="fa-solid fa-magnifying-glass" aria-hidden="true"></i></button>' +
    '<a class="hd-ic hd-signin" href="account.html" aria-label="Sign in"><i class="fa-regular fa-user" aria-hidden="true"></i><span class="hd-t">Sign in</span></a>' + cartLink + '</div></div>' +
    '<div class="hd-sbox" id="hdSearch" hidden><form role="search" onsubmit="return false"><label class="sr-only" for="hdQ">Search products</label><input id="hdQ" type="search" placeholder="Search books, boxes, mugs" autocomplete="off"></form><ul class="hd-res" id="hdRes"></ul></div>' +
    '<div class="scrim" hidden></div></header>';

  (function () {
    var root = document.querySelector('.mh'), ddb = root.querySelector('.dd-btn'), li = ddb.parentNode, mnav = root.querySelector('.mnav');
    var burger = root.querySelector('.hd-burger'), scrim = root.querySelector('.scrim'), sb = root.querySelector('.hd-search'), box = document.getElementById('hdSearch');
    var q = document.getElementById('hdQ'), res = document.getElementById('hdRes'), hoverT;
    function dd(open) { ddb.setAttribute('aria-expanded', open ? 'true' : 'false'); li.classList.toggle('open', open); }
    function menu(open) { mnav.classList.toggle('open', open); burger.setAttribute('aria-expanded', open ? 'true' : 'false'); scrim.hidden = !open; document.body.classList.toggle('no-scroll', open); if (open) mnav.querySelector('.mnav-x').focus(); else if (document.activeElement && mnav.contains(document.activeElement)) burger.focus(); }
    function search(open) { box.hidden = !open; sb.setAttribute('aria-expanded', open ? 'true' : 'false'); if (open) q.focus(); }
    ddb.addEventListener('click', function () { if (window.innerWidth >= 992 && li.matches(':hover')) { dd(true); return; } dd(!li.classList.contains('open')); }); // hover already opened it: a click keeps it open
    li.addEventListener('mouseenter', function () { if (window.innerWidth >= 992) { clearTimeout(hoverT); dd(true); } });
    li.addEventListener('mouseleave', function () { if (window.innerWidth >= 992) { hoverT = setTimeout(function () { dd(false); }, 120); } });
    burger.addEventListener('click', function () { menu(true); });
    mnav.querySelector('.mnav-x').addEventListener('click', function () { menu(false); });
    scrim.addEventListener('click', function () { menu(false); });
    sb.addEventListener('click', function () { search(box.hidden); });
    root.querySelector('.hd-search-m').addEventListener('click', function () { menu(false); search(true); });
    mnav.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('a') && !e.target.closest('.dd-btn')) menu(false); });
    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape') return;
      if (li.classList.contains('open')) { dd(false); ddb.focus(); }
      if (mnav.classList.contains('open')) menu(false);
      if (!box.hidden) { search(false); sb.focus(); }
    });
    document.addEventListener('click', function (e) {
      if (!li.contains(e.target)) dd(false);
      if (!box.hidden && !box.contains(e.target) && !sb.contains(e.target) && !e.target.closest('.hd-search-m')) search(false);
    });
    q.addEventListener('input', function () {
      var t = q.value.trim().toLowerCase();
      if (!t) { res.innerHTML = ''; return; }
      var hits = (S.products || []).filter(function (p) { return strip(p.name).toLowerCase().indexOf(t) > -1; }).slice(0, 6);
      res.innerHTML = hits.length ? hits.map(function (p) { return '<li><a href="' + D + 'product.html?id=' + encodeURIComponent(p.id) + '"><img src="' + esc(p.images[0]) + '" alt="" width="40" height="40"><span>' + esc(strip(p.name)) + '</span><b>' + formatAUD(p.price) + '</b></a></li>'; }).join('') : '<li class="none">No matches for "' + esc(q.value.trim()) + '"</li>';
    });
    window.addEventListener('resize', function () { if (window.innerWidth >= 992 && mnav.classList.contains('open')) menu(false); });
  })();

  function badge() {
    var n = window.Cart ? Cart.count() : 0;
    Array.prototype.forEach.call(document.querySelectorAll('.cart-badge'), function (b) { b.textContent = n; b.hidden = !n; });
  }
  document.addEventListener('cart:change', badge); badge();

  /* ---------- footer ---------- */
  document.getElementById('mf-root').outerHTML =
    '<footer class="mf"><div class="mf-in"><div class="mf-sign"><p class="hand">Thanks for reading this far.</p><p>Chapter &amp; Cup is [Founder name], one kitchen table in [Suburb], and a very patient postie. Placeholder brand, waiting on client.</p></div>' +
    '<nav aria-label="Footer"><ul><li><a href="shop.html">Shop</a></li><li><a href="faq.html">Questions</a></li><li><a href="contact.html">Write to us</a></li><li><a href="about.html">About</a></li><li><a href="cart.html">Cart</a></li></ul></nav>' +
    '<p class="mf-fine">Prices in AUD, GST included. Posted Australia-wide. Set in DM Serif Display, Literata and Caveat.</p></div></footer>';

  /* ---------- dates ---------- */
  var MON = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  var DAY = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  var now = new Date();
  var cut = new Date(now.getFullYear(), now.getMonth(), 20, 23, 59, 59);
  if (now > cut) cut = new Date(now.getFullYear(), now.getMonth() + 1, 20, 23, 59, 59);
  var ship = new Date(cut.getFullYear(), cut.getMonth(), 28);
  function ord(n) { var v = n % 100; return n + (['th', 'st', 'nd', 'rd'][(v - 20) % 10] || ['th', 'st', 'nd', 'rd'][v] || 'th'); }
  function long(d) { return DAY[d.getDay()] + ' ' + ord(d.getDate()) + ' ' + MON[d.getMonth()]; }
  function short(d) { return DAY[d.getDay()] + ' ' + d.getDate() + ' ' + MON[d.getMonth()].slice(0, 3); }
  function fill(sel, txt) { Array.prototype.forEach.call(document.querySelectorAll(sel), function (e) { e.textContent = txt; }); }
  window.MG.d = { cutLong: long(cut), cutShort: short(cut), shipLong: long(ship), shipShort: short(ship), month: MON[cut.getMonth()] };
  if (isHome) {
  fill('[data-cutoff-long]', long(cut)); fill('[data-cutoff-short]', short(cut));
  fill('[data-ship-long]', long(ship)); fill('[data-ship-short]', short(ship));
  fill('[data-month-name]', MON[cut.getMonth()]);
  }

  /* ---------- shared content ---------- */
  function stars(n) { var r = Math.round(n * 2) / 2; return '<span class="stars" style="--p:' + Math.round(n / 5 * 100) + '%" aria-hidden="true">&#9733;&#9733;&#9733;&#9733;&#9733;</span><span class="sr-only">' + n + ' out of 5 stars</span>'; }
  window.MG.stars = stars;
  window.MG.faq = [
    ['What is in a box?', 'One paperback in the style you pick, a hot drink (coffee, tea or hot chocolate), a small treat, a bookmark and a handwritten note. It is worth about A$74 at RRP and costs A$59.95.'],
    ['Can I choose the book?', 'You choose the style, up to three tropes, the spice level and the books you have already read. We choose the actual title, and it stays a surprise until the box arrives.'],
    ['Can I skip, pause or cancel?', 'Yes. Skip, pause or cancel any month before the 20th, online, no phone call. Prepaid plans run their 3, 6 or 12 months and do not renew by themselves.'],
    ['How long does delivery take?', 'Boxes post on the 28th with Australia Post and land 2 to 6 business days later. Order by the 20th to get that month\'s box.'],
    ['What if I have already read it?', 'Paste your StoryGraph or Goodreads link, or type your read titles, under "Personalise your box" and we check against it. If a double still slips through, email us and we will swap it.'],
    ['Can I send it as a gift?', 'Yes. Add a recipient, a note in our handwriting and a send date on the product page. You can also gift a single box or a 3, 6 or 12 month subscription.']
  ];
  window.MG.faqHTML = function () { return window.MG.faq.map(function (f) { return '<details><summary>' + esc(f[0]) + '</summary><p>' + esc(f[1]) + '</p></details>'; }).join(''); };
  window.MG.reviews = [
    [5, 'Finished <i>The Orchard Wars</i> in one sitting and the chai was still warm. Sulked all Monday.', 'Jess, Fitzroy VIC. October box'],
    [5, 'I would have DNF\'d <i>Murder at the Mulberry Tea Rooms</i> if I had picked it myself. Glad I did not, the ending is so petty and so good.', 'Sophie, New Farm QLD. September box'],
    [5, 'Gave my sister the Blind Date wrapped one. She tabbed <i>The Thornwood Bargain</i> to bits and wants the hardcover now.', 'Mia, Newtown NSW. Gift order'],
    [4, '<i>Wrong Number, Right Man</i> was great, the vanilla chai was a bit sweet for me. Marked "not sweet" next time and it was perfect.', 'Ella, Subiaco WA. August box']
  ];
  window.MG.reviewsHTML = function () { return '<ul class="margins-list">' + window.MG.reviews.map(function (r) { return '<li><p class="rv-s">' + stars(r[0]) + '</p><p>' + r[1] + '</p><p class="who">' + esc(r[2]) + '</p></li>'; }).join('') + '</ul>'; };
  window.MG.delivery = '<ul class="plain"><li>One-off boxes: A$9.95 metro, A$12.95 regional.</li><li>Subscriptions and prepaid plans: free postage.</li><li>Boxes post on the 28th. Order by the 20th.</li><li>Australia Post, 2 to 6 business days. Posted Australia-wide.</li></ul>';
  window.MG.receiptItems = [
    ['Paperback, special edition with sprayed edges', 32.99],
    ['Loose-leaf chai blend, 100 g tin', 16.50],
    ['Soy candle, small', 9.00],
    ['Treat: salted shortbread, 6 pieces', 8.50],
    ['Bookmark and four page tabs', 7.00],
    ['Handwritten note', 0]
  ];
  window.MG.receiptRows = function () {
    var items = window.MG.receiptItems, total = items.reduce(function (n, i) { return n + i[1]; }, 0), price = 59.95;
    return { body: items.map(function (i) { return '<tr><td>' + esc(i[0]) + '</td><td class="r">' + (i[1] ? formatAUD(i[1]) : 'free') + '</td></tr>'; }).join(''),
      foot: '<tr><td>Everything above</td><td class="r">' + formatAUD(total) + '</td></tr><tr class="you"><td>You pay</td><td class="r">' + formatAUD(price) + '</td></tr><tr><td colspan="2" class="save"><span class="hl">That is ' + formatAUD(total - price) + ' back in your pocket</span>, before shipping.</td></tr>' };
  };

  if (!isHome) return;

  function tick() {
    var ms = Math.max(0, cut - new Date()), m = Math.floor(ms / 60000);
    var d = Math.floor(m / 1440), h = Math.floor((m % 1440) / 60), mi = m % 60;
    function p(n) { return n < 10 ? '0' + n : '' + n; }
    document.querySelector('[data-cd="d"]').textContent = p(d);
    document.querySelector('[data-cd="h"]').textContent = p(h);
    document.querySelector('[data-cd="m"]').textContent = p(mi);
    document.getElementById('cdSr').textContent = d + ' days, ' + h + ' hours and ' + mi + ' minutes until orders close.';
  }
  tick(); setInterval(tick, 30000);

  /* ---------- receipt ---------- */
  var rr = window.MG.receiptRows();
  document.getElementById('receiptBody').innerHTML = rr.body;
  document.getElementById('receiptFoot').innerHTML = rr.foot;
  document.getElementById('faqList').innerHTML = window.MG.faqHTML();
  document.getElementById('revList').innerHTML = window.MG.reviewsHTML();

  /* ---------- past boxes ---------- */
  var past = [
    ['November', 'The Thornwood Bargain', 'Wren Aldous', 'Romantasy, morally grey fae, spice 3', 'Hot chocolate with cinnamon'],
    ['October', 'The Orchard Wars', 'Tilly Marchetti', 'Enemies to lovers, rival apple farms, spice 2', 'Spiced chai, loose-leaf'],
    ['September', 'Murder at the Mulberry Tea Rooms', 'Pip Carraway', 'Cosy mystery, one very rude scone', 'Earl Grey crème'],
    ['August', 'Wrong Number, Right Man', 'Dessa Quill', 'Second chance, texts to the wrong person, spice 1', 'Vanilla latte blend']
  ];
  document.getElementById('pastList').innerHTML = past.map(function (b, i) {
    return '<li class="p' + (i % 4) + '"><span class="pm">' + b[0] + '</span><div><h3>' + esc(b[1]) + '</h3><p class="by">' + esc(b[2]) + '</p><p>' + esc(b[3]) + '.</p><p class="dr">In the cup: ' + esc(b[4]) + '</p></div></li>';
  }).join('');

  /* ---------- shop range ---------- */
  var pick = ['blind-date', 'tea-time-tales', 'coffee-lover-box', 'cozy-night-in', 'romantasy-bundle', 'mug', 'bookmark-set', 'gift-card'];
  var byId = {}; (S.products || []).forEach(function (p) { byId[p.id] = p; });
  document.getElementById('contents').innerHTML = pick.map(function (id, i) { return byId[id]; }).filter(Boolean).map(function (p, i) {
    var coll = (S.collections || []).filter(function (c) { return c.id === p.collection; })[0];
    return '<li class="sc c' + (i % 4) + '"><a href="' + D + 'product.html?id=' + encodeURIComponent(p.id) + '"><span class="sc-tab">' + esc(coll ? strip(coll.name) : 'Shop') + '</span><img src="' + esc(p.images[0]) + '" alt="' + esc(strip(p.name)) + '" width="300" height="300" loading="lazy"><span class="sc-n">' + esc(strip(p.name)) + '</span><span class="sc-p">' + formatAUD(p.price) + '</span></a></li>';
  }).join('');

  /* ---------- highlighter swipes + active tab ---------- */
  var hls = document.querySelectorAll('.hl:not(.hl-anim)');
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (en) { en.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }); }, { threshold: 0.6 });
    Array.prototype.forEach.call(hls, function (h) { h.classList.add('swipe'); io.observe(h); });
  }
  var links = {};
  Array.prototype.forEach.call(document.querySelectorAll('[data-nav]'), function (a) { links[a.getAttribute('data-nav')] = a; });
  function setActive(id) {
    var k = id === 'gift' ? 'gifts' : id === 'faq' ? 'faq' : null;
    ['gifts', 'faq'].forEach(function (n) { if (links[n]) { if (n === k) links[n].setAttribute('aria-current', 'true'); else links[n].removeAttribute('aria-current'); } });
  }
  if ('IntersectionObserver' in window) {
    var so = new IntersectionObserver(function (en) { en.forEach(function (e) { if (e.isIntersecting) setActive(e.target.id); }); }, { rootMargin: '-35% 0px -55% 0px' });
    ['this-month', 'past', 'shelf', 'note', 'reviews', 'gift', 'faq'].forEach(function (id) { var el = document.getElementById(id); if (el) so.observe(el); });
  }
})();
