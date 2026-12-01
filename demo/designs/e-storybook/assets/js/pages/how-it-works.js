/* how-it-works.html — renders steps, genres and drinks from window.SITE */
(function () {
  var S = window.SITE || {};
  var imgs = [
    '../../assets/img/stock/reading-2.jpg',
    '../../assets/img/stock/tea-3.jpg',
    '../../assets/img/stock/gift-4.jpg'
  ];
  var steps = document.getElementById('stepRows');
  if (steps && S.howItWorks) {
    steps.innerHTML = S.howItWorks.map(function (s, i) {
      return '<div class="step-row reveal' + (i % 2 ? ' flip' : '') + '">' +
        '<div class="step-img"><img src="' + imgs[i] + '" alt="" loading="lazy" width="1000" height="750"></div>' +
        '<div><div class="step-number" aria-hidden="true">0' + s.n + '</div>' +
        '<h3 class="h2">' + escapeHTML(s.title) + '</h3>' +
        '<p class="lead mb-3">' + escapeHTML(s.text) + '</p>' +
        '<p class="mb-0"><i class="' + s.icon + ' me-2 text-primary" aria-hidden="true"></i>Step ' + s.n + ' of 3</p></div></div>';
    }).join('');
  }

  var genres = document.getElementById('genrePreview');
  if (genres && S.genres) {
    genres.innerHTML = S.genres.slice(0, 4).map(function (g) {
      return '<div class="col-6 col-lg-3 reveal"><a class="genre-mini" href="build-your-box.html?genre=' + g.id + '">' +
        '<img src="' + g.image + '" alt="" loading="lazy" width="800" height="1000"><span>' + escapeHTML(g.name) + '</span></a></div>';
    }).join('');
  }

  var drinks = document.getElementById('drinkPreview');
  if (drinks && S.drinks) {
    drinks.innerHTML = S.drinks.slice(0, 8).map(function (d) {
      return '<a class="reveal" href="build-your-box.html?drink=' + d.id + '"><img src="' + d.image + '" alt="' + escapeHTML(d.name) +
        '" loading="lazy" width="130" height="130"><strong>' + escapeHTML(d.name) + '</strong><small>' + escapeHTML(d.notes) + '</small></a>';
    }).join('');
  }
})();
