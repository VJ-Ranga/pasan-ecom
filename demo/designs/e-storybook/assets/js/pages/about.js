/* about.html — renders testimonials from window.SITE */
(function () {
  var S = window.SITE || {};
  var el = document.getElementById('aboutTestimonials');
  if (!el || !S.testimonials) return;
  el.innerHTML = S.testimonials.map(function (t, i) {
    var stars = new Array(t.rating + 1).join('<i class="ph-light ph-star" aria-hidden="true"></i>');
    return '<div class="col-md-6 col-lg-4 reveal reveal-delay-' + (i % 3) + '"><figure class="testi-card m-0">' +
      '<div class="stars" aria-label="' + t.rating + ' out of 5 stars">' + stars + '</div>' +
      '<blockquote class="mb-0"><p>&ldquo;' + escapeHTML(t.text) + '&rdquo;</p></blockquote>' +
      '<figcaption class="who"><img src="' + t.image + '" alt="" loading="lazy" width="48" height="48"><div><strong>' +
      escapeHTML(t.name) + '</strong><span>' + escapeHTML(t.place) + '</span></div></figcaption></figure></div>';
  }).join('');
})();
