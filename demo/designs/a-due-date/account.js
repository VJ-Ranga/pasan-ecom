(function () {
  'use strict';
  var S = window.SITE || {}, DD = window.DueDate, esc = window.escapeHTML, root = document.getElementById('acRoot'), UK = 'cc_demo_user', SK = 'cc_account_a';
  function rd(k) { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } }
  function wr(k, v) { try { if (v) localStorage.setItem(k, v); else localStorage.removeItem(k); } catch (e) {} }
  var DEF = { genre: 'romance', drink: 'vanilla-bean', status: 'active', skipped: false, pause: 0, box: 2, total: 6, plan: '6 months prepaid', addr: { first: 'Emma', last: 'Collins', street: '12 Latrobe Terrace', suburb: 'Paddington', state: 'QLD', pc: '4064' } };
  var st; try { st = Object.assign({}, DEF, JSON.parse(rd(SK) || '{}')); } catch (e) { st = Object.assign({}, DEF); }
  function save() { wr(SK, JSON.stringify(st)); }
  var mode = 'in', tmp = { genre: st.genre, drink: st.drink };
  function nm(list, id) { var f = (list || []).filter(function (x) { return x.id === id; })[0]; return f ? DD.strip(f.name) : id; }
  function fdate(d) { return d.getDate() + ' ' + DD.MON3[d.getMonth()] + ' ' + d.getFullYear(); }
  function nextShip() { var d = new Date(), m = d.getMonth() + (d.getDate() > 28 ? 1 : 0) + (st.skipped ? 1 : 0) + st.pause; return new Date(d.getFullYear(), m, 28); }
  function user() { try { return JSON.parse(rd(UK) || 'null'); } catch (e) { return null; } }

  function authView() {
    var up = mode === 'up';
    root.innerHTML = '<div class="pg-head"><span class="lab">Member services</span><h1>' + (up ? 'Create an account' : 'Sign in') + '</h1><p>' + (up ? 'Fill in your library card. It takes a minute.' : 'Sign in to see your box, change next month\'s pick or look up an order.') + '</p></div>' +
      '<div class="auth"><form class="slip libcard" id="authForm" novalidate><div class="lc-top"><span class="lab">Chapter &amp; Cup</span><span class="lab">Member card</span></div>' +
      (up ? '<div class="f"><label for="a_name">Name</label><input class="fld" id="a_name" name="name" autocomplete="name" required aria-describedby="e_name"><p class="err" id="e_name">Please enter your name.</p></div>' : '') +
      '<div class="f"><label for="a_email">Email</label><input class="fld" id="a_email" name="email" type="email" autocomplete="email" required aria-describedby="e_email"><p class="err" id="e_email">Please enter a valid email address.</p></div>' +
      '<div class="f"><label for="a_pw">Password</label><input class="fld" id="a_pw" name="pw" type="password" autocomplete="' + (up ? 'new-password' : 'current-password') + '" required aria-describedby="e_pw"><p class="err" id="e_pw">Please enter a password.</p></div>' +
      '<button type="submit" class="btn big wide">' + (up ? 'Create account' : 'Sign in') + '</button><p class="fmsg ok" id="forgotMsg" role="status"></p>' +
      '<p class="alt-row">' + (up ? 'Already a member? <button type="button" class="lnk" id="toIn">Sign in</button>' : '<button type="button" class="lnk" id="forgot">Forgot password?</button> &middot; <button type="button" class="lnk" id="toUp">Create an account</button>') + '</p></form>' +
      '<p class="demo-note" role="note"><b>Demo only.</b> Any email and password will sign you in. Nothing is sent anywhere.</p></div>';
    var f = document.getElementById('authForm');
    f.addEventListener('submit', function (e) {
      e.preventDefault(); var bad = null;
      Array.prototype.forEach.call(f.querySelectorAll('[required]'), function (el) {
        var v = el.value.trim(), ok = el.name === 'email' ? /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) : v.length > 0;
        el.classList.toggle('bad', !ok); if (!ok && !bad) bad = el;
      });
      if (bad) { bad.focus(); return; }
      wr(UK, JSON.stringify({ email: f.email.value.trim(), name: up ? f.name.value.trim() : '' }));
      showToast(up ? 'Account created' : 'Signed in'); dash();
    });
    var b;
    if ((b = document.getElementById('toUp'))) b.addEventListener('click', function () { mode = 'up'; authView(); document.getElementById('a_name').focus(); });
    if ((b = document.getElementById('toIn'))) b.addEventListener('click', function () { mode = 'in'; authView(); });
    if ((b = document.getElementById('forgot'))) b.addEventListener('click', function () {
      var em = f.email.value.trim();
      document.getElementById('forgotMsg').textContent = 'In a live shop, a reset link would be emailed' + (em ? ' to ' + em : '') + '. This is a demo, so nothing was sent.';
    });
  }

  var ORD = [['CC-10482', new Date(2026, 10, 28), 'Book & Brew Box, box 1 of 6', 49.83, 'Posted'], ['CC-10198', new Date(2026, 9, 2), 'Soy candle', 24, 'Delivered'], ['CC-10074', new Date(2026, 8, 14), 'Blind Date with a Book', 29, 'Delivered']];
  function pills(group, list, sel) {
    return '<div class="pills" role="radiogroup" aria-label="' + group + '">' + list.map(function (x) {
      return '<button type="button" class="pill' + (x.id === sel ? ' on' : '') + '" role="radio" aria-checked="' + (x.id === sel) + '" data-g="' + group + '" data-id="' + esc(x.id) + '">' + esc(DD.strip(x.name)) + '</button>';
    }).join('') + '</div>';
  }
  function dash() {
    var u = user(); if (!u) { authView(); return; }
    var label = st.status === 'cancelled' ? 'Ends after this box' : st.pause ? 'Paused ' + st.pause + ' mo' : st.skipped ? 'Next box skipped' : 'Active';
    var who = u.name || u.email;
    root.innerHTML = '<div class="pg-head"><span class="lab">Member card</span><h1>Hello, ' + esc(who.split(' ')[0].split('@')[0]) + '</h1><p>' + esc(u.email) + '</p></div>' +
      '<div class="dash"><section class="slip libcard" aria-labelledby="sH"><div class="lc-top"><h2 id="sH">Your subscription</h2><span class="status">' + esc(label) + '</span></div>' +
      '<p class="bigline">' + esc(st.plan) + ': box ' + st.box + ' of ' + st.total + '</p><div class="prog" role="progressbar" aria-label="Boxes received" aria-valuemin="0" aria-valuemax="' + st.total + '" aria-valuenow="' + st.box + '"><span style="width:' + Math.round(st.box / st.total * 100) + '%"></span></div>' +
      '<dl class="kv"><div><dt>Next ships</dt><dd>' + (st.status === 'cancelled' ? 'No further boxes' : fdate(nextShip())) + '</dd></div><div><dt>Book style</dt><dd>' + esc(nm(S.genres, st.genre)) + '</dd></div><div><dt>Drink</dt><dd>' + esc(nm(S.drinks, st.drink)) + '</dd></div></dl></section>' +
      '<section class="slip" aria-labelledby="cH"><h2 id="cH">Change next box</h2><span class="lab">Book style</span>' + pills('Book style', S.genres || [], tmp.genre) + '<span class="lab">Drink</span>' + pills('Drink', S.drinks || [], tmp.drink) + '<button type="button" class="btn" id="savePrefs">Save changes</button></section>' +
      '<section class="slip" aria-labelledby="mH"><h2 id="mH">Skip, pause or cancel</h2><div id="manage"></div></section>' +
      '<section class="slip wide-s" aria-labelledby="oH"><h2 id="oH">Order history</h2><div class="tbl"><table><thead><tr><th scope="col">Order</th><th scope="col">Date</th><th scope="col">Items</th><th scope="col">Total</th><th scope="col">Status</th></tr></thead><tbody>' +
      ORD.map(function (o) { return '<tr><td data-l="Order">' + o[0] + '</td><td data-l="Date">' + fdate(o[1]) + '</td><td data-l="Items">' + esc(o[2]) + '</td><td data-l="Total">' + formatAUD(o[3]) + '</td><td data-l="Status">' + o[4] + '</td></tr>'; }).join('') + '</tbody></table></div></section>' +
      '<section class="slip" aria-labelledby="aH"><h2 id="aH">Address</h2><form id="addrForm" novalidate class="grid2"><div class="f"><label for="ad_first">First name</label><input class="fld" id="ad_first" name="first" value="' + esc(st.addr.first) + '"></div><div class="f"><label for="ad_last">Last name</label><input class="fld" id="ad_last" name="last" value="' + esc(st.addr.last) + '"></div><div class="f full"><label for="ad_street">Street</label><input class="fld" id="ad_street" name="street" value="' + esc(st.addr.street) + '"></div><div class="f"><label for="ad_suburb">Suburb</label><input class="fld" id="ad_suburb" name="suburb" value="' + esc(st.addr.suburb) + '"></div><div class="f"><label for="ad_pc">Postcode</label><input class="fld" id="ad_pc" name="pc" inputmode="numeric" maxlength="4" value="' + esc(st.addr.pc) + '"></div><div class="f full"><button type="submit" class="btn alt">Save address</button></div></form></section>' +
      '<p class="signout"><button type="button" class="btn alt" id="signOut">Sign out</button></p></div>';
    manage();
    document.getElementById('addrForm').addEventListener('submit', function (e) {
      e.preventDefault(); var f = e.target, ok = /^\d{4}$/.test(f.pc.value.trim()) && f.first.value.trim() && f.last.value.trim() && f.street.value.trim() && f.suburb.value.trim();
      if (!ok) { showToast('Please complete every address field', 'error'); return; }
      ['first', 'last', 'street', 'suburb', 'pc'].forEach(function (k) { st.addr[k] = f[k].value.trim(); }); save(); showToast('Address saved');
    });
  }
  function manage() {
    var h, el = document.getElementById('manage'), prepaid = /prepaid|months/i.test(st.plan);
    if (st.status === 'cancelled') h = '<p>Your plan ends after the current box.</p><button type="button" class="btn" id="mRestart">Restart plan</button>';
    else {
      h = '<p class="note">Changes need to be in before the 20th.</p><div class="mrow"><div><b>Skip next box</b><small>' + (st.skipped ? 'Skipped. Shipping resumes ' + fdate(nextShip()) + '.' : 'Not ready for another book? Skip one month.') + '</small></div><button type="button" class="btn alt sm" id="mSkip">' + (st.skipped ? 'Undo skip' : 'Skip next box') + '</button></div>' +
        '<div class="mrow"><div><b>Pause</b><small>' + (st.pause ? 'Paused for ' + st.pause + ' month(s).' : 'Take a break for 1 to 3 months.') + '</small></div><div class="inline">' + (st.pause ? '<button type="button" class="btn alt sm" id="mResume">Resume</button>' : '<label class="vh" for="pauseLen">Pause length</label><select class="fld" id="pauseLen"><option value="1">1 month</option><option value="2">2 months</option><option value="3">3 months</option></select><button type="button" class="btn alt sm" id="mPause">Pause</button>') + '</div></div>' +
        '<div class="mrow"><div><b>Cancel</b><small>' + (prepaid ? 'Prepaid plans run to the last box. Your remaining boxes are still yours.' : 'Cancel any time, no fees.') + '</small></div>' + (prepaid ? '' : '<button type="button" class="btn alt sm danger" id="mCancel">Cancel plan</button>') + '</div><p class="fmsg err" id="cancelAsk" hidden role="alert">Cancel after this box? <button type="button" class="lnk" id="mCancelYes">Yes, cancel</button> <button type="button" class="lnk" id="mCancelNo">Keep my plan</button></p>';
    }
    el.innerHTML = h;
  }
  root.addEventListener('click', function (e) {
    var t = e.target.closest('button'); if (!t) return;
    if (t.classList.contains('pill')) { tmp[t.dataset.g === 'Drink' ? 'drink' : 'genre'] = t.dataset.id; var g = t.dataset.g, id = t.dataset.id; dash(); var n = root.querySelector('.pill[data-g="' + g + '"][data-id="' + id + '"]'); if (n) n.focus(); return; }
    var id2 = t.id;
    if (id2 === 'savePrefs') { st.genre = tmp.genre; st.drink = tmp.drink; save(); dash(); showToast('Next box saved'); }
    else if (id2 === 'mSkip') { st.skipped = !st.skipped; save(); dash(); showToast(st.skipped ? 'Next box skipped' : 'Skip undone'); }
    else if (id2 === 'mPause') { st.pause = parseInt(document.getElementById('pauseLen').value, 10); save(); dash(); showToast('Paused for ' + st.pause + ' month(s)'); }
    else if (id2 === 'mResume') { st.pause = 0; save(); dash(); showToast('Plan resumed'); }
    else if (id2 === 'mCancel') { var a = document.getElementById('cancelAsk'); a.hidden = false; document.getElementById('mCancelNo').focus(); }
    else if (id2 === 'mCancelNo') { document.getElementById('cancelAsk').hidden = true; document.getElementById('mCancel').focus(); }
    else if (id2 === 'mCancelYes') { st.status = 'cancelled'; save(); dash(); showToast('Plan will end after this box', 'error'); }
    else if (id2 === 'mRestart') { st.status = 'active'; save(); dash(); showToast('Welcome back'); }
    else if (id2 === 'signOut') { wr(UK, ''); showToast('Signed out'); mode = 'in'; authView(); }
  });
  if (user()) dash(); else authView();
})();
