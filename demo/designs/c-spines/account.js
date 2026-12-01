(function () {
  'use strict';
  var S = window.SITE || {}, SP = window.SP, esc = SP.esc, root = document.getElementById('acRoot');
  var UK = 'cc_demo_user', KEY = 'cc_account_v1';
  var DEF = { productId: 'just-one-more-chapter', planId: '6mo', boxNumber: 2, totalBoxes: 6, genreId: 'romance', drinkId: 'tea', status: 'active', skipped: false, pauseMonths: 0,
    addr: { first: 'Emma', last: 'Collins', street: '12 Latrobe Terrace', suburb: 'Paddington', state: 'QLD', pc: '4064' } };
  var st, user = null, mode = 'in', tab = 'sub', tmp, confirmCancel = false;
  try { st = Object.assign({}, DEF, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { st = Object.assign({}, DEF); }
  try { user = JSON.parse(localStorage.getItem(UK) || 'null'); } catch (e) { user = null; }
  tmp = { genre: st.genreId, drink: st.drinkId };
  function save() { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} }
  function by(arr, id) { return (arr || []).filter(function (x) { return x.id === id; })[0] || {}; }
  function optVals(key) { var s = (S.optionSets || {})[key] || {}; return s.values || []; }
  function optBy(key, id) { return optVals(key).filter(function (v) { return v.id === id; })[0] || {}; }
  function product() { return by(S.products, st.productId).name ? by(S.products, st.productId) : ((S.products || [])[0] || { name: 'Bookish Bundle' }); }
  function plan() { return ((S.subscription || {}).options || []).filter(function (p) { return p.id === st.planId; })[0] || ((S.subscription || {}).options || [])[0] || { id: '6mo', months: 6, label: '6 months', save: 0.1 }; }
  var MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  function fdate(d) { return d.getDate() + ' ' + MON[d.getMonth()] + ' ' + d.getFullYear(); }
  function nextShip() { var d = new Date(); d.setDate(28); d.setMonth(d.getMonth() + 1 + (st.skipped ? 1 : 0) + (st.pauseMonths || 0)); return d; }
  var ORD = [
    ['CC-10482', new Date(2026, 10, 28), 'Just One More Chapter Bundle: Romance, Tea', 99, 'Delivered'],
    ['CC-10311', new Date(2026, 9, 28), 'Christmas Bookworm Bundle: Romance, Hot Chocolate', 109, 'Delivered'],
    ['CC-10198', new Date(2026, 9, 2), 'Cosy Rainy Day Bundle: Cosy & Feel-good, Black Coffee', 94.95, 'Delivered'],
    ['CC-10074', new Date(2026, 8, 28), 'Midnight Mystery Bundle: Mystery / Thriller, Black Coffee', 84.95, 'Delivered']
  ];
  var STATES = ['ACT', 'NSW', 'NT', 'QLD', 'SA', 'TAS', 'VIC', 'WA'];

  function authHTML() {
    var up = mode === 'up';
    return '<div class="auth"><div class="auth-card"><p class="kicker">Account</p><h1>' + (up ? 'Create an account' : 'Sign in') + '</h1>' +
      '<form id="authForm" novalidate>' + (up ? '<div class="fld"><label for="a_name">Your name</label><input id="a_name" name="name" autocomplete="name"></div>' : '') +
      '<div class="fld"><label for="a_email">Email</label><input id="a_email" name="email" type="email" autocomplete="email" required aria-describedby="a_eerr"><p class="ferr" id="a_eerr">Please enter your email address.</p></div>' +
      '<div class="fld"><label for="a_pw">Password</label><input id="a_pw" name="pw" type="password" autocomplete="' + (up ? 'new-password' : 'current-password') + '" required aria-describedby="a_perr"><p class="ferr" id="a_perr">Please enter a password.</p></div>' +
      '<button class="btn block" type="submit">' + (up ? 'Create account' : 'Sign in') + '</button></form>' +
      '<p class="msg ok" id="forgotMsg" role="status" hidden>If that email has an account, a reset link is on its way. (Demo, nothing is sent.)</p>' +
      '<p class="alt-links">' + (up ? 'Already have an account? <button type="button" class="lnk" data-mode="in">Sign in</button>' : '<button type="button" class="lnk" id="forgot">Forgot password?</button> &middot; <button type="button" class="lnk" data-mode="up">Create an account</button>') + '</p>' +
      '<p class="gst demo">Demo only. Any email and password will do, and nothing leaves your browser.</p></div>' +
      '<div class="auth-shelf" aria-hidden="true"><span style="--h:150px;--c:#F29AB6"></span><span style="--h:176px;--c:#B8A4E3"></span><span style="--h:140px;--c:#A9C9A4"></span><span style="--h:164px;--c:#B3264B"></span><span style="--h:154px;--c:#F6B98A"></span></div></div>';
  }
  function overview() {
    var p = product(), pl = plan(), g = optBy('genre', st.genreId), d = optBy('drink', st.drinkId);
    var total = st.totalBoxes || pl.months || 1, pct = Math.round(Math.min(st.boxNumber, total) / total * 100);
    var lbl = st.status === 'cancelled' ? 'Ends after this box' : st.pauseMonths ? 'Paused ' + st.pauseMonths + ' mo' : st.skipped ? 'Next box skipped' : 'Active';
    var ship = st.status === 'cancelled' ? 'No further boxes' : fdate(nextShip());
    var subline = SP.clean(p.name) + ' · ' + pl.label + ' · box ' + st.boxNumber + ' of ' + total + ' · ' + (g.label || '') + ' · ' + (d.label || '');
    return '<div class="sub-card"><div class="sub-top"><div><p class="kicker">Your subscription</p><h2>' + esc(SP.clean(p.name)) + '</h2></div><span class="pill">' + esc(lbl) + '</span></div>' +
      '<p class="prog-l"><b id="subLine">' + esc(subline) + '</b></p>' +
      '<div class="prog" role="progressbar" aria-label="Boxes received" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + pct + '"><span style="width:' + pct + '%"></span></div>' +
      '<dl class="facts"><div><dt>Next box posts</dt><dd class="foil">' + esc(ship) + '</dd></div><div><dt>Length</dt><dd>' + esc(pl.label) + '</dd></div><div><dt>Book genre</dt><dd>' + esc(g.label || '') + '</dd></div><div><dt>Drink</dt><dd>' + esc(d.label || '') + '</dd></div></dl>' +
      '<p class="btns"><button class="btn" type="button" data-tab="next">Change next box</button><button class="btn alt" type="button" data-tab="manage">Skip or cancel</button></p></div>';
  }
  function pills(group, arr, sel) {
    return '<div class="pills" role="radiogroup" aria-label="' + group + '">' + arr.map(function (x) {
      return '<button type="button" class="pill-opt" role="radio" aria-checked="' + (x.id === sel) + '" data-g="' + group + '" data-id="' + esc(x.id) + '">' + esc(SP.clean(x.label)) + '</button>';
    }).join('') + '</div>';
  }
  function nextBox() {
    return '<div class="panel"><h2>Change your next box</h2><p>For box ' + (st.boxNumber + 1) + ' of ' + (st.totalBoxes || plan().months) + '. Changes apply before the 20th.</p>' +
      '<h3>Book genre</h3>' + pills('genre', optVals('genre'), tmp.genre) + '<h3>Drink</h3>' + pills('drink', optVals('drink'), tmp.drink) +
      '<p class="btns"><button class="btn" type="button" id="savePrefs">Save changes</button></p></div>';
  }
  function manage() {
    var pl = plan(), h = '<div class="panel"><h2>Skip or cancel</h2>';
    if (st.status === 'cancelled') h += '<p>Your subscription ends after the current box.</p><button class="btn" type="button" id="restart">Restart subscription</button>';
    else h += '<div class="mrow"><div><h3>Skip next box</h3><p>' + (st.skipped ? 'Next box skipped. Posting resumes ' + fdate(nextShip()) + '.' : 'Skip one box at no charge, any time before the 20th. It moves to the end of your term.') + '</p></div><button class="btn alt sm" type="button" id="skip">' + (st.skipped ? 'Undo skip' : 'Skip next box') + '</button></div>' +
      '<div class="mrow"><div><h3>Pause</h3><p>' + (st.pauseMonths ? 'Paused for ' + st.pauseMonths + ' month(s).' : 'Take a break for 1 to 3 months. Your paid term picks up where it left off.') + '</p></div><div class="inl">' + (st.pauseMonths ? '<button class="btn alt sm" type="button" id="resume">Resume now</button>' : '<label class="vh" for="pauseLen">Pause length</label><select id="pauseLen"><option value="1">1 month</option><option value="2">2 months</option><option value="3">3 months</option></select><button class="btn alt sm" type="button" id="pause">Pause</button>') + '</div></div>' +
      '<div class="mrow"><div><h3>Cancel</h3><p>No fees, no lock-in. Cancel before the 20th; a paid term runs to its last box.</p></div>' + (confirmCancel ? '<div class="inl" role="alert"><span>Cancel for sure?</span><button class="btn sm" type="button" id="cancelYes">Yes, cancel</button><button class="btn alt sm" type="button" id="cancelNo">Keep it</button></div>' : '<button class="btn alt sm" type="button" id="cancel">Cancel subscription</button>') + '</div>';
    return h + '</div>';
  }
  function orders() {
    return '<div class="panel"><h2>Order history</h2><div class="tbl"><table><caption class="vh">Past orders</caption><thead><tr><th scope="col">Order</th><th scope="col">Date</th><th scope="col">Items</th><th scope="col">Total</th><th scope="col">Status</th></tr></thead><tbody>' +
      ORD.map(function (o) { return '<tr><td>' + o[0] + '</td><td>' + fdate(o[1]) + '</td><td>' + esc(o[2]) + '</td><td>' + formatAUD(o[3]) + '</td><td>' + o[4] + '</td></tr>'; }).join('') + '</tbody></table></div></div>';
  }
  function addrs() {
    var a = st.addr;
    function f(k, l, cls) { return '<div class="fld ' + cls + '"><label for="ad_' + k + '">' + l + '</label><input id="ad_' + k + '" name="' + k + '" value="' + esc(a[k]) + '"' + (k === 'pc' ? ' inputmode="numeric" maxlength="4"' : '') + '></div>'; }
    return '<div class="panel"><h2>Delivery address</h2><form id="addrForm" novalidate><div class="fgrid">' + f('first', 'First name', 'w2') + f('last', 'Last name', 'w2') + f('street', 'Street address', 'w4') + f('suburb', 'Suburb', 'w2') +
      '<div class="fld w1"><label for="ad_state">State</label><select id="ad_state" name="state">' + STATES.map(function (s) { return '<option' + (s === a.state ? ' selected' : '') + '>' + s + '</option>'; }).join('') + '</select></div>' + f('pc', 'Postcode', 'w1') + '</div><p class="btns"><button class="btn" type="submit">Save address</button></p></form></div>';
  }
  function dash() {
    var T = [['sub', 'Subscription'], ['next', 'Next box'], ['manage', 'Manage'], ['orders', 'Orders'], ['addr', 'Address']];
    var body = { sub: overview, next: nextBox, manage: manage, orders: orders, addr: addrs }[tab]();
    return '<div class="dash-head"><div><p class="kicker">Account</p><h1>Hello, ' + esc(user.name || user.email.split('@')[0]) + '</h1><p class="who">' + esc(user.email) + '</p></div><button class="btn alt sm" type="button" id="signout">Sign out</button></div>' +
      '<div class="dash"><nav class="tabs" aria-label="Account sections"><ul>' + T.map(function (t) { return '<li><button type="button" data-tab="' + t[0] + '"' + (t[0] === tab ? ' aria-current="page"' : '') + '>' + t[1] + '</button></li>'; }).join('') + '</ul></nav><div id="tabBody">' + body + '</div></div>';
  }
  function render(focusSel) { root.innerHTML = user ? dash() : authHTML(); if (focusSel) { var f = root.querySelector(focusSel); if (f) f.focus(); } }
  root.addEventListener('click', function (e) {
    var t = e.target.closest('button'); if (!t) return;
    if (t.dataset.mode) { mode = t.dataset.mode; render('input'); return; }
    if (t.dataset.tab) { tab = t.dataset.tab; confirmCancel = false; render('[data-tab="' + tab + '"]'); return; }
    if (t.dataset.g) { tmp[t.dataset.g] = t.dataset.id; render('[data-g="' + t.dataset.g + '"][data-id="' + t.dataset.id + '"]'); return; }
    var id = t.id;
    if (id === 'forgot') { document.getElementById('forgotMsg').hidden = false; }
    else if (id === 'signout') { user = null; try { localStorage.removeItem(UK); } catch (x) {} mode = 'in'; render('input'); showToast('Signed out'); }
    else if (id === 'savePrefs') { st.genreId = tmp.genre; st.drinkId = tmp.drink; save(); showToast('Next box saved'); }
    else if (id === 'skip') { st.skipped = !st.skipped; save(); render('#skip'); showToast(st.skipped ? 'Next box skipped' : 'Skip undone'); }
    else if (id === 'pause') { st.pauseMonths = parseInt(document.getElementById('pauseLen').value, 10); save(); render('#resume'); showToast('Paused for ' + st.pauseMonths + ' month(s)'); }
    else if (id === 'resume') { st.pauseMonths = 0; save(); render('#pause'); showToast('Subscription resumed'); }
    else if (id === 'restart') { st.status = 'active'; save(); render(); showToast('Subscription restarted'); }
    else if (id === 'cancel') { confirmCancel = true; render('#cancelNo'); }
    else if (id === 'cancelNo') { confirmCancel = false; render('#cancel'); }
    else if (id === 'cancelYes') { st.status = 'cancelled'; confirmCancel = false; save(); render(); showToast('Subscription cancelled', 'error'); }
  });
  root.addEventListener('submit', function (e) {
    e.preventDefault();
    var f = e.target;
    if (f.id === 'authForm') {
      var ok = true;
      ['email', 'pw'].forEach(function (k) { var el = f.elements[k], bad = !el.value.trim(); el.setAttribute('aria-invalid', bad); el.closest('.fld').classList.toggle('bad', bad); if (bad && ok) { ok = false; el.focus(); } });
      if (!ok) return;
      user = { email: f.elements.email.value.trim(), name: f.elements.name ? f.elements.name.value.trim() : '' };
      try { localStorage.setItem(UK, JSON.stringify(user)); } catch (x) {}
      render('h1'); showToast('Signed in');
    } else if (f.id === 'addrForm') {
      var good = /^\d{4}$/.test(f.pc.value.trim());
      ['first', 'last', 'street', 'suburb'].forEach(function (k) { if (!f[k].value.trim()) good = false; });
      if (!good) { showToast('Please complete every address field', 'error'); return; }
      ['first', 'last', 'street', 'suburb', 'state', 'pc'].forEach(function (k) { st.addr[k] = f[k].value.trim(); });
      save(); showToast('Address saved');
    }
  });
  render();
})();
