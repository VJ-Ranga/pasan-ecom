/* Shared product card (same markup as the homepage). window.GH.card(p), window.GH.stars(r) */
(function () {
  'use strict';
  var esc = window.escapeHTML || function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var money = function (n) { return window.formatAUD ? window.formatAUD(n) : 'A$' + Number(n).toFixed(2); };
  function stars(r) {
    var o = '';
    for (var i = 1; i <= 5; i++) o += '<i class="' + (r >= i - 0.25 ? 'ph-fill ph-star' : (r >= i - 0.75 ? 'ph-fill ph-star-half' : 'ph-light ph-star')) + '"></i>';
    return '<span class="gh-stars" aria-hidden="true">' + o + '</span>';
  }
  function card(p, headingTag) {
    var h = headingTag || 'h3', href = 'product.html?id=' + encodeURIComponent(p.id), im = p.images || [], sale = p.compareAt && p.compareAt > p.price;
    return '<article class="gh-card"><a class="gh-card-media" href="' + href + '" tabindex="-1" aria-hidden="true">' +
      (p.badge ? '<span class="gh-badge' + (sale ? ' is-sale' : '') + '">' + esc(p.badge) + '</span>' : '') +
      '<img src="' + esc(im[0] || '') + '" alt="" width="700" height="700" loading="lazy">' +
      (im[1] ? '<img class="gh-card-alt" src="' + esc(im[1]) + '" alt="" width="700" height="700" loading="lazy">' : '') +
      '<span class="gh-card-cta">Choose options</span></a>' +
      '<' + h + ' class="gh-card-title"><a href="' + href + '">' + esc(p.name) + '</a></' + h + '>' +
      '<p class="gh-card-rate" aria-label="Rated ' + p.rating + ' out of 5 from ' + p.reviews + ' reviews">' + stars(p.rating) + '<span>(' + p.reviews + ')</span></p>' +
      '<p class="gh-card-price">' + (sale ? '<span class="now">' + money(p.price) + '</span> <s>' + money(p.compareAt) + '</s>' : money(p.price)) + '</p>' +
      '<p class="gh-card-sub">or subscribe &amp; save up to 15%</p></article>';
  }
  window.GH = { card: card, stars: stars, esc: esc };
})();
