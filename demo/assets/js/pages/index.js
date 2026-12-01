/* index.html — renders sections from window.SITE */
(function () {
  var S = window.SITE, $ = function (id) { return document.getElementById(id); };
  var genreName = function (id) { var g = S.genres.filter(function (x) { return x.id === id; })[0]; return g ? g.name : ''; };

  $('howSteps').innerHTML = S.howItWorks.map(function (s, i) {
    return '<div class="col-md-4 reveal reveal-delay-' + i + '"><div class="text-center px-lg-3">' +
      '<div class="icon-circle"><i class="' + s.icon + '" aria-hidden="true"></i></div>' +
      '<div class="step-number">0' + s.n + '</div><h3 class="h4 mt-2">' + s.title + '</h3><p class="text-muted-cc">' + s.text + '</p></div></div>';
  }).join('');

  $('genreGrid').innerHTML = S.genres.map(function (g, i) {
    return '<div class="col-6 col-lg-3 reveal reveal-delay-' + (i % 4) + '"><a class="photo-card" href="build-your-box.html?genre=' + g.id + '">' +
      '<img src="' + g.image + '" alt="" loading="lazy" width="800" height="1000"><div class="pc-body">' +
      '<i class="' + g.icon + ' mb-2" aria-hidden="true"></i>' + (g.ageRestricted ? ' <span class="badge-cc badge-cc-18 ms-1">18+</span>' : '') +
      '<h3 class="h5">' + g.name + '</h3><p class="d-none d-md-block">' + g.desc + '</p></div></a></div>';
  }).join('');

  $('drinkRow').innerHTML = S.drinks.map(function (d) {
    return '<a class="drink-item reveal" href="build-your-box.html?drink=' + d.id + '" style="color:inherit"><img src="' + d.image + '" alt="' + d.name + '" loading="lazy" width="170" height="170">' +
      '<div class="tag mt-3">' + d.type + '</div><h3>' + d.name + '</h3><p>' + d.notes + '</p></a>';
  }).join('');

  $('planGrid').innerHTML = S.plans.map(function (p, i) {
    var feat = p.badge === 'Most loved';
    return '<div class="col-sm-6 col-lg-4 col-xl reveal reveal-delay-' + (i % 3) + '"><div class="plan-card' + (feat ? ' featured' : '') + '">' +
      (p.badge ? '<span class="badge-cc badge-cc-primary plan-badge">' + p.badge + '</span>' : '') +
      '<h3 class="h5">' + p.name + '</h3><div class="plan-price">' + formatAUD(p.price) + '</div>' +
      '<div class="plan-per">' + (p.type === 'rolling' ? 'per month' : p.months > 1 ? formatAUD(p.perMonth) + ' / month' : 'one-off') + '</div>' +
      '<div class="plan-save">' + p.saving + '</div><p class="small text-muted-cc">' + p.blurb + '</p>' +
      '<p class="small mb-3">' + (p.freeShipping ? '<i class="fa-solid fa-truck-fast text-success me-1"></i>Free shipping' : 'Shipping from A$9.95') + '</p>' +
      '<a class="btn-cc ' + (feat ? 'btn-cc-primary' : 'btn-cc-outline') + '" href="build-your-box.html?plan=' + p.id + '">Choose ' + p.name + '</a></div></div>';
  }).join('');

  var featured = S.products.slice(0, 6);
  $('bundleGrid').innerHTML = featured.map(function (p, i) {
    return '<div class="col-sm-6 col-lg-4 reveal reveal-delay-' + (i % 3) + '"><article class="card-cc bundle-card">' +
      '<a class="card-img d-block" href="product.html?id=' + p.id + '"><img src="' + p.images[0] + '" alt="' + p.name + '" loading="lazy" width="900" height="900"></a>' +
      '<div class="card-body-cc"><span class="b-genre">' + genreName(p.genre) + '</span>' +
      '<h3><a href="product.html?id=' + p.id + '" style="color:inherit">' + p.name + '</a></h3><p class="b-desc">' + p.description + '</p>' +
      '<div class="d-flex align-items-center justify-content-between"><span class="price h5 mb-0">' + formatAUD(p.price) + '</span>' +
      '<button class="btn-cc btn-cc-primary btn-cc-sm js-add" type="button" data-id="' + p.id + '"><i class="fa-solid fa-bag-shopping"></i> Add to cart</button></div></div></article></div>';
  }).join('');
  $('bundleGrid').addEventListener('click', function (e) {
    var b = e.target.closest('.js-add'); if (!b) return;
    var p = S.products.filter(function (x) { return x.id === b.dataset.id; })[0];
    Cart.add({ id: p.id, kind: 'product', name: p.name, price: p.price, qty: 1, image: p.images[0], meta: {} });
    showToast(p.name + ' added to your cart');
  });

  $('testimonialGrid').innerHTML = S.testimonials.map(function (t, i) {
    return '<div class="col-md-6 col-lg-4 reveal reveal-delay-' + (i % 3) + '"><figure class="testi-card mb-0"><div class="quote-mark" aria-hidden="true">&ldquo;</div>' +
      '<div class="stars mb-2" aria-label="' + t.rating + ' out of 5 stars">' + '<i class="fa-solid fa-star"></i>'.repeat(t.rating) + '</div>' +
      '<blockquote class="mb-0">' + t.text + '</blockquote><figcaption class="who"><img src="' + t.image + '" alt="" loading="lazy" width="48" height="48"><div><strong>' + t.name + '</strong><span>' + t.place + '</span></div></figcaption></figure></div>';
  }).join('');

  $('igGrid').innerHTML = S.instagram.map(function (src, i) {
    return '<div class="col-4 col-md-2 reveal reveal-delay-' + (i % 3) + '"><a href="#" aria-label="Instagram photo ' + (i + 1) + '"><img src="' + src + '" alt="Cosy book and brew moment" loading="lazy" width="500" height="500"></a></div>';
  }).join('');

  initReveal();
})();
