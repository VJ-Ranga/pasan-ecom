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
     Cart.hasPackage()       -> true if any item is a prepaid subscription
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
    t.innerHTML = '<i class="ph-light ' + (type === 'error' ? 'ph-warning-circle' : 'ph-check-circle') + '" aria-hidden="true"></i><span>' + esc(msg) + '</span>';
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
    /* prepaid subscription in cart */
    hasPackage: function () {
      return Cart.get().some(function (i) {
        return i.meta && i.meta.planType === 'prepaid';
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
    { label: 'Shop', href: 'shop.html', kids: [
      { label: 'Christmas', href: 'shop.html?season=christmas' },
      { label: 'Summer Reads', href: 'shop.html?season=summer' },
      { label: 'Everyday Favourites', href: 'shop.html?season=everyday' },
      { label: 'All bundles', href: 'shop.html' }] },
    { label: 'How it works', href: 'how-it-works.html' },
    { label: 'About', href: 'about.html' }, { label: 'FAQ', href: 'faq.html' }, { label: 'Contact', href: 'contact.html' }
  ];
  var ANNOUNCE = ['Handmade with love \u00b7 processing time 7\u201314 days', 'Delivery Australia-wide with Australia Post', 'Every bundle: a one-off gift or a 3, 6 or 12 month subscription', 'Pay in 4 with Afterpay or Zip'];
  function isActive(href) {
    var parts = href.split('#')[0].split('?'), f = parts[0];
    var cur = new URLSearchParams(location.search).get('season') || '';
    var want = (parts[1] || '').replace('season=', '');
    if (f === 'shop.html') return file === 'shop.html' && (!want || want === cur);
    if (file === 'product.html') return false;
    return f === activeFile;
  }
  var IMGP = '../../assets/img/products/';
  function navItem(n) {
    var kids = n.kids || [];
    var on = isActive(n.href) || kids.some(function (k) { return isActive(k.href); });
    var a = '<a href="' + n.href + '"' + (on ? ' class="active" aria-current="page"' : '') + (kids.length ? ' aria-haspopup="true" aria-expanded="false"' : '') + '>' + esc(n.label) +
      (kids.length ? ' <i class="ph-light ph-caret-down caret" aria-hidden="true"></i>' : '') + '</a>';
    if (!kids.length) return '<li>' + a + '</li>';
    var tileOf = { 'Christmas': 'tile-christmas.jpg', 'Summer Reads': 'tile-summer.jpg', 'Everyday Favourites': 'tile-everyday.jpg', 'All bundles': 'tile-all.jpg' };
    return '<li class="has-sub">' + a + '<div class="sub-menu eh-mega"><ul>' + kids.map(function (k) {
      return '<li><a class="eh-mega-tile" href="' + k.href + '"><img src="' + IMGP + (tileOf[k.label] || 'tile-all.jpg') + '" alt="" width="200" height="250" loading="lazy"><span>' + esc(k.label) + '</span></a></li>';
    }).join('') + '</ul></div></li>';
  }
  function mobileItem(n, i) {
    var on = isActive(n.href) ? ' class="active"' : '';
    if (!n.kids) return '<li><a href="' + n.href + '"' + on + '>' + esc(n.label) + '</a></li>';
    return '<li><button class="m-group" type="button" data-bs-toggle="collapse" data-bs-target="#mg' + i + '" aria-expanded="false" aria-controls="mg' + i + '">' + esc(n.label) + ' <i class="ph-light ph-caret-down" aria-hidden="true"></i></button>' +
      '<ul class="collapse m-sub" id="mg' + i + '"><li><a href="' + n.href + '">All ' + esc(n.label) + '</a></li>' + n.kids.map(function (k) { return '<li><a href="' + k.href + '">' + esc(k.label) + '</a></li>'; }).join('') + '</ul></li>';
  }
  function renderHeader() {
    var host = document.getElementById('site-header');
    if (!host) return;
    var annLine = ANNOUNCE.map(function (m) { return '<span>' + esc(m) + '</span><i class="ph-fill ph-heart" aria-hidden="true"></i>'; }).join('');
    var announce = '<div class="announce eh-ann" id="announce" role="region" aria-label="Shop information"><div class="eh-ann-track"><div>' + annLine + '</div><div aria-hidden="true">' + annLine + '</div></div></div>';
    host.innerHTML = announce +
      '<header class="site-header eh" id="siteHeader"><div class="eh-top">' +
      '<div class="eh-left"><button class="icon-btn menu-toggle" type="button" data-bs-toggle="offcanvas" data-bs-target="#mobileMenu" aria-controls="mobileMenu" aria-label="Open menu"><i class="ph-light ph-list"></i></button>' +
      '<button class="eh-act" type="button" id="searchOpen" aria-haspopup="dialog"><i class="ph-light ph-magnifying-glass" aria-hidden="true"></i><span>Search</span></button></div>' +
      '<a class="eh-logo" href="index.html" aria-label="' + esc(S.brand.name) + ' home"><span class="eh-logo-name">' + esc(S.brand.name) + '</span><span class="eh-logo-sub">bookish bundles</span></a>' +
      '<div class="eh-right"><a class="eh-act eh-account" href="account.html"><i class="ph-light ph-user" aria-hidden="true"></i><span>Account</span></a>' +
      '<a class="eh-act eh-cart" href="cart.html" aria-label="Cart"><i class="ph-light ph-tote-simple" aria-hidden="true"></i><span>Cart</span><span class="cart-badge" hidden>0</span></a></div>' +
      '</div>' +
      '<nav class="eh-nav" aria-label="Main"><ul class="nav-links eh-links">' + NAV.map(navItem).join('') + '</ul></nav></header>' +
      '<div class="offcanvas offcanvas-start cc-offcanvas" tabindex="-1" id="mobileMenu" aria-labelledby="mobileMenuLabel">' +
      '<div class="offcanvas-header"><span class="brand" id="mobileMenuLabel">' + esc(S.brand.name) + '</span>' +
      '<button type="button" class="btn-close" data-bs-dismiss="offcanvas" aria-label="Close menu"></button></div>' +
      '<div class="offcanvas-body"><ul class="mobile-nav">' + NAV.map(mobileItem).join('') + '<li><a href="account.html">My account</a></li></ul>' +
      '<a class="btn-cc btn-cc-primary btn-cc-block mt-4" href="shop.html">Shop bundles</a></div></div>' +
      '<div class="search-overlay" id="searchOverlay" role="dialog" aria-modal="true" aria-label="Search products" hidden><div class="search-box">' +
      '<form role="search" id="searchForm"><label class="visually-hidden" for="searchInput">Search products</label><i class="ph-light ph-magnifying-glass" aria-hidden="true"></i>' +
      '<input id="searchInput" type="search" placeholder="Search boxes, bundles, goodies..." autocomplete="off"><button type="button" class="icon-btn" id="searchClose" aria-label="Close search"><i class="ph-light ph-x"></i></button></form>' +
      '<ul class="search-results" id="searchResults"></ul></div></div>';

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
      var socialIcon = { instagram: 'ph-instagram-logo', facebook: 'ph-facebook-logo', tiktok: 'ph-tiktok-logo', pinterest: 'ph-pinterest-logo' };
      var fcol = function (title, items) {
        return '<div class="ef-col"><h4>' + title + '</h4><ul>' + items.map(function (i) { return '<li><a href="' + i[1] + '">' + i[0] + '</a></li>'; }).join('') + '</ul></div>';
      };
      var trust = [['ph-truck', 'Posted Australia-wide with Australia Post'], ['ph-gift', 'Hand-wrapped in Australia'], ['ph-credit-card', 'Pay in 4 with Afterpay'], ['ph-arrows-clockwise', 'Skip or cancel before the 20th']];
      host.innerHTML = '<footer class="site-footer ef">' +
        '<div class="ef-trust">' + trust.map(function (t) { return '<div class="ef-trust-item"><i class="ph-light ' + t[0] + '" aria-hidden="true"></i><span>' + t[1] + '</span></div>'; }).join('') + '</div>' +
        '<div class="ef-main">' +
          '<div class="ef-brand"><a class="eh-logo ef-logo" href="index.html"><span class="eh-logo-name">' + esc(b.name) + '</span><span class="eh-logo-sub">bookish bundles</span></a>' +
          '<p>A wrapped blind-date book, a drink you love and cosy little extras, posted Australia-wide. One-off or every month.</p>' +
          '<div class="ef-social">' + (b.socials || []).map(function (so) {
            var ic = socialIcon[String(so.name).toLowerCase()] || 'ph-link';
            return '<a href="' + so.url + '" aria-label="' + esc(so.name) + '"><i class="ph-light ' + ic + '" aria-hidden="true"></i></a>'; }).join('') + '</div></div>' +
          fcol('Shop', [['All bundles', 'shop.html'], ['Christmas', 'shop.html?season=christmas'], ['Summer Reads', 'shop.html?season=summer'], ['Everyday Favourites', 'shop.html?season=everyday']]) +
          fcol('Help', [['How it works', 'how-it-works.html'], ['FAQ', 'faq.html'], ['Contact us', 'contact.html'], ['My account', 'account.html'], ['About us', 'about.html']]) +
          '<div class="ef-col ef-news"><h4>Get 10% off</h4><p>New bundles, reading lists and the odd giveaway.</p>' +
          '<form class="ef-form js-newsletter" novalidate><label class="visually-hidden" for="nl-footer">Email address</label>' +
          '<input id="nl-footer" type="email" placeholder="Your email" required><button type="submit">Join</button></form></div>' +
        '</div>' +
        '<div class="ef-bottom"><span>&copy; ' + new Date().getFullYear() + ' ' + esc(b.name) + ' · Prices in AUD incl. GST · ' + esc(b.abn) + '</span>' +
        '<span class="ef-pay" aria-label="Accepted payment methods"><span>Visa</span><span>Mastercard</span><span>Amex</span><span>PayPal</span><span>Apple Pay</span><span>Afterpay</span><span>Zip</span></span>' +
        '<span>Demo site · no real orders</span></div>' +
        '</footer>';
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
        var target = document.querySelector('.eh-logo'); if (target) target.focus({ preventScroll: true });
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


  /* ---------- slide-in cart drawer (opens from the bag icon and after Add to cart) ---------- */
  function initCartDrawer() {
    if (document.getElementById('cartDrawer')) return;
    var wrap = document.createElement('div');
    wrap.innerHTML = '<div class="cd-scrim" id="cdScrim" hidden></div>' +
      '<aside class="cd" id="cartDrawer" role="dialog" aria-modal="true" aria-labelledby="cdTitle" aria-hidden="true" tabindex="-1">' +
      '<div class="cd-head"><h2 id="cdTitle">Your cart <span id="cdCount"></span></h2><button type="button" class="cd-close" id="cdClose" aria-label="Close cart"><i class="ph-light ph-x" aria-hidden="true"></i></button></div>' +
      '<div class="cd-body" id="cdBody"></div><div class="cd-foot" id="cdFoot"></div></aside>';
    while (wrap.firstChild) document.body.appendChild(wrap.firstChild);
    var dr = document.getElementById('cartDrawer'), scrim = document.getElementById('cdScrim'), lastFocus = null;
    function render() {
      var items = Cart.get(), body = document.getElementById('cdBody'), foot = document.getElementById('cdFoot');
      document.getElementById('cdCount').textContent = items.length ? '(' + Cart.count() + ')' : '';
      if (!items.length) {
        body.innerHTML = '<div class="cd-empty"><i class="ph-light ph-tote-simple" aria-hidden="true"></i><p>Your cart is empty.</p><a class="gh-btn" href="shop.html">Shop bundles</a></div>';
        foot.innerHTML = ''; return;
      }
      body.innerHTML = items.map(function (it, i) {
        var m = it.meta || {}, labels = m.optionLabels || {};
        var opts = Object.keys(labels).map(function (k) { return esc(labels[k]); }).join(' · ');
        return '<div class="cd-item"><a class="cd-img" href="product.html?id=' + encodeURIComponent(it.productId || '') + '"><img src="' + esc(it.image || '') + '" alt="" width="120" height="120"></a>' +
          '<div class="cd-info"><a class="cd-name" href="product.html?id=' + encodeURIComponent(it.productId || '') + '">' + esc(it.name) + '</a>' +
          (m.purchaseLabel ? '<span class="cd-plan">' + esc(m.purchaseLabel) + '</span>' : '') +
          (opts ? '<span class="cd-opts">' + opts + '</span>' : '') +
          '<span class="cd-row"><span class="cd-qty">Qty ' + it.qty + '</span><strong>' + formatAUD(it.price * it.qty) + '</strong></span>' +
          '<button type="button" class="cd-remove" data-i="' + i + '">Remove</button></div></div>';
      }).join('');
      foot.innerHTML = '<div class="cd-sub"><span>Subtotal</span><strong>' + formatAUD(Cart.subtotal()) + '</strong></div>' +
        '<p class="cd-note">Postage and promo codes are worked out at checkout.</p>' +
        '<a class="gh-btn cd-checkout" href="checkout.html">Checkout</a><a class="gh-btn gh-btn-ghost cd-view" href="cart.html">View cart</a>';
    }
    function open() {
      render(); lastFocus = document.activeElement;
      scrim.hidden = false; dr.classList.add('open'); dr.setAttribute('aria-hidden', 'false');
      document.body.classList.add('cd-open'); setTimeout(function () { document.getElementById('cdClose').focus(); }, 30);
    }
    function close() {
      dr.classList.remove('open'); dr.setAttribute('aria-hidden', 'true'); scrim.hidden = true;
      document.body.classList.remove('cd-open'); if (lastFocus && lastFocus.focus) lastFocus.focus();
    }
    window.CartDrawer = { open: open, close: close };
    document.getElementById('cdClose').addEventListener('click', close);
    scrim.addEventListener('click', close);
    document.addEventListener('keydown', function (e) {
      if (!dr.classList.contains('open')) return;
      if (e.key === 'Escape') close();
      if (e.key === 'Tab') { var f = dr.querySelectorAll('a,button'); if (!f.length) return; var a = f[0], z = f[f.length - 1];
        if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); } }
    });
    dr.addEventListener('click', function (e) { var b = e.target.closest('.cd-remove'); if (b) { Cart.remove(+b.getAttribute('data-i')); render(); } });
    document.addEventListener('cart:change', function () { if (dr.classList.contains('open')) render(); });
    /* bag icon opens the drawer (cart page itself keeps the normal link) */
    document.querySelectorAll('.eh-cart').forEach(function (a) { a.addEventListener('click', function (e) { if (/cart\.html$/.test(location.pathname)) return; e.preventDefault(); open(); }); });
    /* after Add to cart, show the drawer instead of only a toast */
    var origAdd = Cart.add;
    Cart.add = function () { var r = origAdd.apply(Cart, arguments); if (!/(cart|checkout)\.html$/.test(location.pathname)) setTimeout(open, 50); return r; };
  }

  function init() {
    renderHeader(); renderFooter(); updateBadge(); bindNewsletter(); initReveal(); initCartDrawer();
    /* real header height for sticky bars/columns (var --hdr-h) */
    var setH = function () { var h = document.querySelector('.site-header'); if (h) document.documentElement.style.setProperty('--hdr-h', h.offsetHeight + 'px'); };
    setH(); window.addEventListener('load', setH); window.addEventListener('resize', setH);
    // keep badge in sync across tabs
    window.addEventListener('storage', function (e) { if (e.key === KEY) { memory = null; updateBadge(); } });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
