/* Spines — shared: header shelf, footer, book component */
(function () {
  'use strict';
  var S = window.SITE || {};
  var HOME = 'designs/c-spines/index.html';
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
  function header() {
    var host = document.getElementById('spHeader'); if (!host) return;
    var cols = (S.collections || []);
    var cur = new URLSearchParams(location.search).get('c');
    var onHome = /c-spines\/(index\.html)?$/.test(location.pathname);
    var spines = cols.map(function (c, i) {
      var p = pal(i + 1);
      var cur_ = onHome && cur === c.id ? ' aria-current="page"' : '';
      return '<li><a class="spine" href="' + HOME + '?c=' + encodeURIComponent(c.id) + '#range" style="--c:' + p.c + ';--h:' + HS[i % HS.length] + 'px;--w:' + WS[i % WS.length] + 'px"' + (p.dark ? ' data-dark' : '') + cur_ + '>' + esc(SHORT[c.id] || c.name) + '</a></li>';
    }).join('');
    host.innerHTML =
      '<div class="wrap"><div class="sp-top"><a class="logo" href="' + HOME + '" aria-label="Chapter and Cup, home">Chapter <span>&amp;</span> Cup</a>' +
      '<nav class="sp-util" aria-label="Information"><a class="opt-l" href="how-it-works.html">How it works</a><a class="opt-l" href="about.html">About</a><a class="opt-l" href="faq.html">FAQ</a>' +
      '<a class="cart-link" id="spCart" href="cart.html"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M5 8h14l-1.2 11H6.2L5 8z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></svg>Cart <b id="spCartN" data-n="0">0</b></a></nav></div>' +
      '<nav class="sp-shelf" aria-label="Shop by collection" tabindex="-1"><ul class="spines">' + spines + '</ul></nav><div class="sp-shelf-line"></div></div>';
    paintCart();
    document.addEventListener('cart:change', paintCart);
  }

  /* ---------- footer ---------- */
  function footer() {
    var host = document.getElementById('spFooter'); if (!host) return;
    var bands = [['#F29AB6', 100, 0], ['#B8A4E3', 94, 3], ['#A9C9A4', 100, 0], ['#F6B98A', 90, 6], ['#B3264B', 100, 0], ['#F29AB6', 96, 2], ['#B8A4E3', 100, 0]];
    var stack = bands.map(function (b) { return '<span style="--c:' + b[0] + ';--w:' + b[1] + '%;--ml:' + b[2] + '%"></span>'; }).join('');
    var B = S.brand || {};
    host.innerHTML = '<div class="stack" aria-hidden="true">' + stack + '</div><div class="wrap"><div class="foot-in">' +
      '<div><h2>Chapter &amp; Cup</h2><p>One book, one hot drink, wrapped and posted from [suburb], Australia. Packed by [Founder name], usually with a podcast on.</p><p>' + esc(B.email || '') + '<br>' + esc(B.phone || '') + '</p></div>' +
      '<div><h2>Shelves</h2><ul>' + (S.collections || []).slice(0, 6).map(function (c) { return '<li><a href="' + HOME + '?c=' + encodeURIComponent(c.id) + '#range">' + esc(c.name) + '</a></li>'; }).join('') + '</ul></div>' +
      '<div><h2>Help</h2><ul><li><a href="how-it-works.html">How it works</a></li><li><a href="faq.html">FAQ</a></li><li><a href="contact.html">Contact</a></li><li><a href="cart.html">Cart</a></li><li><a href="about.html">About</a></li></ul></div>' +
      '</div><div class="foot-end"><span>Prices in AUD, GST included. Boxes ship Australia-wide.</span><span>' + esc(B.abn || '') + '</span></div></div>';
  }

  window.SP = { esc: esc, clean: clean, pal: pal, PAL: PAL, bookHTML: bookHTML, setBook: setBook, HOME: HOME, HS: HS, WS: WS };
  header(); footer();
})();
