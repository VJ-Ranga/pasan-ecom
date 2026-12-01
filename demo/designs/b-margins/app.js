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

  /* ---------- header ---------- */
  var tabs = [
    ['Box', D + 'index.html#this-month', 'this-month'],
    ['Past boxes', D + 'index.html#past', 'past'],
    ['Shelf', D + 'index.html#shelf', 'shelf'],
    ['Founder', D + 'index.html#note', 'note'],
    ['Reviews', D + 'index.html#reviews', 'reviews'],
    ['Cart', 'cart.html', 'cart']
  ];
  var hdr = document.getElementById('mh-root');
  hdr.outerHTML = '<a class="skip" href="' + esc(location.pathname + location.search) + '#main">Skip to content</a>' +
    '<header class="mh"><nav class="tabs" aria-label="Main"><ul>' +
    tabs.map(function (t, i) {
      var cur = (!isHome && t[2] === 'shelf') ? ' aria-current="page"' : '';
      return '<li class="t' + (i % 5) + '"><a href="' + t[1] + '" data-tab="' + t[2] + '"' + cur + '>' + t[0] +
        (t[2] === 'cart' ? ' <span class="cart-badge" hidden>0</span>' : '') + '</a></li>';
    }).join('') + '</ul></nav>' +
    '<div class="band"><a class="logo" href="' + D + 'index.html">Chapter <span>&amp;</span> Cup</a>' +
    '<p class="band-note">Posted on the 28th. Order by the 20th.</p></div></header>';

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

  if (!isHome) return;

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
  fill('[data-cutoff-long]', long(cut)); fill('[data-cutoff-short]', short(cut));
  fill('[data-ship-long]', long(ship)); fill('[data-ship-short]', short(ship));
  fill('[data-month-name]', MON[cut.getMonth()]);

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
  var items = [
    ['Paperback, special edition with sprayed edges', 32.99],
    ['Loose-leaf chai blend, 100 g tin', 16.50],
    ['Soy candle, small', 9.00],
    ['Treat: salted shortbread, 6 pieces', 8.50],
    ['Bookmark and four page tabs', 7.00],
    ['Handwritten note', 0]
  ];
  var total = items.reduce(function (n, i) { return n + i[1]; }, 0), price = 59.95;
  document.getElementById('receiptBody').innerHTML = items.map(function (i) {
    return '<tr><td>' + esc(i[0]) + '</td><td class="r">' + (i[1] ? formatAUD(i[1]) : 'free') + '</td></tr>';
  }).join('');
  document.getElementById('receiptFoot').innerHTML =
    '<tr><td>Everything above</td><td class="r">' + formatAUD(total) + '</td></tr>' +
    '<tr class="you"><td>You pay</td><td class="r">' + formatAUD(price) + '</td></tr>' +
    '<tr><td colspan="2" class="save"><span class="hl">That is ' + formatAUD(total - price) + ' back in your pocket</span>, before shipping.</td></tr>';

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

  /* ---------- contents ---------- */
  var out = '';
  (S.collections || []).forEach(function (c) {
    var ps = (S.products || []).filter(function (p) { return p.collection === c.id; });
    if (!ps.length) return;
    out += '<section class="chap"><h3>' + esc(strip(c.name)) + '</h3><ul>' + ps.map(function (p) {
      return '<li><a href="' + D + 'product.html?id=' + encodeURIComponent(p.id) + '"><span class="ct">' + esc(strip(p.name)) + '</span><span class="dots" aria-hidden="true"></span><span class="cp">' + formatAUD(p.price) + '</span></a><span class="cs">' + esc(p.short) + '</span></li>';
    }).join('') + '</ul></section>';
  });
  document.getElementById('contents').innerHTML = out;

  /* ---------- highlighter swipes + active tab ---------- */
  var hls = document.querySelectorAll('.hl:not(.hl-anim)');
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (en) { en.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }); }, { threshold: 0.6 });
    Array.prototype.forEach.call(hls, function (h) { h.classList.add('swipe'); io.observe(h); });
  }
  var links = {};
  Array.prototype.forEach.call(document.querySelectorAll('[data-tab]'), function (a) { links[a.getAttribute('data-tab')] = a; });
  function setActive(id) {
    Object.keys(links).forEach(function (k) { if (k === id) links[k].setAttribute('aria-current', 'true'); else if (k !== 'cart') links[k].removeAttribute('aria-current'); });
    var a = links[id]; if (a && a.scrollIntoView && a.parentNode.parentNode.scrollWidth > a.parentNode.parentNode.clientWidth) { var ul = a.parentNode.parentNode; ul.scrollLeft = a.parentNode.offsetLeft - 16; }
  }
  if ('IntersectionObserver' in window) {
    var so = new IntersectionObserver(function (en) { en.forEach(function (e) { if (e.isIntersecting) setActive(e.target.id); }); }, { rootMargin: '-35% 0px -55% 0px' });
    ['this-month', 'past', 'shelf', 'note', 'reviews'].forEach(function (id) { var el = document.getElementById(id); if (el) so.observe(el); });
  }
})();
