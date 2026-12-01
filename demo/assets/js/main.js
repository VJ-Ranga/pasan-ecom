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
        return i.kind === 'box' && i.meta && i.meta.planType && i.meta.planType !== 'one-off';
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
  var activeMap = { 'product.html': 'shop.html' };
  var activeFile = activeMap[file] || file;

  /* ---------- announcement + header ---------- */
  function renderHeader() {
    var host = document.getElementById('site-header');
    if (!host) return;
    var links = (S.nav || []).map(function (n) {
      var cur = n.href === activeFile ? ' class="active" aria-current="page"' : '';
      return '<li><a href="' + n.href + '"' + cur + '>' + esc(n.label) + '</a></li>';
    }).join('');
    var mlinks = (S.nav || []).map(function (n) {
      return '<li><a href="' + n.href + '"' + (n.href === activeFile ? ' class="active"' : '') + '>' + esc(n.label) + '</a></li>';
    }).join('');
    var announce = '';
    try { if (sessionStorage.getItem('cc_announce_closed') !== '1') {
      announce = '<div class="announce" id="announce"><i class="fa-solid fa-truck-fast" aria-hidden="true"></i>' + esc(S.announcement) +
        '<button type="button" aria-label="Dismiss announcement" id="announceClose"><i class="fa-solid fa-xmark"></i></button></div>';
    } } catch (e) { announce = '<div class="announce">' + esc(S.announcement) + '</div>'; }

    host.innerHTML = announce +
      '<header class="site-header" id="siteHeader"><div class="container"><div class="navbar-inner">' +
      '<a class="brand" href="index.html" aria-label="' + esc(S.brand.name) + ' home"><i class="fa-solid fa-book-open-reader" aria-hidden="true"></i>' + esc(S.brand.name) + '</a>' +
      '<nav aria-label="Main"><ul class="nav-links">' + links + '</ul></nav>' +
      '<div class="header-actions">' +
      '<a class="icon-btn" href="account.html" aria-label="My account"><i class="fa-regular fa-user"></i></a>' +
      '<a class="icon-btn" href="cart.html" aria-label="Cart"><i class="fa-solid fa-bag-shopping"></i><span class="cart-badge" hidden>0</span></a>' +
      '<button class="icon-btn menu-toggle" type="button" data-bs-toggle="offcanvas" data-bs-target="#mobileMenu" aria-controls="mobileMenu" aria-label="Open menu"><i class="fa-solid fa-bars"></i></button>' +
      '</div></div></div></header>' +
      '<div class="offcanvas offcanvas-end cc-offcanvas" tabindex="-1" id="mobileMenu" aria-labelledby="mobileMenuLabel">' +
      '<div class="offcanvas-header"><span class="brand" id="mobileMenuLabel">' + esc(S.brand.name) + '</span>' +
      '<button type="button" class="btn-close" data-bs-dismiss="offcanvas" aria-label="Close menu"></button></div>' +
      '<div class="offcanvas-body"><ul class="mobile-nav">' + mlinks + '</ul>' +
      '<a class="btn-cc btn-cc-primary btn-cc-block mt-4" href="build-your-box.html">Build your box</a></div></div>';

    var close = document.getElementById('announceClose');
    if (close) close.addEventListener('click', function () {
      try { sessionStorage.setItem('cc_announce_closed', '1'); } catch (e) {}
      document.getElementById('announce').remove();
      onScroll();
    });
    var hdr = document.getElementById('siteHeader');
    var onScroll = function () {
      // transparent header is fixed: sit below the announcement bar until it scrolls away
      var ann = document.getElementById('announce');
      var annH = ann ? ann.offsetHeight : 0;
      document.documentElement.style.setProperty('--announce-offset', Math.max(0, annH - window.scrollY) + 'px');
      hdr.classList.toggle('scrolled', window.scrollY > 40 || !document.body.classList.contains('header-transparent'));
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
    if (!document.querySelector('.wa-float')) {
      var a = document.createElement('a');
      a.className = 'wa-float';
      a.href = 'https://wa.me/' + S.brand.whatsapp + '?text=' + encodeURIComponent('Hi ' + S.brand.name + '! I have a question.');
      a.target = '_blank'; a.rel = 'noopener';
      a.setAttribute('aria-label', 'Chat with us on WhatsApp');
      a.innerHTML = '<i class="fa-brands fa-whatsapp" aria-hidden="true"></i>';
      document.body.appendChild(a);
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
