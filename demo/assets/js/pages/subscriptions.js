(function () {
  'use strict';
  var S = window.SITE, esc = window.escapeHTML, fmt = window.formatAUD;
  var plans = S.plans;
  function fix(n) { return fmt(n); }

  // Plan cards
  var html = plans.map(function (p) {
    var featured = p.badge === 'Most loved';
    var perText = p.type === 'rolling' ? 'per month, rolling' : p.months > 1 ? fix(p.perMonth) + '/mo, paid up front' : 'one-off, plus shipping';
    var items = [
      p.freeShipping ? 'Free shipping Australia-wide' : 'Shipping from A$9.95',
      p.months > 1 ? p.months + ' boxes, one a month' : (p.type === 'rolling' ? 'A new box every month' : '1 box'),
      p.type === 'rolling' ? 'Skip, pause or cancel anytime' : 'Choose genre and drink each month'
    ];
    var off = [];
    if (p.payInThree) items.push('Pay in 3 instalments'); else off.push('Pay in 3');
    if (p.afterpay) items.push('Afterpay and Zip'); else off.push('Afterpay and Zip');
    return '<div class="col-sm-6 col-lg-4 col-xl-custom reveal"><article class="plan-card' + (featured ? ' featured' : '') + '" aria-labelledby="pc-' + esc(p.id) + '">' +
      (p.badge ? '<span class="badge-cc badge-cc-primary">' + esc(p.badge) + '</span>' : '') +
      '<h3 id="pc-' + esc(p.id) + '">' + esc(p.name) + '</h3><p class="blurb">' + esc(p.blurb) + '</p>' +
      '<div class="plan-price">' + fix(p.price) + '</div><div class="plan-per">' + esc(perText) + '</div>' +
      '<div><span class="plan-save">' + esc(p.saving) + '</span></div>' +
      '<ul class="plan-list">' + items.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') +
      off.map(function (t) { return '<li class="off">Not available: ' + esc(t) + '</li>'; }).join('') + '</ul>' +
      '<a class="btn-cc ' + (featured ? 'btn-cc-primary' : 'btn-cc-outline') + ' btn-cc-block" href="build-your-box.html?plan=' + encodeURIComponent(p.id) + '">Choose ' + esc(p.name) + '</a></article></div>';
  }).join('');
  document.getElementById('planCards').innerHTML = html;

  // Comparison table
  var yes = '<i class="fa-solid fa-check yes" aria-hidden="true"></i><span class="visually-hidden">Yes</span>';
  var no = '<i class="fa-solid fa-minus no" aria-hidden="true"></i><span class="visually-hidden">No</span>';
  var rows = [
    ['Price today', function (p) { return '<strong>' + fix(p.price) + '</strong>'; }],
    ['Per month', function (p) { return fix(p.perMonth); }],
    ['Boxes', function (p) { return p.type === 'rolling' ? 'Ongoing' : p.months; }],
    ['Saving', function (p) { return esc(p.saving); }],
    ['Free shipping', function (p) { return p.freeShipping ? yes : no; }],
    ['Pay in 3', function (p) { return p.payInThree ? yes : no; }],
    ['Afterpay / Zip', function (p) { return p.afterpay ? yes : no; }],
    ['Skip / pause / cancel', function (p) { return p.type === 'rolling' ? yes : no; }],
    ['Gift option', function () { return yes; }]
  ];
  document.getElementById('compareTable').innerHTML = '<thead><tr><th scope="col">Plan</th>' +
    plans.map(function (p) { return '<th scope="col">' + esc(p.name) + '</th>'; }).join('') + '</tr></thead><tbody>' +
    rows.map(function (r) { return '<tr><th scope="row">' + r[0] + '</th>' + plans.map(function (p) { return '<td>' + r[1](p) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody>';

  // Pay in 3 worked example (6 months)
  var ex = plans.filter(function (p) { return p.id === '6mo'; })[0] || plans[3];
  var base = Math.floor(ex.price / 3 * 100) / 100, last = Math.round((ex.price - base * 2) * 100) / 100;
  document.getElementById('payExample').innerHTML = '<span class="badge-cc badge-cc-blush">Worked example</span>' +
    '<h3 class="mt-3">' + esc(ex.name) + ' package: ' + fix(ex.price) + '</h3>' +
    '<p class="text-muted-cc mb-0">Choose Pay in 3 at checkout and your total is split into three payments:</p>' +
    '<div class="inst-row"><div class="inst"><strong>' + fix(base) + '</strong><span>Today</span></div><div class="inst"><strong>' + fix(base) + '</strong><span>In 1 month</span></div><div class="inst"><strong>' + fix(last) + '</strong><span>In 2 months</span></div></div>' +
    '<p class="small text-muted-cc mb-0">Your boxes still arrive monthly for all ' + ex.months + ' months, and shipping stays free.</p>';

  // FAQ snippet
  var faqs = S.faq.filter(function (f) { return /subscription/i.test(f.cat); });
  document.getElementById('subFaq').innerHTML = faqs.map(function (f, i) {
    return '<div class="accordion-item"><h3 class="accordion-header"><button class="accordion-button collapsed" type="button" data-bs-toggle="collapse" data-bs-target="#sf' + i + '" aria-expanded="false" aria-controls="sf' + i + '">' + esc(f.q) + '</button></h3>' +
      '<div id="sf' + i + '" class="accordion-collapse collapse" data-bs-parent="#subFaq"><div class="accordion-body">' + esc(f.a) + '</div></div></div>';
  }).join('');
})();
