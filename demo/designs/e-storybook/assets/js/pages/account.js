/* account.html — demo subscription dashboard */
(function () {
  'use strict';
  var S = window.SITE || {}, esc = window.escapeHTML, $ = function (id) { return document.getElementById(id); }, opts = S.optionSets || {};
  var st = { genre: 'romance', drink: 'tea', box: 2, total: 6 };
  function find(key, id) { return ((opts[key] || {}).values || []).filter(function (v) { return v.id === id; })[0] || { label: id }; }
  function overview() { var g = find('genre', st.genre).label, d = find('drink', st.drink).label; $('panel-overview').innerHTML = '<div class="sub-card"><span class="eyebrow">Your subscription</span><h2>Just One More Chapter Bundle</h2><p class="account-subline">6 months · box ' + st.box + ' of ' + st.total + ' · ' + esc(g) + ' · ' + esc(d) + '</p><div class="prog"><span style="width:' + (st.box / st.total * 100) + '%"></span></div><p class="small text-muted-cc mt-3">A new book and drink each month in this bundle’s style.</p></div>'; }
  function prefs() { $('prefs-box-label').textContent = 'box ' + (st.box + 1) + ' of ' + st.total; $('opt-genre').innerHTML = (opts.genre.values || []).slice(0, 8).map(function (v) { return '<button class="option-card ' + (st.genre === v.id ? 'selected' : '') + '" type="button" data-group="genre" data-id="' + v.id + '">' + esc(v.label) + '</button>'; }).join(''); $('opt-drink').innerHTML = (opts.drink.values || []).map(function (v) { return '<button class="option-card ' + (st.drink === v.id ? 'selected' : '') + '" type="button" data-group="drink" data-id="' + v.id + '">' + esc(v.label) + '</button>'; }).join(''); var fw = $('format-wrap'); if (fw) fw.hidden = true; }
  function manage() { $('manage-body').innerHTML = '<div class="manage-row"><div><h3 class="h6">Change next box</h3><p>Update your genre or drink before the 20th.</p></div><button class="btn-cc btn-cc-outline btn-cc-sm" type="button" id="m-skip">Skip next box</button></div><div class="manage-row"><div><h3 class="h6">Cancel subscription</h3><p>Cancel before the next box is packed.</p></div><button class="btn-cc btn-cc-danger btn-cc-sm" type="button" id="m-cancel">Cancel</button></div>'; }
  function orders() { $('orders-body').innerHTML = '<tr><td>Order #10042</td><td>Just One More Chapter Bundle</td><td>Subscription · 6 months</td><td>On its way</td></tr>'; }
  overview(); prefs(); manage(); orders();
  document.addEventListener('click', function (e) { var b = e.target.closest('[data-group]'); if (b) { st[b.dataset.group] = b.dataset.id; prefs(); } if (e.target.id === 'save-prefs') { overview(); showToast('Next box preferences saved'); } });
})();
