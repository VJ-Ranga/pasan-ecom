/* =========================================================================
   Chapter & Cup — main.js (base agent only)
   -------------------------------------------------------------------------
   PUBLIC API (all on window):
     formatAUD(n)            -> "A$59.95"
     showToast(msg, type?)   -> small pill notification; type 'error' optional
     Cart.get()              -> array of items
     Cart.add(item)          -> item = {id, kind:'box'|'product', name, price,
                                qty?, image, meta:{...}}; same id+meta merges qty
     Cart.update(index, qty) -> qty<=0 removes
     Cart.remove(index)
     Cart.clear()
     Cart.count()            -> total qty
     Cart.subtotal()         -> sum price*qty
     Cart.hasPackage()       -> true if any box item is a package (free shipping)
   Events: document fires 'cart:change' (detail = items) after any change.
   Rendered automatically: #site-header, #site-footer, WhatsApp float,
   announcement bar. Body class "header-transparent" = transparent header
   over a hero (becomes solid after scroll). Any <form class="js-newsletter">
   gets demo submit handling. Any .reveal element animates in on scroll.
   Helper: SITE.* from data.js (required before this file).
   ========================================================================= */
(function () {
  'use strict';
  var S = window.SITE || {};
  var KEY = 'cc_cart_v1';

  /* ---------- helpers ---------- */
  window.formatAUD = function (n) {
    n = Number(n) || 0;
    return 'A$' + n.toFixed(2);
  };
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  window.escapeHTML = esc;

  /* ---------- toast ---------- */
  window.showToast = function (msg, type) {
    var wrap = document.querySelector('.cc-toast-wrap');
    if (!wrap) {
      wrap = document.createElement('div');
      wrap.className = 'cc-toast-wrap';
      wrap.setAttribute('role', 'status');
      wrap.setAttribute('aria-live', 'polite');
      document.body.appendChild(wrap);
    }
    var t = document.createElement('div');
    t.className = 'cc-toast' + (type === 'error' ? ' error' : '');
    t.innerHTML = '<i class="fa-solid ' + (type === 'error' ? 'fa-circle-exclamation' : 'fa-circle-check') + '" aria-hidden="true"></i><span>' + esc(msg) + '</span>';
    wrap.appendChild(t);
    setTimeout(function () { t.classList.add('hide'); }, 2800);
    setTimeout(function () { t.remove(); }, 3200);
  };

  /* ---------- cart ---------- */
  function read() {
    try { var v = JSON.parse(localStorage.getItem(KEY)); return Array.isArray(v) ? v : []; }
    catch (e) { return []; }
  }
  var memory = null; // fallback if localStorage blocked
  function write(items) {
    memory = items;
    try { localStorage.setItem(KEY, JSON.stringify(items)); } catch (e) { /* ignore */ }
    updateBadge();
    document.dispatchEvent(new CustomEvent('cart:change', { detail: items }));
  }
  var Cart = {
    get: function () { return memory || read(); },
    add: function (item) {
      var items = Cart.get().slice();
      var qty = Math.max(1, parseInt(item.qty, 10) || 1);
      var sig = item.id + '|' + JSON.stringify(item.meta || {});
      var found = items.filter(function (i) { return i.id + '|' + JSON.stringify(i.meta || {}) === sig; })[0];
      if (found) { found.qty += qty; }
      else {
        items.push({ id: item.id, kind: item.kind || 'product', name: item.name, price: Number(item.price) || 0,
          qty: qty, image: item.image || '', meta: item.meta || {} });
      }
      write(items);
      return items;
    },
    update: function (index, qty) {
      var items = Cart.get().slice();
      qty = parseInt(qty, 10);
      if (!items[index]) return items;
      if (!qty || qty < 1) items.splice(index, 1); else items[index].qty = Math.min(qty, 99);
      write(items);
      return items;
    },
    remove: function (index) {
      var items = Cart.get().slice();
      items.splice(index, 1);
      write(items);
      return items;
    },
    clear: function () { write([]); },
    count: function () { return Cart.get().reduce(function (n, i) { return n + i.qty; }, 0); },
    subtotal: function () { return Cart.get().reduce(function (n, i) { return n + i.price * i.qty; }, 0); },
    /* a "package" = prepaid or rolling plan box (meta.planType !== 'one-off') */
    hasPackage: function () {
      return Cart.get().some(function (i) {
        return i.meta && i.meta.planType && i.meta.planType !== 'one-off';
      });
    }
  };
  window.Cart = Cart;

  function updateBadge() {
    var n = Cart.count();
    document.querySelectorAll('.cart-badge').forEach(function (b) {
      b.textContent = n; b.hidden = n === 0;
    });
  }

  /* ---------- page name / active link ---------- */
  var file = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
  if (file === '') file = 'index.html';
  var activeMap = {};
  var activeFile = activeMap[file] || file;

  /* ---------- announcement + header ---------- */
  var NAV = [
    { label: 'Home', href: 'index.html' },
    { label: 'Book & Brew Boxes', href: 'shop.html?c=book-brew' },
    { label: 'Blind Date 💌', href: 'shop.html?c=blind-date' },
    { label: 'Bookish Bundles', href: 'shop.html?c=bundles' },
    { label: 'Subscription Club 🔁', href: 'subscriptions.html', kids: [
      { label: 'How it works', href: 'how-it-works.html' }, { label: 'Plans', href: 'subscriptions.html#plans' }] },
    { label: 'Goodies', href: 'shop.html?c=accessories', kids: [
      { label: 'Coffee & Tea', href: 'shop.html?c=coffee-tea' }, { label: 'Bookish Goodies', href: 'shop.html?c=accessories' },
      { label: 'Gift Cards', href: 'shop.html?c=gift-cards' }] },
    { label: 'About', href: 'about.html' }, { label: 'FAQ', href: 'faq.html' }, { label: 'Contact', href: 'contact.html' }
  ];
  var ANNOUNCE = ['Free shipping on subscription boxes Australia-wide 🚚', 'Pay in 4 with Afterpay or Zip 💕', 'Hand-packed with love in Australia 🎀'];
  function isActive(href) {
    var parts = href.split('#')[0].split('?'), f = parts[0];
    var cur = new URLSearchParams(location.search).get('c') || '';
    var want = (parts[1] || '').replace('c=', '');
    if (f === 'shop.html') return file === 'shop.html' && want && want === cur;
    if (file === 'product.html') return false;
    return f === activeFile;
  }
  function navItem(n) {
    var kids = n.kids || [];
    var on = isActive(n.href) || kids.some(function (k) { return isActive(k.href); });
    var a = '<a href="' + n.href + '"' + (on ? ' class="active" aria-current="page"' : '') + (kids.length ? ' aria-haspopup="true" aria-expanded="false"' : '') + '>' + esc(n.label) +
      (kids.length ? ' <i class="fa-solid fa-chevron-down caret" aria-hidden="true"></i>' : '') + '</a>';
    if (!kids.length) return '<li>' + a + '</li>';
    return '<li class="has-sub">' + a + '<ul class="sub-menu">' + kids.map(function (k) { return '<li><a href="' + k.href + '">' + esc(k.label) + '</a></li>'; }).join('') + '</ul></li>';
  }
  function mobileItem(n, i) {
    var on = isActive(n.href) ? ' class="active"' : '';
    if (!n.kids) return '<li><a href="' + n.href + '"' + on + '>' + esc(n.label) + '</a></li>';
    return '<li><button class="m-group" type="button" data-bs-toggle="collapse" data-bs-target="#mg' + i + '" aria-expanded="false" aria-controls="mg' + i + '">' + esc(n.label) + ' <i class="fa-solid fa-chevron-down" aria-hidden="true"></i></button>' +
      '<ul class="collapse m-sub" id="mg' + i + '"><li><a href="' + n.href + '">All ' + esc(n.label) + '</a></li>' + n.kids.map(function (k) { return '<li><a href="' + k.href + '">' + esc(k.label) + '</a></li>'; }).join('') + '</ul></li>';
  }
  function renderHeader() {
    var host = document.getElementById('site-header');
    if (!host) return;
    var announce = '<div class="announce" id="announce" role="region" aria-label="Announcements"><button type="button" class="ann-arrow" id="annPrev" aria-label="Previous message"><i class="fa-solid fa-chevron-left"></i></button>' +
      '<p class="ann-msg" id="annMsg" aria-live="off">' + esc(ANNOUNCE[0]) + '</p><button type="button" class="ann-arrow" id="annNext" aria-label="Next message"><i class="fa-solid fa-chevron-right"></i></button></div>';
    host.innerHTML = announce +
      '<header class="site-header" id="siteHeader"><div class="container"><div class="navbar-inner">' +
      '<div class="hdr-left"><button class="icon-btn menu-toggle" type="button" data-bs-toggle="offcanvas" data-bs-target="#mobileMenu" aria-controls="mobileMenu" aria-label="Open menu"><i class="fa-solid fa-bars"></i></button>' +
      '<button class="icon-btn" type="button" id="searchOpen" aria-label="Search" aria-haspopup="dialog"><i class="fa-solid fa-magnifying-glass"></i></button></div>' +
      '<a class="brand" href="index.html" aria-label="' + esc(S.brand.name) + ' home"><i class="fa-solid fa-book-open" aria-hidden="true"></i>' + esc(S.brand.name) + '</a>' +
      '<div class="header-actions">' +
      '<a class="icon-btn d-none d-md-inline-flex" href="account.html" aria-label="My account"><i class="fa-regular fa-user"></i></a>' +
      '<a class="icon-btn" href="cart.html" aria-label="Cart"><i class="fa-solid fa-bag-shopping"></i><span class="cart-badge" hidden>0</span></a>' +
      '</div></div></div>' +
      '<nav class="nav-row" aria-label="Main"><div class="container"><ul class="nav-links">' + NAV.map(navItem).join('') + '</ul></div></nav></header>' +
      '<div class="offcanvas offcanvas-start cc-offcanvas" tabindex="-1" id="mobileMenu" aria-labelledby="mobileMenuLabel">' +
      '<div class="offcanvas-header"><span class="brand" id="mobileMenuLabel">' + esc(S.brand.name) + '</span>' +
      '<button type="button" class="btn-close" data-bs-dismiss="offcanvas" aria-label="Close menu"></button></div>' +
      '<div class="offcanvas-body"><ul class="mobile-nav">' + NAV.map(mobileItem).join('') + '<li><a href="account.html">My account</a></li></ul>' +
      '<a class="btn-cc btn-cc-primary btn-cc-block mt-4" href="product.html?id=book-brew-box">Shop the Book &amp; Brew Box</a></div></div>' +
      '<div class="search-overlay" id="searchOverlay" role="dialog" aria-modal="true" aria-label="Search products" hidden><div class="search-box">' +
      '<form role="search" id="searchForm"><label class="visually-hidden" for="searchInput">Search products</label><i class="fa-solid fa-magnifying-glass" aria-hidden="true"></i>' +
      '<input id="searchInput" type="search" placeholder="Search boxes, bundles, goodies..." autocomplete="off"><button type="button" class="icon-btn" id="searchClose" aria-label="Close search"><i class="fa-solid fa-xmark"></i></button></form>' +
      '<ul class="search-results" id="searchResults"></ul></div></div>';

    /* rotating announcement */
    var idx = 0, paused = false, msg = document.getElementById('annMsg'), ann = document.getElementById('announce');
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    function show(i) {
      idx = (i + ANNOUNCE.length) % ANNOUNCE.length;
      msg.classList.remove('in'); msg.textContent = ANNOUNCE[idx];
      void msg.offsetWidth; msg.classList.add('in');
    }
    document.getElementById('annPrev').addEventListener('click', function () { show(idx - 1); });
    document.getElementById('annNext').addEventListener('click', function () { show(idx + 1); });
    ['mouseenter', 'focusin'].forEach(function (ev) { ann.addEventListener(ev, function () { paused = true; }); });
    ['mouseleave', 'focusout'].forEach(function (ev) { ann.addEventListener(ev, function () { paused = false; }); });
    if (!reduce) setInterval(function () { if (!paused && !document.hidden) show(idx + 1); }, 5000);

    /* dropdown keyboard + aria-expanded */
    host.querySelectorAll('.has-sub').forEach(function (li) {
      var a = li.querySelector(':scope > a');
      var set = function (o) { li.classList.toggle('open', o); a.setAttribute('aria-expanded', o); };
      li.addEventListener('mouseenter', function () { set(true); });
      li.addEventListener('mouseleave', function () { set(false); });
      li.addEventListener('focusin', function () { set(true); });
      li.addEventListener('focusout', function (e) { if (!li.contains(e.relatedTarget)) set(false); });
      li.addEventListener('keydown', function (e) { if (e.key === 'Escape') { set(false); a.focus(); } });
    });

    /* search overlay */
    var ov = document.getElementById('searchOverlay'), inp = document.getElementById('searchInput'), res = document.getElementById('searchResults'), opener = document.getElementById('searchOpen');
    function openS() { ov.hidden = false; document.body.classList.add('search-open'); inp.focus(); results(); }
    function closeS() { ov.hidden = true; document.body.classList.remove('search-open'); opener.focus(); }
    function results() {
      var q = inp.value.trim().toLowerCase(), list = (S.products || []);
      if (q) list = list.filter(function (p) { return (p.name + ' ' + (p.short || '')).toLowerCase().indexOf(q) > -1; });
      else list = list.slice(0, 5);
      res.innerHTML = list.length ? list.slice(0, 8).map(function (p) {
        return '<li><a href="product.html?id=' + encodeURIComponent(p.id) + '"><img src="' + esc((p.images || [])[0] || '') + '" alt="" width="56" height="56"><span>' + esc(p.name) + '</span><strong>' + (p.price ? 'From ' + formatAUD(p.price) : '') + '</strong></a></li>';
      }).join('') : '<li class="none">No matches. Try &ldquo;box&rdquo; or &ldquo;candle&rdquo;.</li>';
    }
    opener.addEventListener('click', openS);
    document.getElementById('searchClose').addEventListener('click', closeS);
    document.getElementById('searchForm').addEventListener('submit', function (e) { e.preventDefault(); var a = res.querySelector('a'); if (a) location.href = a.getAttribute('href'); });
    inp.addEventListener('input', results);
    ov.addEventListener('click', function (e) { if (e.target === ov) closeS(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !ov.hidden) closeS(); });

    var hdr = document.getElementById('siteHeader');
    var onScroll = function () {
      var a = document.getElementById('announce'), annH = a ? a.offsetHeight : 0;
      document.documentElement.style.setProperty('--announce-offset', Math.max(0, annH - window.scrollY) + 'px');
      hdr.classList.toggle('scrolled', window.scrollY > 40);
    };
    onScroll(); window.addEventListener('scroll', onScroll, { passive: true });
  }

  /* ---------- footer + whatsapp ---------- */
  function renderFooter() {
    var host = document.getElementById('site-footer');
    if (host) {
      var b = S.brand;
      var col = function (title, items) {
        return '<div class="col-6 col-lg-2"><h5>' + title + '</h5><ul>' + items.map(function (i) {
          return '<li><a href="' + i[1] + '">' + i[0] + '</a></li>'; }).join('') + '</ul></div>';
      };
      host.innerHTML = '<footer class="site-footer"><div class="container"><div class="row g-5">' +
        '<div class="col-lg-4"><a class="brand" href="index.html"><i class="fa-solid fa-book-open-reader"></i>' + esc(b.name) + '</a>' +
        '<p>' + esc(b.tagline) + ' A book, a brew and a little time away from the screen. Proudly Australian.</p>' +
        '<div class="footer-social">' + b.socials.map(function (s) {
          return '<a href="' + s.url + '" aria-label="' + esc(s.name) + '"><i class="' + s.icon + '"></i></a>'; }).join('') + '</div></div>' +
        col('Explore', [['Build your box', 'build-your-box.html'], ['Subscriptions', 'subscriptions.html'], ['Shop', 'shop.html'], ['How it works', 'how-it-works.html']]) +
        col('Help', [['FAQ', 'faq.html'], ['Contact', 'contact.html'], ['About us', 'about.html'], ['My account', 'account.html']]) +
        '<div class="col-lg-4"><h5>Join the book club newsletter</h5><p>Reading lists, cosy ideas and 10% off your first order.</p>' +
        '<form class="newsletter-form js-newsletter" novalidate><label class="visually-hidden" for="nl-footer">Email address</label>' +
        '<input class="form-control" id="nl-footer" type="email" placeholder="you@email.com" required>' +
        '<button class="btn-cc btn-cc-primary" type="submit">Subscribe</button></form>' +
        '<h5 class="mt-4">We accept</h5><div class="pay-icons" aria-label="Accepted payment methods">' +
        '<i class="fa-brands fa-cc-visa" title="Visa"></i><i class="fa-brands fa-cc-mastercard" title="Mastercard"></i><i class="fa-brands fa-cc-amex" title="Amex"></i>' +
        '<i class="fa-brands fa-cc-paypal" title="PayPal"></i><i class="fa-brands fa-apple-pay" title="Apple Pay"></i>' +
        '<span class="pay-badge">Afterpay</span><span class="pay-badge">Zip</span></div></div></div>' +
        '<div class="footer-bottom"><span>&copy; ' + new Date().getFullYear() + ' ' + esc(b.name) + '. Proudly Australian. Prices in AUD, incl. GST.</span>' +
        '<span>' + esc(b.abn) + '</span></div></div></footer>';
    }
    /* back-to-top button (replaces the WhatsApp float, client does not need WhatsApp) */
    if (!document.querySelector('.to-top')) {
      var tt = document.createElement('button');
      tt.type = 'button'; tt.className = 'to-top'; tt.hidden = true;
      tt.setAttribute('aria-label', 'Back to top');
      tt.innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M12 5l-7 7m7-7l7 7M12 5v14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
      tt.addEventListener('click', function () {
        var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
        var target = document.querySelector('a[href="#main"], header a, a'); if (target) target.focus({ preventScroll: true });
      });
      document.body.appendChild(tt);
      var onTT = function () { tt.hidden = window.scrollY < 600; };
      window.addEventListener('scroll', onTT, { passive: true }); onTT();
      if (!document.getElementById('toTopCss')) {
        var st = document.createElement('style'); st.id = 'toTopCss';
        st.textContent = '.to-top{position:fixed;right:20px;bottom:20px;z-index:1040;width:46px;height:46px;display:flex;align-items:center;justify-content:center;border:0;border-radius:50%;background:var(--to-top-bg,#3A2230);color:var(--to-top-fg,#fff);box-shadow:0 6px 18px rgba(0,0,0,.18);cursor:pointer;transition:transform .2s,opacity .2s}.to-top:hover{transform:translateY(-3px)}.to-top:focus-visible{outline:3px solid var(--to-top-ring,#E8458F);outline-offset:3px}.to-top[hidden]{display:none}body.sbar-on .to-top,body.has-mobile-bar .to-top{bottom:92px}@media(prefers-reduced-motion:reduce){.to-top{transition:none}}';
        document.head.appendChild(st);
      }
    }
  }

  /* ---------- newsletter demo ---------- */
  function bindNewsletter() {
    document.querySelectorAll('form.js-newsletter').forEach(function (f) {
      f.addEventListener('submit', function (e) {
        e.preventDefault();
        var inp = f.querySelector('input[type="email"]');
        var ok = inp && /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(inp.value.trim());
        if (!ok) { if (inp) { inp.classList.add('is-invalid'); inp.focus(); } showToast('Please enter a valid email address.', 'error'); return; }
        inp.classList.remove('is-invalid'); inp.value = '';
        showToast('Thank you! You are on the list (demo).');
      });
    });
  }

  /* ---------- reveal ---------- */
  window.initReveal = function (root) {
    var els = (root || document).querySelectorAll('.reveal:not(.in)');
    if (!('IntersectionObserver' in window)) { els.forEach(function (e) { e.classList.add('in'); }); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    els.forEach(function (e) { io.observe(e); });
  };

  function init() {
    renderHeader(); renderFooter(); updateBadge(); bindNewsletter(); initReveal();
    // keep badge in sync across tabs
    window.addEventListener('storage', function (e) { if (e.key === KEY) { memory = null; updateBadge(); } });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
