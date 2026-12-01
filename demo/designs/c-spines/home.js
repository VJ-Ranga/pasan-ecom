/* Spines — homepage */
(function () {
  'use strict';
  var S = window.SITE || {}, SP = window.SP, esc = SP.esc;

  /* ---- dates: order by the 20th, ships the 28th ---- */
  var now = new Date();
  var cut = new Date(now.getFullYear(), now.getMonth(), 20, 23, 59, 59);
  if (now > cut) cut = new Date(now.getFullYear(), now.getMonth() + 1, 20, 23, 59, 59);
  var ship = new Date(cut.getFullYear(), cut.getMonth(), 28);
  function fmt(d) { return d.toLocaleDateString('en-AU', { weekday: 'long', day: 'numeric', month: 'long' }); }
  document.getElementById('heroMonth').textContent = ship.toLocaleDateString('en-AU', { month: 'long' });
  document.getElementById('cutDate').textContent = fmt(cut);
  document.getElementById('shipDate').textContent = fmt(ship);
  function tick() {
    var ms = cut - new Date(); if (ms < 0) ms = 0;
    var d = Math.floor(ms / 864e5), h = Math.floor(ms % 864e5 / 36e5), m = Math.floor(ms % 36e5 / 6e4);
    document.getElementById('countdown').textContent = d + ' days, ' + h + ' hours, ' + m + ' minutes until the title is locked in. Reveal on ship day.';
  }
  tick(); setInterval(tick, 60000);

  /* ---- trope shelf ---- */
  var T = [
    ['enemies-to-lovers', 'Enemies to lovers', 'They start by insulting each other in a lift. It ends with one of them rewriting their will.', ['The Rival Clause', 'Salt and Spite'], 4],
    ['slow-burn', 'Slow burn', 'Two hundred pages of almost. You will say "just kiss already" out loud, on the tram.', ['A Thaw in Bellbird Creek', 'Fourteen Days of Rain'], 2],
    ['found-family', 'Found family', 'A group chat that becomes a household. Someone always cooks. Someone always cries about it.', ['The Lantern Street Lot', 'Six at the Table'], 0],
    ['grumpy-sunshine', 'Grumpy / sunshine', 'One of them hates mornings. The other has opinions about plants. Guess who wins.', ['Rosa Moves Next Door', 'Mr Pike Is Fine'], 3],
    ['fake-dating', 'Fake dating', 'It starts as a favour for a wedding. The rules get broken by chapter nine, always.', ['Plus One, Terms Apply', 'The Pretend Season'], 1],
    ['second-chance', 'Second chance', 'Same town, same bar, ten years later. A lot of staring at coffee cups.', ['What We Left in Perth', 'The Long Way Back'], 4],
    ['forced-proximity', 'Forced proximity', 'One cabin, one bed, one broken ferry timetable. A classic for a reason.', ['Stranded at Cape Hollow', 'Single Room, Two Names'], 5],
    ['small-town', 'Small town', 'The pub, the bakery, the gossip. Everyone knew before the leads did.', ['Last Orders at the Wattle', 'Bakery on Fig Street'], 2],
    ['morally-grey', 'Morally grey', 'Villain energy, soft heart. We will not be taking questions about the body count.', ['The Quiet Knife', 'A Crown of Rust'], 5],
    ['why-choose', 'Why choose', 'Nobody has to pick. Lots of group dinners and one very patient spreadsheet.', ['Three Keys to Windmill Row', 'The Seating Plan'], 1]
  ];
  var shelf = document.getElementById('tropeShelf'), panel = document.getElementById('tropePanel');
  var H = [230, 196, 244, 208, 222, 186, 238, 202, 250, 214], W = [58, 50, 64, 54, 60, 48, 62, 52, 66, 56];
  shelf.innerHTML = T.map(function (t, i) {
    var p = SP.pal(t[4]);
    return '<li><button type="button" class="tbook" data-i="' + i + '" aria-pressed="false" style="--c:' + p.c + ';--h:' + H[i] + 'px;--w:' + W[i] + 'px"' + (p.dark ? ' data-dark' : '') + '>' + esc(t[1]) + '</button></li>';
  }).join('');
  panel.innerHTML = SP.bookHTML('sm') + '<div id="tpText"></div>';
  var pbook = panel.querySelector('.scene');
  function pick(i) {
    var t = T[i], p = SP.pal(t[4]);
    Array.prototype.forEach.call(shelf.querySelectorAll('.tbook'), function (b, n) { b.setAttribute('aria-pressed', n === i ? 'true' : 'false'); });
    SP.setBook(pbook, { title: t[1], sub: 'Trope', cover: p.c, dark: p.dark, spray: true, foil: !!p.dark, e1: '#F29AB6', e2: '#B8A4E3', depth: 28 });
    document.getElementById('tpText').innerHTML = '<h3>' + esc(t[1]) + '</h3><p>' + esc(t[2]) + '</p><ul>' + t[3].map(function (x) { return '<li><i>' + esc(x) + '</i></li>'; }).join('') + '</ul><a class="btn" href="designs/c-spines/product.html?id=book-brew-box&amp;trope=' + t[0] + '">Add to my box</a>';
  }
  shelf.addEventListener('click', function (e) { var b = e.target.closest('.tbook'); if (b) pick(+b.getAttribute('data-i')); });
  pick(1);

  /* ---- collection shelf ---- */
  (function () {
    var cc = new URLSearchParams(location.search).get('c');
    document.getElementById('colShelf').innerHTML = (S.collections || []).map(function (c, i) {
      var p = SP.pal(i + 1);
      return '<li><a class="spine" href="designs/c-spines/index.html?c=' + encodeURIComponent(c.id) + '#range" style="--c:' + p.c + ';--h:' + SP.HS[i % SP.HS.length] + 'px;--w:' + SP.WS[i % SP.WS.length] + 'px"' + (p.dark ? ' data-dark' : '') + (cc === c.id ? ' aria-current="page"' : '') + '>' + esc(c.name) + '</a></li>';
    }).join('');
  })();

  /* ---- range ---- */
  var cid = new URLSearchParams(location.search).get('c');
  var col = (S.collections || []).filter(function (c) { return c.id === cid; })[0];
  var list = (S.products || []).filter(function (p) { return !col || p.collection === col.id; });
  document.getElementById('rangeNote').innerHTML = col ? 'Showing ' + esc(col.name) + ' (' + list.length + '). <a href="designs/c-spines/index.html#range">Show everything</a>' : 'Everything we sell, ' + list.length + ' things.';
  document.getElementById('plist').innerHTML = list.map(function (p) {
    var ci = (S.collections || []).map(function (c) { return c.id; }).indexOf(p.collection);
    return '<li><a class="pcard" href="designs/c-spines/product.html?id=' + encodeURIComponent(p.id) + '" style="--c:' + SP.pal(ci + 1).c + '"><span class="ph"><img src="' + esc(p.images[0]) + '" alt="" width="400" height="400" loading="lazy"></span><strong>' + esc(SP.clean(p.name)) + '</strong><span class="pr">' + (p.options.length || p.subscription ? 'from ' : '') + formatAUD(p.price) + '</span></a></li>';
  }).join('');
  if (col) { var r = document.getElementById('range'); if (r && !location.hash) r.scrollIntoView(); }
})();
