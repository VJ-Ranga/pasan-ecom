/* account.html: demo sign-in + subscription dashboard (visual redesign, logic kept) */
(function () {
  'use strict';
  var S = window.SITE || {}, esc = window.escapeHTML, $ = function (id) { return document.getElementById(id); }, opts = S.optionSets || {};
  var UK = 'cc_demo_user', IMG = '../../assets/img/products/just-one-more-chapter.jpg';
  var st = { genre: 'romance', drink: 'tea', box: 2, total: 6, skipped: 0, paused: false, cancelled: false };
  var mode = 'in';
  function getUser() { try { return JSON.parse(localStorage.getItem(UK) || 'null'); } catch (e) { return null; } }
  function setUser(u) { try { if (u) localStorage.setItem(UK, JSON.stringify(u)); else localStorage.removeItem(UK); } catch (e) {} }
  function find(key, id) { return ((opts[key] || {}).values || []).filter(function (v) { return v.id === id; })[0] || { label: id }; }
  function nextShip() {
    var d = new Date(); d.setMonth(d.getMonth() + 1 + st.skipped, 1);
    return d.toLocaleDateString('en-AU', { day: 'numeric', month: 'long', year: 'numeric' });
  }
  function overview() {
    var g = find('genre', st.genre).label, d = find('drink', st.drink).label;
    var status = st.cancelled ? 'Cancelled after this box' : (st.paused ? 'Paused' : 'Next box ships ' + nextShip());
    $('panel-overview').innerHTML = '<div class="sf-sub"><img src="' + IMG + '" alt="" width="360" height="360"><div class="sf-sub-body"><p class="gh-script">your subscription</p><h3>Just One More Chapter Bundle</h3>' +
      '<p class="sf-sub-line">6 months · box ' + st.box + ' of ' + st.total + ' · ' + esc(g) + ' · ' + esc(d) + '</p>' +
      '<div class="prog" role="progressbar" aria-valuemin="0" aria-valuemax="' + st.total + '" aria-valuenow="' + st.box + '" aria-label="Boxes delivered"><span style="width:' + (st.box / st.total * 100) + '%"></span></div>' +
      '<p class="sf-ship"><i class="ph-light ph-truck" aria-hidden="true"></i> ' + esc(status) + '</p>' +
      '<div class="sf-btns"><button type="button" class="gh-btn" data-go="prefs">Change next box</button>' +
      '<button type="button" class="gh-btn gh-btn-ghost" id="o-skip"' + (st.paused || st.cancelled ? ' disabled' : '') + '>Skip next box</button>' +
      '<button type="button" class="gh-btn gh-btn-ghost" id="o-pause"' + (st.cancelled ? ' disabled' : '') + '>' + (st.paused ? 'Resume' : 'Pause') + '</button></div>' +
      '<p class="small mb-0">A new book and drink each month in this bundle’s style.</p></div></div>';
  }
  function prefs() {
    $('prefs-box-label').textContent = 'box ' + (st.box + 1) + ' of ' + st.total;
    $('opt-genre').innerHTML = (opts.genre.values || []).slice(0, 8).map(function (v) { return '<button class="option-card ' + (st.genre === v.id ? 'selected' : '') + '" type="button" data-group="genre" data-id="' + v.id + '" aria-pressed="' + (st.genre === v.id) + '">' + esc(v.label) + '</button>'; }).join('');
    $('opt-drink').innerHTML = (opts.drink.values || []).map(function (v) { return '<button class="option-card ' + (st.drink === v.id ? 'selected' : '') + '" type="button" data-group="drink" data-id="' + v.id + '" aria-pressed="' + (st.drink === v.id) + '">' + esc(v.label) + '</button>'; }).join('');
    var fw = $('format-wrap'); if (fw) fw.hidden = true;
  }
  function manage() {
    $('manage-body').innerHTML = '<div class="manage-row"><div><h4>Change next box</h4><p>Update your genre or drink before the 20th.</p></div><button class="gh-btn gh-btn-ghost" type="button" data-go="prefs">Change</button></div>' +
      '<div class="manage-row"><div><h4>Skip next box</h4><p>Push your next delivery back a month.</p></div><button class="gh-btn gh-btn-ghost" type="button" id="m-skip">Skip next box</button></div>' +
      '<div class="manage-row"><div><h4>Cancel subscription</h4><p>Cancel before the next box is packed.</p></div><button class="gh-btn gh-btn-ghost" type="button" id="m-cancel">Cancel</button></div>';
  }
  function orders() { $('orders-body').innerHTML = '<tr><td>Order #10042</td><td>Just One More Chapter Bundle</td><td>Subscription · 6 months</td><td>On its way</td></tr>'; }
  function refresh() { overview(); prefs(); manage(); orders(); }

  function tab(name) {
    document.querySelectorAll('.acct-tab[data-tab]').forEach(function (b) { var on = b.dataset.tab === name; b.classList.toggle('active', on); b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; });
    document.querySelectorAll('.acct-panel').forEach(function (p) { p.hidden = p.id !== 'panel-' + name; });
  }
  function show() {
    var u = getUser();
    $('authWrap').hidden = !!u; $('dash').hidden = !u;
    $('acctTitle').textContent = u ? 'Hi ' + (u.name || 'there') + ', welcome back' : 'My account';
    if (u) refresh();
  }
  function setMode(m) {
    mode = m;
    $('authT-in').classList.toggle('is-on', m === 'in'); $('authT-up').classList.toggle('is-on', m === 'up');
    $('authT-in').setAttribute('aria-selected', m === 'in'); $('authT-up').setAttribute('aria-selected', m === 'up');
    $('authName').hidden = m === 'in'; $('authGo').textContent = m === 'in' ? 'Sign in' : 'Create account'; $('authErr').hidden = true;
  }

  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-group]');
    if (b) { st[b.dataset.group] = b.dataset.id; prefs(); }
    if (e.target.id === 'save-prefs') { overview(); showToast('Next box preferences saved'); }
    var t = e.target.closest('.acct-tab[data-tab]'); if (t) tab(t.dataset.tab);
    var g = e.target.closest('[data-go]'); if (g) tab(g.dataset.go);
    var m = e.target.closest('[data-mode]'); if (m) setMode(m.dataset.mode);
    if (e.target.id === 'signOut') { setUser(null); tab('overview'); show(); }
    if (e.target.id === 'o-skip' || e.target.id === 'm-skip') { st.skipped++; overview(); showToast('Next box skipped. New ship date ' + nextShip()); }
    if (e.target.id === 'o-pause') { st.paused = !st.paused; overview(); showToast(st.paused ? 'Subscription paused' : 'Subscription resumed'); }
    if (e.target.id === 'm-cancel' && window.bootstrap) window.bootstrap.Modal.getOrCreateInstance($('cancelModal')).show();
    if (e.target.id === 'confirm-cancel') { st.cancelled = true; overview(); window.bootstrap.Modal.getOrCreateInstance($('cancelModal')).hide(); showToast('Subscription will end after this box'); }
  });
  $('authForm').addEventListener('submit', function (e) {
    e.preventDefault();
    var em = $('au_email').value.trim(), pw = $('au_pw').value, er = $('authErr');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(em)) { er.textContent = 'Please enter a valid email address.'; er.hidden = false; return; }
    if (pw.length < 4) { er.textContent = 'Password must be at least 4 characters.'; er.hidden = false; return; }
    var nm = mode === 'up' ? $('au_name').value.trim() : '';
    setUser({ email: em, name: nm || (getUser() || {}).name || 'Emma' }); show();
  });
  var addr = $('addr-form');
  if (addr) addr.addEventListener('submit', function (e) { e.preventDefault(); showToast('Address saved (demo)'); });
  show();
})();
