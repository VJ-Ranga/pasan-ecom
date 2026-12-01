(function () {
  'use strict';
  var S = window.SITE, esc = window.escapeHTML;
  var KEY = 'cc_account_v1';
  var DEF = { planId: 'monthly', boxNumber: 2, totalBoxes: 6, genreId: 'romance', drinkId: 'vanilla-bean', format: 'beans', status: 'active', skipped: false, pauseMonths: 0,
    addr: { first: 'Emma', last: 'Collins', street: '12 Latrobe Terrace', suburb: 'Paddington', state: 'QLD', pc: '4064' } };
  var st;
  try { st = Object.assign({}, DEF, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { st = Object.assign({}, DEF); }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} }
  function $(id) { return document.getElementById(id); }
  function by(arr, id) { return arr.filter(function (x) { return x.id === id; })[0] || {}; }
  function plan() { return by(S.plans, st.planId); }
  function rolling() { return plan().type === 'rolling'; }
  var MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  function fdate(d) { return d.getDate() + ' ' + MONTHS[d.getMonth()] + ' ' + d.getFullYear(); }
  function nextShip() {
    var d = new Date(); d.setDate(15); d.setMonth(d.getMonth() + 1 + (st.skipped ? 1 : 0) + st.pauseMonths); return d;
  }
  var tmp = { genre: st.genreId, drink: st.drinkId, format: st.format };

  function renderOverview() {
    var p = plan(), g = by(S.genres, st.genreId), d = by(S.drinks, st.drinkId);
    var pct = Math.round((st.boxNumber / st.totalBoxes) * 100);
    var label = st.status === 'cancelled' ? ['cancelled', 'Cancelling after this box'] : st.pauseMonths ? ['paused', 'Paused ' + st.pauseMonths + ' mo'] : st.skipped ? ['paused', 'Next box skipped'] : ['', 'Active'];
    var ship = st.status === 'cancelled' ? 'No further boxes' : fdate(nextShip());
    var boxTxt = rolling() ? 'Box ' + st.boxNumber + ' (rolling)' : 'Box ' + st.boxNumber + ' of ' + st.totalBoxes;
    $('panel-overview').innerHTML =
      '<div class="sub-card"><div class="sub-top"><div><span class="eyebrow">Your subscription</span><h2 class="h3 mb-0">' + esc(p.name) + ' plan</h2></div><span class="status-pill ' + label[0] + '">' + esc(label[1]) + '</span></div>' +
      '<div class="d-flex justify-content-between mb-2 small fw-medium"><span>' + boxTxt + '</span>' + (rolling() ? '' : '<span>' + (st.totalBoxes - st.boxNumber) + ' remaining</span>') + '</div>' +
      '<div class="prog" role="progressbar" aria-label="Boxes received" aria-valuemin="0" aria-valuemax="' + st.totalBoxes + '" aria-valuenow="' + st.boxNumber + '"><span style="width:' + (rolling() ? 33 : pct) + '%"></span></div>' +
      '<dl class="sub-grid mb-0"><div><dt>Next ships</dt><dd>' + esc(ship) + '</dd></div><div><dt>Genre</dt><dd>' + esc(g.name) + '</dd></div><div><dt>Drink</dt><dd>' + esc(d.name) + '</dd></div>' +
      '<div><dt>Format</dt><dd>' + (d.type === 'coffee' ? esc(by(S.coffeeFormats, st.format).name) : 'n/a') + '</dd></div></dl>' +
      '<div class="d-flex flex-wrap gap-2 mt-4"><button class="btn-cc btn-cc-primary btn-cc-sm" data-go="prefs" type="button">Change next box</button><button class="btn-cc btn-cc-outline btn-cc-sm" data-go="manage" type="button">Skip or pause</button></div></div>';
  }

  function card(group, id, title, sub, icon, sel) {
    return '<div class="col-6 col-md-4"><button type="button" class="option-card' + (sel ? ' selected' : '') + '" role="radio" aria-checked="' + sel + '" data-group="' + group + '" data-id="' + esc(id) + '">' +
      (icon ? '<i class="' + esc(icon) + ' mb-2" aria-hidden="true"></i>' : '') + '<strong>' + esc(title) + '</strong><small>' + esc(sub) + '</small></button></div>';
  }
  function renderPrefs() {
    $('prefs-box-label').textContent = 'box ' + (st.boxNumber + 1) + (rolling() ? '' : ' of ' + st.totalBoxes);
    $('opt-genre').innerHTML = S.genres.map(function (g) { return card('genre', g.id, g.name, g.ageRestricted ? 'Adults only' : '', g.icon, tmp.genre === g.id); }).join('');
    $('opt-drink').innerHTML = S.drinks.map(function (d) { return card('drink', d.id, d.name, d.type, '', tmp.drink === d.id); }).join('');
    $('opt-format').innerHTML = S.coffeeFormats.map(function (f) { return card('format', f.id, f.name, f.desc, f.icon, tmp.format === f.id); }).join('');
    $('format-wrap').hidden = by(S.drinks, tmp.drink).type !== 'coffee';
    ['opt-genre', 'opt-drink', 'opt-format'].forEach(function (id) { $(id).setAttribute('role', 'radiogroup'); });
  }

  function renderManage() {
    var p = plan(), h = '';
    if (st.status === 'cancelled') {
      h = '<p>Your subscription is set to end after the current box.</p><button class="btn-cc btn-cc-primary" id="m-restart" type="button">Restart subscription</button>';
    } else if (rolling()) {
      h += '<div class="manage-row"><div><h3 class="h6 mb-1">Skip next month</h3><p>' + (st.skipped ? 'Next box is skipped. Shipping resumes ' + fdate(nextShip()) + '.' : 'Not ready for a box? Skip one month, no charge.') + '</p></div><button class="btn-cc btn-cc-secondary btn-cc-sm" id="m-skip" type="button">' + (st.skipped ? 'Undo skip' : 'Skip next box') + '</button></div>';
      h += '<div class="manage-row"><div><h3 class="h6 mb-1">Pause subscription</h3><p>' + (st.pauseMonths ? 'Paused for ' + st.pauseMonths + ' month(s).' : 'Take a break for 1 to 3 months.') + '</p></div><div class="d-flex gap-2 align-items-center flex-wrap">' +
        (st.pauseMonths ? '<button class="btn-cc btn-cc-secondary btn-cc-sm" id="m-resume" type="button">Resume now</button>' :
        '<label class="visually-hidden" for="pause-len">Pause length</label><select class="form-control" id="pause-len" style="width:auto"><option value="1">1 month</option><option value="2">2 months</option><option value="3">3 months</option></select><button class="btn-cc btn-cc-secondary btn-cc-sm" id="m-pause" type="button">Pause</button>') + '</div></div>';
      h += '<div class="manage-row"><div><h3 class="h6 mb-1">Cancel subscription</h3><p>Cancel anytime. No fees, no lock-in.</p></div><button class="btn-cc btn-cc-danger btn-cc-sm" id="m-cancel" type="button">Cancel</button></div>';
    } else {
      h = '<p><strong>' + esc(p.name) + '</strong> is a prepaid package: you have <strong>' + (st.totalBoxes - st.boxNumber) + ' boxes remaining</strong> out of ' + st.totalBoxes + '. Prepaid packages cannot be skipped, paused or cancelled, but you can change genre and drink for each upcoming box.</p><button class="btn-cc btn-cc-primary btn-cc-sm" data-go="prefs" type="button">Change next box</button>';
    }
    $('manage-body').innerHTML = h;
  }

  var ORD = [
    ['CC-10482', new Date(2026, 10, 15), 'Monthly box: Romance + Vanilla Bean', 54.95, 'Delivered'],
    ['CC-10311', new Date(2026, 9, 15), 'Monthly box: Romance + Vanilla Bean', 54.95, 'Delivered'],
    ['CC-10198', new Date(2026, 9, 2), 'Soy candle', 14, 'Delivered'],
    ['CC-10074', new Date(2026, 8, 15), 'Monthly box: Cozy + Chai', 54.95, 'Delivered']
  ];
  function renderOrders() {
    $('orders-body').innerHTML = ORD.map(function (o) {
      return '<tr><td>' + o[0] + '</td><td>' + fdate(o[1]) + '</td><td>' + esc(o[2]) + '</td><td>' + window.formatAUD(o[3]) + '</td><td><span class="status-pill">' + o[4] + '</span></td></tr>';
    }).join('');
  }
  function renderAddr() {
    var f = $('addr-form');
    Object.keys(st.addr).forEach(function (k) { if (f.elements[k]) f.elements[k].value = st.addr[k]; });
  }
  function renderAll() { renderOverview(); renderPrefs(); renderManage(); }

  /* tabs */
  var tabs = Array.prototype.slice.call(document.querySelectorAll('.acct-tab'));
  function show(name, focus) {
    tabs.forEach(function (t) {
      var on = t.dataset.tab === name;
      t.classList.toggle('active', on); t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1;
      $('panel-' + t.dataset.tab).hidden = !on;
      if (on && focus) t.focus();
    });
  }
  tabs.forEach(function (t, i) {
    t.addEventListener('click', function () { show(t.dataset.tab); });
    t.addEventListener('keydown', function (e) {
      var n = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
      if (n) { e.preventDefault(); var nt = tabs[(i + n + tabs.length) % tabs.length]; show(nt.dataset.tab, true); }
    });
  });

  document.addEventListener('click', function (e) {
    var go = e.target.closest('[data-go]');
    if (go) { show(go.dataset.go); return; }
    var oc = e.target.closest('.option-card');
    if (oc) { tmp[oc.dataset.group] = oc.dataset.id; renderPrefs(); var again = document.querySelector('.option-card[data-group="' + oc.dataset.group + '"][data-id="' + oc.dataset.id + '"]'); if (again) again.focus(); return; }
    var id = e.target.id;
    if (id === 'save-prefs') { st.genreId = tmp.genre; st.drinkId = tmp.drink; st.format = tmp.format; save(); renderAll(); showToast('Next box preferences saved'); }
    else if (id === 'm-skip') { st.skipped = !st.skipped; save(); renderAll(); showToast(st.skipped ? 'Next box skipped' : 'Skip undone'); }
    else if (id === 'm-pause') { st.pauseMonths = parseInt($('pause-len').value, 10); save(); renderAll(); showToast('Subscription paused for ' + st.pauseMonths + ' month(s)'); }
    else if (id === 'm-resume') { st.pauseMonths = 0; save(); renderAll(); showToast('Subscription resumed'); }
    else if (id === 'm-restart') { st.status = 'active'; save(); renderAll(); showToast('Welcome back! Subscription restarted'); }
    else if (id === 'm-cancel') { bootstrap.Modal.getOrCreateInstance($('cancelModal')).show(); }
    else if (id === 'confirm-cancel') { st.status = 'cancelled'; save(); bootstrap.Modal.getOrCreateInstance($('cancelModal')).hide(); renderAll(); showToast('Subscription cancelled', 'error'); }
  });

  $('addr-form').addEventListener('submit', function (e) {
    e.preventDefault();
    var f = e.target, ok = /^\d{4}$/.test(f.pc.value.trim());
    f.pc.classList.toggle('is-invalid', !ok);
    ['first', 'last', 'street', 'suburb'].forEach(function (k) { if (!f[k].value.trim()) ok = false; });
    if (!ok) { showToast('Please complete all address fields', 'error'); return; }
    ['first', 'last', 'street', 'suburb', 'state', 'pc'].forEach(function (k) { st.addr[k] = f[k].value.trim(); });
    save(); showToast('Address saved');
  });

  renderAll(); renderOrders(); renderAddr();
  if (location.hash.slice(1) && $('panel-' + location.hash.slice(1))) show(location.hash.slice(1));
})();
