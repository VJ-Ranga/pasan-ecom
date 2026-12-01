/* Spines — shared: header shelf, footer, book component */
(function () {
  'use strict';
  var S = window.SITE || {};
  var HOME = 'designs/c-spines/index.html';
  var D = 'designs/c-spines/';
  var SHOP = D + 'shop.html';
  var signed = false; try { signed = !!localStorage.getItem('cc_demo_user'); } catch (e) {}
  var PAL = [
    { c: '#F29AB6', n: 'pink' }, { c: '#B8A4E3', n: 'lilac' }, { c: '#A9C9A4', n: 'sage' },
    { c: '#F6B98A', n: 'peach' }, { c: '#B3264B', n: 'cherry', dark: 1 }, { c: '#2B1B2A', n: 'ink', dark: 1 }
  ];
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function clean(n) { return String(n || '').replace(/[^\x20-\x7EÀ-ɏ]/g, '').replace(/\s+/g, ' ').trim(); }
  function pal(i) { return PAL[((i % PAL.length) + PAL.length) % PAL.length]; }

  /* ---------- book component ---------- */
  function bookHTML(cls) {
    return '<div class="scene"><div class="book ' + (cls || '') + '" aria-hidden="true">' +
      '<div class="bk-f"><span class="bk-sub"></span><strong class="bk-title"></strong><span class="bk-imp">Chapter &amp; Cup</span></div>' +
      '<div class="bk-s"><span class="bk-st"></span></div><div class="bk-p"></div><div class="bk-t"></div><div class="bk-b"></div><span class="bk-rib"></span></div></div>';
  }
  /* cfg: title, sub, cover, dark, e1, e2, spray, foil, hard, depth, rib, tex */
  function setBook(el, c) {
    var b = el.classList.contains('book') ? el : el.querySelector('.book');
    if (!b) return;
    b.style.setProperty('--cover', c.cover);
    b.style.setProperty('--e1', c.e1 || '#fffdfb');
    b.style.setProperty('--e2', c.e2 || '#f3e9e5');
    if (c.depth) b.style.setProperty('--bd', c.depth + 'px'); else b.style.removeProperty('--bd');
    b.style.setProperty('--rib', c.rib || '#B3264B');
    b.classList.toggle('spray', !!c.spray);
    b.classList.toggle('foil', !!c.foil);
    b.classList.toggle('hard', !!c.hard);
    b.classList.toggle('velvet', c.tex === 'velvet');
    b.classList.toggle('linen', c.tex === 'linen');
    if (c.dark) b.setAttribute('data-dark', ''); else b.removeAttribute('data-dark');
    var t = String(c.title || '').toUpperCase();
    b.querySelector('.bk-title').textContent = t;
    b.querySelector('.bk-title').style.setProperty('--ts', (t.length > 22 ? 17 : t.length > 14 ? 21 : 26) + 'px');
    b.querySelector('.bk-sub').textContent = c.sub || '';
    b.querySelector('.bk-st').textContent = t;
  }

  /* ---------- cart count ---------- */
  function cartN() { try { return window.Cart ? Cart.count() : 0; } catch (e) { return 0; } }
  function paintCart() {
    var n = cartN(), b = document.getElementById('spCartN'), l = document.getElementById('spCart');
    if (b) { b.textContent = n; b.setAttribute('data-n', n); }
    if (l) l.setAttribute('aria-label', 'Cart, ' + n + (n === 1 ? ' item' : ' items'));
  }

  /* ---------- header ---------- */
  var HS = [164, 148, 158, 172, 152, 144, 156, 166];
  var SHORT = { 'book-brew': 'Book + Brew', 'blind-date': 'Blind Date', bundles: 'Bundles', subscriptions: 'Subscriptions', 'coffee-tea': 'Coffee + Tea', accessories: 'Goodies', 'gift-cards': 'Gift Cards' };
  var WS = [46, 38, 52, 40, 44, 36, 48, 42];
  var ICO = {
    search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>',
    user: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-7 8-7s8 3 8 7"/></svg>',
    bag: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M5 8h14l-1.2 11H6.2L5 8z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></svg>',
    menu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',
    close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    caret: '<svg class="caret" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>'
  };
  function header() {
    var host = document.getElementById('spHeader'); if (!host) return;
    var cols = (S.collections || []);
    var path = location.pathname;
    var onProd = /product\.html$/.test(path);
    var pid = new URLSearchParams(location.search).get('id');
    var onHome = /c-spines\/(index\.html)?$/.test(path);
    var BOX = 'designs/c-spines/product.html?id=book-brew-box';
    function cur(on) { return on ? ' aria-current="page"' : ''; }
    var shopItems = cols.map(function (c) {
      return '<li><a href="' + HOME + '?c=' + encodeURIComponent(c.id) + '#range">' + esc(c.name) + '</a></li>';
    }).join('') + '<li class="all"><a href="' + SHOP + '">Shop all</a></li>';
    var shopOn = (onProd && pid !== 'book-brew-box') || /shop\.html$/.test(path);
    var links = [
      ['Book &amp; Brew Box', BOX, onProd && pid === 'book-brew-box'],
      ['Subscriptions', D + 'subscriptions.html', /subscriptions\.html$/.test(path)],
      ['Gifts', HOME + '#gifts', false],
      ['About', D + 'about.html', /about\.html$/.test(path)],
      ['FAQ', D + 'faq.html', /faq\.html$/.test(path)]
    ];
    var navLinks = links.map(function (l) { return '<li><a href="' + l[1] + '"' + cur(l[2]) + '>' + l[0] + '</a></li>'; }).join('');
    var mShop = cols.map(function (c) { return '<li><a href="' + HOME + '?c=' + encodeURIComponent(c.id) + '#range">' + esc(c.name) + '</a></li>'; }).join('') + '<li><a href="' + SHOP + '">Shop all</a></li>';
    host.innerHTML =
      '<div class="sp-ann">Free postage on subscriptions &middot; Order by the 20th for this month\'s box</div>' +
      '<div class="wrap sp-bar">' +
      '<button type="button" class="sp-ic sp-burger" id="spBurger" aria-label="Open menu" aria-expanded="false" aria-controls="spDrawer">' + ICO.menu + '</button>' +
      '<a class="logo" href="' + HOME + '" aria-label="Chapter and Cup, home">Chapter <span>&amp;</span> Cup</a>' +
      '<nav class="sp-nav" aria-label="Main"><ul>' +
      '<li class="has-dd" id="spShop"><button type="button" class="sp-shopbtn' + (shopOn ? ' is-cur' : '') + '" aria-expanded="false" aria-haspopup="true" aria-controls="spDD">Shop ' + ICO.caret + '</button><ul class="sp-dd" id="spDD">' + shopItems + '</ul></li>' +
      navLinks + '</ul></nav>' +
      '<div class="sp-right">' +
      '<div class="sp-search" id="spSearch"><button type="button" class="sp-ic" id="spSearchBtn" aria-label="Search" aria-expanded="false" aria-controls="spSearchBox">' + ICO.search + '</button>' +
      '<div class="sp-sbox" id="spSearchBox" hidden><input type="search" id="spQ" placeholder="Search products" aria-label="Search products" autocomplete="off"><ul id="spRes" aria-label="Search results"></ul></div></div>' +
      '<a class="sp-sign" href="' + D + 'account.html">' + ICO.user + '<span>' + (signed ? 'Account' : 'Sign in') + '</span></a>' +
      '<a class="cart-link" id="spCart" href="' + D + 'cart.html">' + ICO.bag + '<span class="cl-t">Cart</span> <b id="spCartN" data-n="0">0</b></a>' +
      '</div></div>' +
      '<div class="sp-line" aria-hidden="true"></div>' +
      '<div class="sp-scrim" id="spScrim" hidden></div>' +
      '<aside class="sp-drawer" id="spDrawer" aria-label="Menu" hidden><div class="dr-top"><span class="logo">Chapter <span>&amp;</span> Cup</span><button type="button" class="sp-ic" id="spClose" aria-label="Close menu">' + ICO.close + '</button></div>' +
      '<nav aria-label="Mobile"><ul class="dr-list"><li><button type="button" class="dr-shop" id="drShop" aria-expanded="false" aria-controls="drShopList">Shop ' + ICO.caret + '</button><ul id="drShopList" hidden>' + mShop + '</ul></li>' + navLinks + '</ul></nav>' +
      '<div class="dr-bot"><a href="' + D + 'account.html">' + ICO.user + ' ' + (signed ? 'Account' : 'Sign in') + '</a><button type="button" id="drSearch">' + ICO.search + ' Search</button></div></aside>';
    paintCart();
    document.addEventListener('cart:change', paintCart);

    var shop = document.getElementById('spShop'), sb = shop.querySelector('.sp-shopbtn'), hoverT;
    function ddSet(o) { sb.setAttribute('aria-expanded', o ? 'true' : 'false'); shop.classList.toggle('open', o); }
    sb.addEventListener('click', function () { if (matchMedia('(min-width:992px)').matches && shop.matches(':hover')) { ddSet(true); return; } ddSet(sb.getAttribute('aria-expanded') !== 'true'); }); // hover already opened it: a click keeps it open
    shop.addEventListener('mouseenter', function () { if (matchMedia('(min-width:992px)').matches) { clearTimeout(hoverT); ddSet(true); } });
    shop.addEventListener('mouseleave', function () { hoverT = setTimeout(function () { ddSet(false); }, 120); });

    var sBtn = document.getElementById('spSearchBtn'), sBox = document.getElementById('spSearchBox'), q = document.getElementById('spQ'), res = document.getElementById('spRes');
    function sSet(o) { sBox.hidden = !o; sBtn.setAttribute('aria-expanded', o ? 'true' : 'false'); if (o) q.focus(); }
    sBtn.addEventListener('click', function () { sSet(sBox.hidden); });
    q.addEventListener('input', function () {
      var t = q.value.trim().toLowerCase();
      var hits = t ? (S.products || []).filter(function (p) { return clean(p.name).toLowerCase().indexOf(t) > -1; }).slice(0, 6) : [];
      res.innerHTML = t && !hits.length ? '<li class="none">No matches</li>' : hits.map(function (p) { return '<li><a href="designs/c-spines/product.html?id=' + encodeURIComponent(p.id) + '">' + esc(clean(p.name)) + '</a></li>'; }).join('');
    });

    var dr = document.getElementById('spDrawer'), sc = document.getElementById('spScrim'), bg = document.getElementById('spBurger');
    function drSet(o) { dr.hidden = !o; sc.hidden = !o; bg.setAttribute('aria-expanded', o ? 'true' : 'false'); document.body.style.overflow = o ? 'hidden' : ''; if (o) document.getElementById('spClose').focus(); else bg.focus(); }
    bg.addEventListener('click', function () { drSet(true); });
    document.getElementById('spClose').addEventListener('click', function () { drSet(false); });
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
      if (!document.getElementById('spSearch').contains(e.target) && !e.target.closest('#drSearch')) sBox.hidden = true, sBtn.setAttribute('aria-expanded', 'false');
    });
  }

  /* ---------- footer ---------- */
  function footer() {
    var host = document.getElementById('spFooter'); if (!host) return;
    var bands = [['#F29AB6', 100, 0], ['#B8A4E3', 94, 3], ['#A9C9A4', 100, 0], ['#F6B98A', 90, 6], ['#B3264B', 100, 0], ['#F29AB6', 96, 2], ['#B8A4E3', 100, 0]];
    var stack = bands.map(function (b) { return '<span style="--c:' + b[0] + ';--w:' + b[1] + '%;--ml:' + b[2] + '%"></span>'; }).join('');
    var B = S.brand || {};
    var ig = ((B.socials || []).filter(function (s) { return /instagram/i.test(s.name); })[0] || {}).url || '#';
    host.innerHTML = '<div class="stack" aria-hidden="true">' + stack + '</div><div class="wrap"><div class="foot-in">' +
      '<div><h2>Chapter &amp; Cup</h2><p>One book, one hot drink, wrapped and posted from [suburb], Australia. Packed by [Founder name], usually with a podcast on.</p><p>' + esc(B.email || '') + '<br>' + esc(B.phone || '') + '<br><a href="' + esc(ig) + '">Instagram</a></p></div>' +
      '<div><h2>Shop</h2><ul>' + (S.collections || []).slice(0, 6).map(function (c) { return '<li><a href="' + SHOP + '?c=' + encodeURIComponent(c.id) + '">' + esc(c.name) + '</a></li>'; }).join('') + '<li><a href="' + SHOP + '">Shop all</a></li></ul></div>' +
      '<div><h2>Help</h2><ul><li><a href="' + D + 'how-it-works.html">How it works</a></li><li><a href="' + D + 'faq.html">FAQ</a></li><li><a href="' + D + 'contact.html">Contact</a></li><li><a href="' + D + 'faq.html#shipping">Delivery</a></li><li><a href="' + D + 'subscriptions.html">Subscriptions</a></li><li><a href="' + D + 'cart.html">Cart</a></li></ul></div>' +
      '<div><h2>About</h2><ul><li><a href="' + D + 'about.html">Our story</a></li><li><a href="' + D + 'account.html">' + (signed ? 'Account' : 'Sign in') + '</a></li></ul></div>' +
      '</div><div class="foot-end"><span>Demo site. No real orders. Prices in AUD, GST included.</span><span>' + esc(B.abn || '') + '</span></div></div>';
  }

  window.SP = { D: D, SHOP: SHOP, esc: esc, clean: clean, pal: pal, PAL: PAL, bookHTML: bookHTML, setBook: setBook, HOME: HOME, HS: HS, WS: WS };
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
