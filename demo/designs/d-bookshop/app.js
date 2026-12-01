/* D Bookshop: shared header, footer, helpers (window.D) */
(function () {
  'use strict';
  var S = window.SITE || {};
  var P = 'designs/d-bookshop/';
  var HOME = P + 'index.html';
  var SHOP = P + 'shop.html';
  var signed = false; try { signed = !!localStorage.getItem('cc_demo_user'); } catch (e) {}
  var PAL = ['#F29AB6', '#B8A4E3', '#A9C9A4', '#F6B98A', '#B3264B'];

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  /* strip emoji and stray symbols, keep plain text; tidy "(18+)" etc. */
  function cleanName(n) {
    return String(n == null ? '' : n).replace(/[\u{1F000}-\u{1FFFF}\u{2190}-\u{2BFF}\u{FE0F}\u{200D}]/gu, '').replace(/\s+/g, ' ').replace(/\s+([,.)])/g, '$1').trim();
  }
  function money(n) { return typeof window.formatAUD === 'function' ? window.formatAUD(n) : 'A$' + (Number(n) || 0).toFixed(2); }
  function stars(r) {
    var n = Math.max(0, Math.min(5, Math.round(Number(r) || 0)));
    return '<span class="d-stars" role="img" aria-label="Rated ' + (Number(r) || 0) + ' out of 5">' + '&#9733;'.repeat(n) + '<i>' + '&#9733;'.repeat(5 - n) + '</i></span>';
  }
  /* order cutoff = the 20th, posts on the 28th */
  function shipDates() {
    var now = new Date(), y = now.getFullYear(), m = now.getMonth();
    if (now.getDate() > 20) m += 1;
    return { cutoff: new Date(y, m, 20), ship: new Date(y, m, 28) };
  }
  function palFor(p) { var i = (S.products || []).indexOf(p); return PAL[(i < 0 ? 0 : i) % PAL.length]; }
  function card(p) {
    var href = P + 'product.html?id=' + encodeURIComponent(p.id);
    var name = cleanName(p.name);
    var img = (p.images && p.images[0]) || '';
    var from = p.subscription ? '<span class="d-from">or subscribe</span>' : '';
    return '<article class="d-card" style="--sp:' + palFor(p) + '">' +
      '<a class="d-card-img" href="' + href + '" tabindex="-1" aria-hidden="true"><img src="' + esc(img) + '" alt="" width="400" height="400" loading="lazy">' + (p.badge ? '<span class="d-badge">' + esc(p.badge) + '</span>' : '') + '</a>' +
      '<div class="d-card-body"><h3><a href="' + href + '">' + esc(name) + '</a></h3>' +
      '<div class="d-rate">' + stars(p.rating) + ' <span class="tw">(' + (p.reviews || 0) + ')</span></div>' +
      '<p class="d-price tw">' + (p.compareAt ? '<s>' + money(p.compareAt) + '</s> ' : '') + money(p.price) + from + '</p>' +
      '<a class="d-btn d-btn-sm" href="' + href + '">' + (p.soldOut ? 'Sold out' : 'Choose options') + '<span class="sr"> for ' + esc(name) + '</span></a></div></article>';
  }

  var ICO = {
    search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>',
    user: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-7 8-7s8 3 8 7"/></svg>',
    bag: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M5 8h14l-1.2 11H6.2L5 8z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></svg>',
    menu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',
    close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    caret: '<svg class="caret" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>'
  };

  function cartN() { try { return window.Cart ? Cart.count() : 0; } catch (e) { return 0; } }
  function paintCart() {
    var n = cartN(), b = document.getElementById('dCartN'), l = document.getElementById('dCart');
    if (b) { b.textContent = n; b.setAttribute('data-n', n); }
    if (l) l.setAttribute('aria-label', 'Cart, ' + n + (n === 1 ? ' item' : ' items'));
  }

  function header() {
    var host = document.getElementById('d-header'); if (!host) return;
    var cols = S.collections || [];
    var path = location.pathname, pid = new URLSearchParams(location.search).get('id');
    var onProd = /product\.html$/.test(path);
    function cur(on) { return on ? ' aria-current="page"' : ''; }
    var shopLinks = cols.map(function (c) { return '<li><a href="' + SHOP + '?c=' + encodeURIComponent(c.id) + '">' + esc(cleanName(c.name)) + '</a></li>'; }).join('');
    var shopOn = /shop\.html$/.test(path) || (onProd && pid !== 'book-brew-box');
    var links = [
      ['Book &amp; Brew Box', P + 'product.html?id=book-brew-box', onProd && pid === 'book-brew-box'],
      ['Subscriptions', P + 'subscriptions.html', /subscriptions\.html$/.test(path)],
      ['Gifts', HOME + '#gifts', false],
      ['About', P + 'about.html', /about\.html$/.test(path)],
      ['FAQ', P + 'faq.html', /faq\.html$/.test(path)]
    ];
    var nav = links.map(function (l) { return '<li><a href="' + l[1] + '"' + cur(l[2]) + '>' + l[0] + '</a></li>'; }).join('');
    var acct = signed ? 'Account' : 'Sign in';
    host.innerHTML =
      '<div class="d-ann">Free postage on subscriptions &middot; Order by the 20th for this month\'s box</div>' +
      '<div class="wrap d-bar">' +
      '<button type="button" class="d-ic d-burger" id="dBurger" aria-label="Open menu" aria-expanded="false" aria-controls="dDrawer">' + ICO.menu + '</button>' +
      '<a class="d-logo" href="' + HOME + '" aria-label="Chapter and Cup, home">Chapter <span>&amp;</span> Cup</a>' +
      '<nav class="d-nav" aria-label="Main"><ul>' +
      '<li class="has-dd" id="dShop"><button type="button" class="d-shopbtn' + (shopOn ? ' is-cur' : '') + '" aria-expanded="false" aria-haspopup="true" aria-controls="dDD">Shop ' + ICO.caret + '</button><ul class="d-dd" id="dDD">' + shopLinks + '<li class="all"><a href="' + SHOP + '">Shop all</a></li></ul></li>' + nav + '</ul></nav>' +
      '<div class="d-right">' +
      '<div class="d-search" id="dSearch"><button type="button" class="d-ic" id="dSearchBtn" aria-label="Search" aria-expanded="false" aria-controls="dSearchBox">' + ICO.search + '</button>' +
      '<div class="d-sbox" id="dSearchBox" hidden><input type="search" id="dQ" placeholder="Search products" aria-label="Search products" autocomplete="off"><ul id="dRes" aria-label="Search results"></ul></div></div>' +
      '<a class="d-sign" href="' + P + 'account.html">' + ICO.user + '<span>' + acct + '</span></a>' +
      '<a class="d-cartlink" id="dCart" href="' + P + 'cart.html">' + ICO.bag + '<span class="cl-t">Cart</span> <b id="dCartN" data-n="0">0</b></a>' +
      '</div></div><div class="d-foil" aria-hidden="true"></div>' +
      '<div class="d-scrim" id="dScrim" hidden></div>' +
      '<aside class="d-drawer" id="dDrawer" aria-label="Menu" hidden><div class="dr-top"><span class="d-logo">Chapter <span>&amp;</span> Cup</span><button type="button" class="d-ic" id="dClose" aria-label="Close menu">' + ICO.close + '</button></div>' +
      '<nav aria-label="Mobile"><ul class="dr-list"><li><button type="button" class="dr-shop" id="drShop" aria-expanded="false" aria-controls="drShopList">Shop ' + ICO.caret + '</button><ul id="drShopList" hidden>' + shopLinks + '<li><a href="' + SHOP + '">Shop all</a></li></ul></li>' + nav + '</ul></nav>' +
      '<div class="dr-bot"><a href="' + P + 'account.html">' + ICO.user + ' ' + acct + '</a><button type="button" id="drSearch">' + ICO.search + ' Search</button></div></aside>';
    paintCart();
    document.addEventListener('cart:change', paintCart);

    var shop = document.getElementById('dShop'), sb = shop.querySelector('.d-shopbtn'), hoverT;
    function ddSet(o) { sb.setAttribute('aria-expanded', o ? 'true' : 'false'); shop.classList.toggle('open', o); }
    sb.addEventListener('click', function () { if (matchMedia('(min-width:992px)').matches && shop.matches(':hover') && !shop.classList.contains('open')) { ddSet(true); return; } ddSet(sb.getAttribute('aria-expanded') !== 'true'); });
    shop.addEventListener('mouseenter', function () { if (matchMedia('(min-width:992px)').matches) { clearTimeout(hoverT); ddSet(true); } });
    shop.addEventListener('mouseleave', function () { hoverT = setTimeout(function () { ddSet(false); }, 120); });

    var sBtn = document.getElementById('dSearchBtn'), sBox = document.getElementById('dSearchBox'), q = document.getElementById('dQ'), res = document.getElementById('dRes');
    function sSet(o) { sBox.hidden = !o; sBtn.setAttribute('aria-expanded', o ? 'true' : 'false'); if (o) q.focus(); }
    sBtn.addEventListener('click', function () { sSet(sBox.hidden); });
    q.addEventListener('input', function () {
      var t = q.value.trim().toLowerCase();
      var hits = t ? (S.products || []).filter(function (p) { return cleanName(p.name).toLowerCase().indexOf(t) > -1; }).slice(0, 6) : [];
      res.innerHTML = t && !hits.length ? '<li class="none">No matches</li>' : hits.map(function (p) { return '<li><a href="' + P + 'product.html?id=' + encodeURIComponent(p.id) + '">' + esc(cleanName(p.name)) + '</a></li>'; }).join('');
    });

    var dr = document.getElementById('dDrawer'), sc = document.getElementById('dScrim'), bg = document.getElementById('dBurger');
    function drSet(o) { dr.hidden = !o; sc.hidden = !o; bg.setAttribute('aria-expanded', o ? 'true' : 'false'); document.body.style.overflow = o ? 'hidden' : ''; if (o) document.getElementById('dClose').focus(); else bg.focus(); }
    bg.addEventListener('click', function () { drSet(true); });
    document.getElementById('dClose').addEventListener('click', function () { drSet(false); });
    sc.addEventListener('click', function () { drSet(false); });
    var ds = document.getElementById('drShop'), dl = document.getElementById('drShopList');
    ds.addEventListener('click', function () { var o = ds.getAttribute('aria-expanded') !== 'true'; ds.setAttribute('aria-expanded', o ? 'true' : 'false'); dl.hidden = !o; });
    document.getElementById('drSearch').addEventListener('click', function () { drSet(false); sSet(true); });
    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape') return;
      if (!dr.hidden) { drSet(false); return; }
      if (shop.classList.contains('open')) { ddSet(false); sb.focus(); }
      if (!sBox.hidden) { sSet(false); sBtn.focus(); }
    });
    document.addEventListener('click', function (e) {
      if (!shop.contains(e.target)) ddSet(false);
      if (!document.getElementById('dSearch').contains(e.target) && !e.target.closest('#drSearch')) { sBox.hidden = true; sBtn.setAttribute('aria-expanded', 'false'); }
    });
  }

  function footer() {
    var host = document.getElementById('d-footer'); if (!host) return;
    var B = S.brand || {};
    var ig = ((B.socials || []).filter(function (s) { return /instagram/i.test(s.name); })[0] || {}).url || '#';
    host.innerHTML = '<div class="d-stripe" aria-hidden="true"></div><div class="wrap"><div class="foot-in">' +
      '<div><h2>Chapter &amp; Cup</h2><p>One book, one hot drink, wrapped and posted from [suburb], Australia. Packed by [Founder name], usually with a podcast on.</p><p class="tw">' + esc(B.email || '') + '<br>' + esc(B.phone || '') + '<br><a href="' + esc(ig) + '">Instagram</a></p></div>' +
      '<div><h2>Shop</h2><ul>' + (S.collections || []).slice(0, 6).map(function (c) { return '<li><a href="' + SHOP + '?c=' + encodeURIComponent(c.id) + '">' + esc(cleanName(c.name)) + '</a></li>'; }).join('') + '<li><a href="' + SHOP + '">Shop all</a></li></ul></div>' +
      '<div><h2>Help</h2><ul><li><a href="' + P + 'how-it-works.html">How it works</a></li><li><a href="' + P + 'faq.html">FAQ</a></li><li><a href="' + P + 'contact.html">Contact</a></li><li><a href="' + P + 'how-it-works.html#delivery">Delivery</a></li><li><a href="' + P + 'subscriptions.html">Subscriptions</a></li><li><a href="' + P + 'cart.html">Cart</a></li></ul></div>' +
      '<div><h2>About</h2><ul><li><a href="' + P + 'about.html">Our story</a></li><li><a href="' + P + 'account.html">' + (signed ? 'Account' : 'Sign in') + '</a></li></ul></div>' +
      '</div><div class="foot-end"><span>Demo site. No real orders. Prices in AUD, GST included.</span><span class="tw">' + esc(B.abn || '') + '</span></div></div>';
  }

  window.D = { P: P, HOME: HOME, SHOP: SHOP, PAL: PAL, stars: stars, card: card, cleanName: cleanName, money: money, shipDates: shipDates, esc: esc, pal: function (i) { return PAL[((i % PAL.length) + PAL.length) % PAL.length]; } };
  header(); footer();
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
