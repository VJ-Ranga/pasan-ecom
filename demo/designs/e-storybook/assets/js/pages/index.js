/* index.html — product-led store homepage, renders from window.SITE */
(function () {
  'use strict';
  var S = window.SITE || {}, esc = window.escapeHTML, $ = function (id) { return document.getElementById(id); };
  var products = S.products || [];

  function productCard(p) {
    var imgs = p.images || [];
    var badge = p.soldOut ? '<span class="pc-badge sold">Sold out</span>' : (p.badge ? '<span class="pc-badge' + (/new/i.test(p.badge) ? ' new' : '') + '">' + esc(p.badge) + '</span>' : '');
    var href = 'product.html?id=' + encodeURIComponent(p.id);
    var full = Math.round(Number(p.rating) || 0);
    var stars = '<span class="stars" aria-hidden="true">' + '<i class="fa-solid fa-star"></i>'.repeat(Math.max(0, Math.min(5, full))) + '</span>';
    return '<article class="product-card">' +
      '<a class="pc-media" href="' + href + '" tabindex="-1" aria-hidden="true">' + badge +
      (imgs[0] ? '<img src="' + esc(imgs[0]) + '" alt="" width="600" height="600" loading="lazy">' : '') +
      (imgs[1] ? '<img class="pc-img2" src="' + esc(imgs[1]) + '" alt="" width="600" height="600" loading="lazy">' : '') + '</a>' +
      '<h3 class="pc-title"><a href="' + href + '">' + esc(p.name) + '</a></h3>' +
      (p.rating ? '<div class="pc-rating" aria-label="Rated ' + p.rating + ' out of 5 from ' + (p.reviews || 0) + ' reviews">' + stars + '<span>(' + (p.reviews || 0) + ')</span></div>' : '') +
      '<div class="pc-price">From ' + formatAUD(p.price) + (p.compareAt ? '<s aria-label="was ' + formatAUD(p.compareAt) + '">' + formatAUD(p.compareAt) + '</s>' : '') + '</div>' +
      '<a class="btn-cc btn-cc-outline btn-cc-sm" href="' + href + '">' + (p.soldOut ? 'View' : 'Choose options') + '</a></article>';
  }

  function row(cid, pink) {
    var c = (S.collections || []).filter(function (x) { return x.id === cid; })[0] || { id: cid, name: cid, emoji: '' };
    var list = products.filter(function (p) { return p.collection === cid; }).slice(0, 4);
    if (!list.length) return '';
    return '<section class="coll-row' + (pink ? ' pink' : '') + '"><div class="container">' +
      '<div class="coll-head reveal"><h2>' + esc(c.name) + ' <span aria-hidden="true">' + (c.emoji || '') + '</span></h2>' + (c.blurb ? '<p>' + esc(c.blurb) + '</p>' : '') + '</div>' +
      '<div class="row g-3 g-md-4">' + list.map(function (p, i) { return '<div class="col-6 col-lg-3 reveal reveal-delay-' + (i % 4) + '">' + productCard(p) + '</div>'; }).join('') + '</div>' +
      '<div class="coll-foot"><a class="btn-cc btn-cc-primary" href="shop.html?c=' + encodeURIComponent(cid) + '">View all</a></div></div></section>';
  }
  $('collectionRows').innerHTML = row('book-brew', true) + row('blind-date', false) + row('bundles', true);
  $('goodiesRow').innerHTML = row('accessories', false);

  /* shop by style */
  var styles = (S.optionSets && S.optionSets.style && S.optionSets.style.values) || [];
  $('styleRow').innerHTML = styles.map(function (v) {
    return '<a class="style-pill" href="product.html?id=book-brew-box&amp;style=' + encodeURIComponent(v.id) + '"><span class="sp-circle" aria-hidden="true">' + (v.emoji || '') + '</span>' + esc(v.label) + '</a>';
  }).join('');

  $('reviewStrip').innerHTML = (S.testimonials || []).map(function (t) {
    return '<figure class="review-card mb-0"><div class="stars" aria-label="' + t.rating + ' out of 5 stars">' + '<i class="fa-solid fa-star"></i>'.repeat(t.rating || 5) + '</div>' +
      '<blockquote class="mb-0 mt-2">&ldquo;' + esc(t.text) + '&rdquo;</blockquote><figcaption><strong>' + esc(t.name) + '</strong><span>' + esc(t.place) + '</span></figcaption></figure>';
  }).join('');

  $('igGrid').innerHTML = (S.instagram || []).map(function (src, i) {
    return '<div class="col-4 col-md-2"><a href="#" aria-label="Instagram photo ' + (i + 1) + '"><img src="' + esc(src) + '" alt="Cosy book and brew moment" loading="lazy" width="500" height="500"></a></div>';
  }).join('');

  /* banner slideshow */
  var slides = [
    { img: '../../assets/img/stock/bookcoffee-1.jpg', h: 'Book &amp; Brew Box &#9749;&#128218;', t: 'Your favourite genre plus a cosy drink, hand-packed and posted to your door.', href: 'product.html?id=book-brew-box', cta: 'Build my box' },
    { img: '../../assets/img/stock/gift-3.jpg', h: 'Blind Date with a Book &#128140;', t: 'Wrapped, mysterious and made for falling in love with a new story.', href: 'shop.html?c=blind-date', cta: 'Pick a date' },
    { img: '../../assets/img/stock/cozy-1.jpg', h: 'Join the Subscription Club &#128257;', t: 'Save 10%, ship free and unplug every single month.', href: 'subscriptions.html', cta: 'See plans' }
  ];
  var track = $('bannerTrack'), dots = $('bnDots'), cur = 0, playing = true, timer = null;
  track.innerHTML = slides.map(function (s, i) {
    return '<div class="b-slide" role="group" aria-roledescription="slide" aria-label="' + (i + 1) + ' of ' + slides.length + '"><img src="' + s.img + '" alt="" width="1920" height="800"' + (i ? ' loading="lazy"' : ' fetchpriority="high"') + '>' +
      '<div class="container"><h2>' + s.h + '</h2><p>' + s.t + '</p><a class="btn-cc btn-cc-light btn-cc-lg" href="' + s.href + '">' + s.cta + '</a></div></div>';
  }).join('');
  dots.innerHTML = slides.map(function (s, i) { return '<button type="button" aria-label="Go to slide ' + (i + 1) + '"></button>'; }).join('');
  function go(i) {
    cur = (i + slides.length) % slides.length;
    track.style.transform = 'translateX(-' + cur * 100 + '%)';
    Array.prototype.forEach.call(dots.children, function (d, k) { d.setAttribute('aria-current', k === cur); });
    Array.prototype.forEach.call(track.children, function (el, k) { el.setAttribute('aria-hidden', k !== cur); });
  }
  function sched() { clearInterval(timer); if (playing && !reduce) timer = setInterval(function () { go(cur + 1); }, 6000); }
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce) playing = false;
  $('bnPrev').addEventListener('click', function () { go(cur - 1); sched(); });
  $('bnNext').addEventListener('click', function () { go(cur + 1); sched(); });
  dots.addEventListener('click', function (e) { var k = Array.prototype.indexOf.call(dots.children, e.target.closest('button')); if (k > -1) { go(k); sched(); } });
  var pb = $('bnPause');
  function paintPause() { pb.innerHTML = '<i class="fa-solid ' + (playing ? 'fa-pause' : 'fa-play') + '"></i>'; pb.setAttribute('aria-label', playing ? 'Pause slideshow' : 'Play slideshow'); }
  pb.addEventListener('click', function () { playing = !playing; paintPause(); sched(); });
  var sx = null, banner = $('banner');
  banner.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; }, { passive: true });
  banner.addEventListener('touchend', function (e) { if (sx == null) return; var dx = e.changedTouches[0].clientX - sx; if (Math.abs(dx) > 40) { go(cur + (dx < 0 ? 1 : -1)); sched(); } sx = null; });
  banner.addEventListener('mouseenter', function () { clearInterval(timer); });
  banner.addEventListener('mouseleave', sched);
  paintPause(); go(0); sched();

  initReveal();
})();
