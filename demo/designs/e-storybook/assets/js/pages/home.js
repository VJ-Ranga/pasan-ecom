/* E Storybook homepage: full-screen crossfade slider, season tiles, product rows, reviews, IG grid */
(function () {
  'use strict';
  var S = window.SITE || {}, products = S.products || [];
  var esc = window.escapeHTML || function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var money = window.formatAUD || function (n) { return 'A$' + Number(n).toFixed(2); };
  var $ = function (id) { return document.getElementById(id); };
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var IMG = '../../assets/img/stock/';

  /* ---------- hero ---------- */
  var slides = [
    { img: '../hero/hero-christmas.jpg', tag: 'Christmas Bundles', title: 'Wrapped up for the book lover in your life', text: 'A blind date with a book, a cosy drink and little bookish treats, ready to gift.', href: 'shop.html?season=christmas' },
    { img: '../hero/hero-summer.jpg', tag: 'Summer Reads', title: 'Your summer reading, sorted', text: 'Pick romance, mystery or fantasy and a drink you love. We wrap the rest.', href: 'shop.html?season=summer' },
    { img: '../hero/hero-subscribe.jpg', tag: 'Subscribe & save', title: 'One-off treat or every month', text: 'Any bundle can be a 3, 6 or 12 month subscription and save up to 15%.', href: 'shop.html' }
  ];
  $('heroSlides').innerHTML = slides.map(function (s, i) {
    return '<div class="gh-slide' + (i ? '' : ' is-on') + '" role="group" aria-roledescription="slide" aria-label="' + (i + 1) + ' of ' + slides.length + '"' + (i ? ' aria-hidden="true"' : '') + '>' +
      '<img src="' + IMG + s.img + '" alt="" width="1920" height="1200"' + (i ? ' loading="lazy"' : ' fetchpriority="high"') + '>' +
      '<div class="gh-slide-copy"><span class="gh-tag">' + esc(s.tag) + '</span><h1>' + esc(s.title) + '</h1><p>' + esc(s.text) + '</p>' +
      '<div class="gh-slide-btns"><a class="gh-btn" href="' + s.href + '"' + (i ? ' tabindex="-1"' : '') + '>Shop now</a><a class="gh-btn gh-btn-ghost" href="shop.html"' + (i ? ' tabindex="-1"' : '') + '>All bundles</a></div></div></div>';
  }).join('');
  $('heroDots').innerHTML = slides.map(function (s, i) { return '<button type="button" aria-label="Show slide ' + (i + 1) + '"' + (i ? '' : ' aria-current="true"') + '></button>'; }).join('');
  var cur = 0, timer = null, slideEls = $('heroSlides').children, dotEls = $('heroDots').children;
  function go(n) {
    cur = (n + slides.length) % slides.length;
    for (var i = 0; i < slideEls.length; i++) {
      var on = i === cur;
      slideEls[i].classList.toggle('is-on', on);
      slideEls[i].setAttribute('aria-hidden', on ? 'false' : 'true');
      slideEls[i].querySelectorAll('a').forEach(function (a) { if (on) a.removeAttribute('tabindex'); else a.setAttribute('tabindex', '-1'); });
      dotEls[i].setAttribute('aria-current', on ? 'true' : 'false');
    }
  }
  function play() { stop(); if (!reduce) timer = setInterval(function () { go(cur + 1); }, 6000); }
  function stop() { if (timer) clearInterval(timer); timer = null; }
  $('heroPrev').addEventListener('click', function () { go(cur - 1); play(); });
  $('heroNext').addEventListener('click', function () { go(cur + 1); play(); });
  $('heroDots').addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) { go(Array.prototype.indexOf.call(dotEls, b)); play(); } });
  var hero = $('hero'), sx = null;
  hero.addEventListener('mouseenter', stop); hero.addEventListener('mouseleave', play);
  hero.addEventListener('focusin', stop); hero.addEventListener('focusout', play);
  hero.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; }, { passive: true });
  hero.addEventListener('touchend', function (e) { if (sx !== null) { var dx = e.changedTouches[0].clientX - sx; if (Math.abs(dx) > 40) { go(cur + (dx < 0 ? 1 : -1)); play(); } } sx = null; }, { passive: true });
  play();

  /* ---------- marquee ---------- */
  var msgs = ['Postage from A$9.95 per box', 'Pick your book genre and your drink', 'One-off gift or 3, 6, 12 month subscription', 'Hand-wrapped in Australia', 'Pay in 4 with Afterpay'];
  var line = msgs.map(function (m) { return '<span>' + esc(m) + '</span><i class="ph-fill ph-heart" aria-hidden="true"></i>'; }).join('');
  if ($('marquee')) $('marquee').innerHTML = '<div>' + line + '</div><div aria-hidden="true">' + line + '</div>';

  /* ---------- season tiles ---------- */
  var tileImg = { christmas: '../products/tile-christmas.jpg', summer: '../products/tile-summer.jpg', everyday: '../products/tile-everyday.jpg' };
  var tileList = (S.seasons || []).map(function (s) {
    return { name: s.name, href: 'shop.html?season=' + s.id, img: tileImg[s.id] || 'books-1.jpg', n: products.filter(function (p) { return p.season === s.id; }).length };
  });
  tileList.push({ name: 'All Bundles', href: 'shop.html', img: '../products/tile-all.jpg', n: products.length });
  $('tiles').innerHTML = tileList.map(function (t) {
    return '<a class="gh-tile" href="' + t.href + '"><span class="gh-tile-img"><img src="' + IMG + t.img + '" alt="" width="800" height="1000" loading="lazy"><span class="gh-tile-count">' + t.n + ' bundles</span></span>' +
      '<span class="gh-tile-body"><span class="gh-tile-name">' + esc(t.name) + '</span><span class="gh-tile-go">Shop now <i class="ph-light ph-arrow-right" aria-hidden="true"></i></span></span></a>';
  }).join('');

  /* ---------- product cards + rows ---------- */
  function stars(r) {
    var o = '';
    for (var i = 1; i <= 5; i++) o += '<i class="' + (r >= i - 0.25 ? 'ph-fill ph-star' : (r >= i - 0.75 ? 'ph-fill ph-star-half' : 'ph-light ph-star')) + '"></i>';
    return '<span class="gh-stars" aria-hidden="true">' + o + '</span>';
  }
  function card(p) {
    var href = 'product.html?id=' + encodeURIComponent(p.id), im = p.images || [];
    var sale = p.compareAt && p.compareAt > p.price;
    return '<article class="gh-card">' +
      '<a class="gh-card-media" href="' + href + '" tabindex="-1" aria-hidden="true">' +
        (p.badge ? '<span class="gh-badge' + (sale ? ' is-sale' : '') + '">' + esc(p.badge) + '</span>' : '') +
        '<img src="' + esc(im[0] || '') + '" alt="" width="700" height="700" loading="lazy">' +
        (im[1] ? '<img class="gh-card-alt" src="' + esc(im[1]) + '" alt="" width="700" height="700" loading="lazy">' : '') +
        '<span class="gh-card-cta">Choose options</span>' +
      '</a>' +
      '<h3 class="gh-card-title"><a href="' + href + '">' + esc(p.name) + '</a></h3>' +
      '<p class="gh-card-rate" aria-label="Rated ' + p.rating + ' out of 5 from ' + p.reviews + ' reviews">' + stars(p.rating) + '<span>(' + p.reviews + ')</span></p>' +
      '<p class="gh-card-price">' + (sale ? '<span class="now">' + money(p.price) + '</span> <s>' + money(p.compareAt) + '</s>' : money(p.price)) + '</p>' +
      '<p class="gh-card-sub">or subscribe &amp; save up to 15%</p>' +
    '</article>';
  }
  window.GH_CARD = card;
  var rowInfo = {
    christmas: ['Christmas Bundles', 'Gift-ready bundles for the bookworm on your list.'],
    summer: ['Summer Reads', 'Light, bright bundles for long afternoons.'],
    everyday: ['Everyday Favourites', 'Our most-loved bundles, all year round.']
  };
  Object.keys(rowInfo).forEach(function (id) {
    var el = $('row-' + id); if (!el) return;
    var list = products.filter(function (p) { return p.season === id; });
    el.innerHTML = '<div class="gh-row-head"><div><h2>' + rowInfo[id][0] + '</h2><p>' + rowInfo[id][1] + '</p></div><a class="gh-pill" href="shop.html?season=' + id + '">View all <i class="ph-light ph-arrow-right" aria-hidden="true"></i></a></div>' +
      '<div class="gh-grid">' + list.map(card).join('') + '</div>';
  });

  /* ---------- subscription plan boxes (real per-box price from the most popular bundle) ---------- */
  (function () {
    var el = $('subPlans'); if (!el) return;
    var base = (products.filter(function (p) { return p.badge === 'Bestseller'; })[0] || products[0] || { price: 99 }).price;
    var subs = (S.subscription && S.subscription.options) || [];
    el.innerHTML = subs.map(function (o) {
      var per = Math.round(base * (1 - o.save) * 100) / 100;
      return '<li' + (o.months === 6 ? ' class="is-pop"' : '') + '>' + (o.months === 6 ? '<em>Most popular</em>' : '') +
        '<strong>' + o.months + ' months</strong><span>save ' + Math.round(o.save * 100) + '%</span><small>from ' + money(per) + ' a box</small></li>';
    }).join('');
  })();

  /* ---------- reviews ---------- */
  var byId = {}; products.forEach(function (p) { byId[p.id] = p; });
  $('reviews').innerHTML = (S.reviews || []).slice(0, 3).map(function (r) {
    var p = byId[r.productId];
    return '<figure class="gh-review gh-review-photo">' + (p ? '<a class="gh-review-img" href="product.html?id=' + encodeURIComponent(p.id) + '" tabindex="-1" aria-hidden="true"><img src="' + esc(p.images[0]) + '" alt="" width="600" height="600" loading="lazy"></a>' : '') +
      '<div class="gh-review-body">' + stars(r.rating || 5) + '<blockquote>“' + esc(r.text) + '”</blockquote><figcaption><strong>' + esc(r.name) + '</strong> · ' + esc(r.place || '') +
      (p ? '<a href="product.html?id=' + encodeURIComponent(p.id) + '">' + esc(p.name) + '</a>' : '') + '</figcaption></div></figure>';
  }).join('');

  /* ---------- instagram ---------- */
  var ig = (S.instagram && S.instagram.length ? S.instagram : []).slice(0, 6);
  $('ig').innerHTML = ig.map(function (src, i) { return '<a href="#" aria-label="Instagram post ' + (i + 1) + '"><img src="' + esc(src) + '" alt="" width="500" height="500" loading="lazy"><i class="ph-fill ph-heart" aria-hidden="true"></i></a>'; }).join('');
})();
