/* how-it-works.html — renders shared bundle steps and choices */
(function () {
  var S = window.SITE || {}, esc = window.escapeHTML, imgs = ['../../assets/img/stock/reading-2.jpg', '../../assets/img/stock/tea-3.jpg', '../../assets/img/stock/gift-4.jpg'];
  var steps = document.getElementById('stepRows'), genres = (S.optionSets && S.optionSets.genre && S.optionSets.genre.values) || [], drinks = (S.optionSets && S.optionSets.drink && S.optionSets.drink.values) || [];
  if (steps) steps.innerHTML = (S.howItWorks || []).map(function (s, i) { return '<div class="step-row reveal' + (i % 2 ? ' flip' : '') + '"><div class="step-img"><img src="' + imgs[i] + '" alt="" loading="lazy" width="1000" height="750"></div><div><div class="step-number">0' + s.n + '</div><h3 class="h2">' + esc(s.title) + '</h3><p class="lead mb-3">' + esc(s.text) + '</p><p class="mb-0">Step ' + s.n + ' of 3</p></div></div>'; }).join('');
  var ge = document.getElementById('genrePreview'); if (ge) ge.innerHTML = genres.slice(0, 8).map(function (g) { return '<div class="col-6 col-lg-3"><a class="genre-mini" href="shop.html"><span>' + esc(g.label) + '</span></a></div>'; }).join('');
  var dr = document.getElementById('drinkPreview'); if (dr) dr.innerHTML = drinks.map(function (d) { return '<a class="reveal" href="shop.html"><strong>' + esc(d.label) + '</strong><small>Choose this drink on any bundle</small></a>'; }).join('');
})();
