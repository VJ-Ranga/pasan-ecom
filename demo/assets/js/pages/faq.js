/* faq.html — accordion from window.SITE.faq with live search + category chips */
(function () {
  var S = window.SITE || {};
  var list = document.getElementById('faqAccordion');
  var search = document.getElementById('faqSearch');
  var chipsEl = document.getElementById('faqChips');
  var countEl = document.getElementById('faqCount');
  var emptyEl = document.getElementById('faqEmpty');
  var resetBtn = document.getElementById('faqReset');
  if (!list || !S.faq) return;

  var items = S.faq;
  var cats = ['All'];
  items.forEach(function (f) { if (cats.indexOf(f.cat) === -1) cats.push(f.cat); });
  var active = 'All';

  /* WhatsApp links */
  document.querySelectorAll('.js-whatsapp').forEach(function (a) {
    a.href = 'https://wa.me/' + S.brand.whatsapp;
  });

  /* Build chips */
  chipsEl.innerHTML = cats.map(function (c) {
    return '<button type="button" class="chip" data-cat="' + escapeHTML(c) + '" aria-pressed="' + (c === active) + '">' + escapeHTML(c) + '</button>';
  }).join('');

  /* Build accordion (ids: faq-0 ...) */
  list.innerHTML = items.map(function (f, i) {
    return '<div class="accordion-item" data-cat="' + escapeHTML(f.cat) + '" data-text="' + escapeHTML((f.q + ' ' + f.a).toLowerCase()) + '">' +
      '<h3 class="accordion-header"><button class="accordion-button collapsed" type="button" data-bs-toggle="collapse" data-bs-target="#faq-' + i +
      '" aria-expanded="false" aria-controls="faq-' + i + '">' + escapeHTML(f.q) + '</button></h3>' +
      '<div id="faq-' + i + '" class="accordion-collapse collapse" data-bs-parent="#faqAccordion"><div class="accordion-body">' +
      '<span class="faq-cat-tag small text-muted-cc d-block mb-1">' + escapeHTML(f.cat) + '</span>' + escapeHTML(f.a) + '</div></div></div>';
  }).join('');

  function applyFilter() {
    var q = (search.value || '').trim().toLowerCase();
    var shown = 0;
    list.querySelectorAll('.accordion-item').forEach(function (item) {
      var okCat = active === 'All' || item.getAttribute('data-cat') === active;
      var okText = !q || item.getAttribute('data-text').indexOf(q) !== -1;
      var show = okCat && okText;
      item.hidden = !show;
      if (show) shown++;
    });
    countEl.textContent = 'Showing ' + shown + ' of ' + items.length + ' questions';
    emptyEl.hidden = shown !== 0;
  }

  chipsEl.addEventListener('click', function (e) {
    var b = e.target.closest('.chip');
    if (!b) return;
    active = b.getAttribute('data-cat');
    chipsEl.querySelectorAll('.chip').forEach(function (c) {
      c.setAttribute('aria-pressed', c === b ? 'true' : 'false');
    });
    applyFilter();
  });

  search.addEventListener('input', applyFilter);
  resetBtn.addEventListener('click', function () {
    search.value = '';
    active = 'All';
    chipsEl.querySelectorAll('.chip').forEach(function (c) {
      c.setAttribute('aria-pressed', c.getAttribute('data-cat') === 'All' ? 'true' : 'false');
    });
    applyFilter();
    search.focus();
  });

  applyFilter();
})();
