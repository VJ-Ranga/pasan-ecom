(function () {
  'use strict';
  var S = window.SITE, esc = window.escapeHTML;
  var KEY = 'cc_packed_v1';
  var packed = {};
  try { packed = JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (e) {}
  function savePacked() { try { localStorage.setItem(KEY, JSON.stringify(packed)); } catch (e) {} }
  function $(id) { return document.getElementById(id); }
  function by(arr, id) { return arr.filter(function (x) { return x.id === id; })[0] || { name: id || '' }; }

  var MN = ['January','February','March','April','May','June','July','August','September','October','November','December'];
  var now = new Date(), months = [];
  for (var i = 0; i < 3; i++) { var d = new Date(now.getFullYear(), now.getMonth() + i, 1); months.push({ v: d.getFullYear() + '-' + (d.getMonth() + 1), l: MN[d.getMonth()] + ' ' + d.getFullYear() }); }
  $('f-month').innerHTML = months.map(function (m) { return '<option value="' + m.v + '">' + m.l + '</option>'; }).join('');

  var rows = S.subscribers.map(function (s) {
    return { s: s, plan: by(S.plans, s.planId), genre: by(S.genres, s.genreId), drink: by(S.drinks, s.drinkId),
      fmt: s.coffeeFormat ? by(S.coffeeFormats, s.coffeeFormat).name : '', extras: s.extras.map(function (x) { return by(S.extras, x).name; }),
      last: s.planId !== 'monthly' && s.planId !== 'single' && s.boxNumber === s.totalBoxes };
  });
  function opts(el, label, items) { el.innerHTML = '<option value="">All ' + label + '</option>' + items.map(function (x) { return '<option value="' + esc(x[0]) + '">' + esc(x[1]) + '</option>'; }).join(''); }
  function uniq(a) { return a.filter(function (v, i) { return a.indexOf(v) === i; }).sort(); }
  opts($('f-genre'), 'genres', S.genres.map(function (g) { return [g.id, g.name]; }));
  opts($('f-drink'), 'drinks', S.drinks.map(function (g) { return [g.id, g.name]; }));
  opts($('f-plan'), 'plans', S.plans.map(function (g) { return [g.id, g.name]; }));
  opts($('f-state'), 'states', uniq(rows.map(function (r) { return r.s.state; })).map(function (x) { return [x, x]; }));

  function key(r) { return $('f-month').value + '|' + r.s.id; }
  function filtered() {
    var g = $('f-genre').value, d = $('f-drink').value, p = $('f-plan').value, st = $('f-state').value, q = $('f-search').value.trim().toLowerCase();
    return rows.filter(function (r) {
      return (!g || r.s.genreId === g) && (!d || r.s.drinkId === d) && (!p || r.s.planId === p) && (!st || r.s.state === st) && (!q || r.s.name.toLowerCase().indexOf(q) > -1);
    });
  }
  function tally(list, fn) { var o = {}; list.forEach(function (r) { var k = fn(r); if (k) o[k] = (o[k] || 0) + 1; }); return o; }
  function listHTML(o) {
    var k = Object.keys(o).sort(function (a, b) { return o[b] - o[a]; });
    return '<ul class="sum-list">' + (k.length ? k.map(function (x) { return '<li><span>' + esc(x) + '</span><b>' + o[x] + '</b></li>'; }).join('') : '<li>None</li>') + '</ul>';
  }
  function renderSummary(list) {
    var gifts = list.filter(function (r) { return r.s.gift; }).length, renew = list.filter(function (r) { return r.last; }).length;
    var dr = tally(list, function (r) { return r.drink.type === 'coffee' ? 'Coffee' : r.drink.type === 'tea' ? 'Tea' : r.drink.type === 'chocolate' ? 'Hot chocolate' : 'Surprise'; });
    $('summary').innerHTML =
      '<div class="col-6 col-lg-2"><div class="sum-card big"><h2>Total boxes</h2><div class="sum-num">' + list.length + '</div></div></div>' +
      '<div class="col-6 col-lg-2"><div class="sum-card"><h2>Gifts</h2><div class="sum-num">' + gifts + '</div><small class="text-muted-cc">' + renew + ' renewal reminder(s)</small></div></div>' +
      '<div class="col-12 col-md-4 col-lg-3"><div class="sum-card"><h2>By genre</h2>' + listHTML(tally(list, function (r) { return r.genre.name; })) + '</div></div>' +
      '<div class="col-6 col-md-4 col-lg-3"><div class="sum-card"><h2>By drink</h2>' + listHTML(dr) + '</div></div>' +
      '<div class="col-6 col-md-4 col-lg-2"><div class="sum-card"><h2>Coffee format</h2>' + listHTML(tally(list, function (r) { return r.fmt; })) + '</div></div>';
  }
  function render() {
    var list = filtered();
    renderSummary(list);
    var done = list.filter(function (r) { return packed[key(r)]; }).length;
    $('count').textContent = 'Showing ' + list.length + ' of ' + rows.length + ' boxes. ' + done + ' packed.';
    $('rows').innerHTML = list.length ? list.map(function (r, i) {
      var s = r.s, k = key(r), on = !!packed[k];
      var boxTxt = s.planId === 'monthly' ? 'Box ' + s.boxNumber : s.boxNumber + ' of ' + s.totalBoxes;
      return '<tr class="' + (on ? 'packed ' : '') + (r.last ? 'last-box' : '') + '"><td><input type="checkbox" data-k="' + esc(k) + '"' + (on ? ' checked' : '') + ' aria-label="Packed: ' + esc(s.name) + '"></td>' +
        '<td class="cust"><strong>' + esc(s.name) + '</strong><small>' + esc(s.id) + '</small></td><td>' + esc(s.state) + '</td><td>' + esc(r.plan.name) + '</td>' +
        '<td class="text-nowrap">' + boxTxt + (r.last ? '<span class="renew"><i class="ph-light ph-bell" aria-hidden="true"></i> Last box: send renewal reminder</span>' : '') + '</td>' +
        '<td>' + esc(r.genre.name) + '</td><td>' + esc(r.drink.name) + '</td><td>' + (esc(r.fmt) || '&ndash;') + '</td><td>' + (r.extras.length ? esc(r.extras.join(', ')) : '&ndash;') + '</td>' +
        '<td>' + (s.gift ? '<i class="ph-light ph-gift text-primary" aria-hidden="true"></i> Yes' : 'No') + '</td></tr>';
    }).join('') : '<tr><td colspan="10" class="text-center py-4 text-muted-cc">No boxes match these filters.</td></tr>';
  }

  $('rows').addEventListener('change', function (e) {
    var k = e.target.dataset.k; if (!k) return;
    if (e.target.checked) packed[k] = 1; else delete packed[k];
    savePacked(); render();
    var again = document.querySelector('input[data-k="' + k + '"]'); if (again) again.focus();
  });
  ['f-month', 'f-genre', 'f-drink', 'f-plan', 'f-state'].forEach(function (id) { $(id).addEventListener('change', render); });
  $('f-search').addEventListener('input', render);
  $('f-reset').addEventListener('click', function () { ['f-genre', 'f-drink', 'f-plan', 'f-state', 'f-search'].forEach(function (id) { $(id).value = ''; }); render(); });
  $('btn-print').addEventListener('click', function () { window.print(); });
  $('btn-csv').addEventListener('click', function () {
    var q = function (v) { v = String(v == null ? '' : v); if (/^[=+\-@]/.test(v)) v = "'" + v; return '"' + v.replace(/"/g, '""') + '"'; };
    var head = ['Packed', 'Customer', 'ID', 'State', 'Plan', 'Box', 'Of total', 'Genre', 'Drink', 'Coffee format', 'Extras', 'Gift', 'Renewal reminder'];
    var lines = [head.map(q).join(',')];
    filtered().forEach(function (r) {
      var s = r.s;
      lines.push([packed[key(r)] ? 'Yes' : 'No', s.name, s.id, s.state, r.plan.name, s.boxNumber, s.totalBoxes, r.genre.name, r.drink.name, r.fmt, r.extras.join('; '), s.gift ? 'Yes' : 'No', r.last ? 'Yes' : 'No'].map(q).join(','));
    });
    var blob = new Blob(['﻿' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8' });
    var a = document.createElement('a'), url = URL.createObjectURL(blob);
    a.href = url; a.download = 'packing-list-' + $('f-month').value + '.csv';
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(url); }, 500);
    showToast('CSV exported');
  });
  render();
})();
