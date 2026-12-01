/* =========================================================================
   Chapter & Cup — central site data (PLACEHOLDER brand, waiting on client)
   window.SITE drives every page. Only the base agent edits this file.
   Prices AUD, GST inclusive.
   Helper: SITE.img(w,h,keywords,lock) -> local CC0 stock photo
   (../../assets/img/stock, credits in CREDITS.txt). Swap for client photos later.
   ========================================================================= */
(function () {
  var POOLS = {chocolate:["chocolate-1","chocolate-2","chocolate-3","chocolate-4","chocolate-5","chocolate-6"],tea:["tea-1","tea-2","tea-3","tea-4","tea-5"],gift:["gift-4","gift-3","flowers-1"],flowers:["flowers-1","flowers-2","books-3"],candle:["candle-4","candle-5","candle-6"],reading:["reading-1","reading-2","bookshelf-3","bookshelf-4","books-1"],cozy:["cozy-1","candle-5","bookcoffee-1","candle-6","tea-2","candle-4"],coffee:["bookcoffee-2","bookcoffee-5","latte-1","latte-2","latte-3","latte-5","latte-6","beans-3","bookcoffee-1"],book:["books-1","books-3","books-4","books-5","bookcoffee-2","reading-1","bookshelf-3","bookshelf-4"]};
  var PRIORITY = ["chocolate","tea","gift","flowers","candle","reading","cozy","coffee","book"];
  var SYN = {cup:"coffee",latte:"coffee",beans:"coffee",blanket:"cozy",library:"book",books:"book",bookshelf:"reading",woman:"reading",box:"gift",present:"gift",rose:"flowers",bookmark:"book",treats:"chocolate",cookies:"chocolate",cake:"chocolate",sweets:"chocolate"};
  var img = function (w, h, kw, lock) {
    if (lock === 11) return '../../assets/img/stock/cozy-1.jpg';
    var words = String(kw).toLowerCase().split(',').map(function (k) { return SYN[k] || k; });
    var pool = POOLS.book;
    for (var i = 0; i < PRIORITY.length; i++) {
      if (words.indexOf(PRIORITY[i]) !== -1) { pool = POOLS[PRIORITY[i]]; break; }
    }
    return '../../assets/img/stock/' + pool[(Number(lock) || 0) % pool.length] + '.jpg';
  };

  /* ---- Products (schema: see SPEC-v2.md) ---- */
  function four(kw, base) {
    var k = kw.split('|');
    return [0, 1, 2, 3].map(function (n) { return img(900, 900, k[n % k.length], base + n); });
  }
  function P(o) {
    o.compareAt = o.compareAt || null; o.badge = o.badge || null; o.soldOut = false;
    o.extras = o.extras || []; o.subscription = o.subscription || null; o.payInThree = !!o.payInThree; o.related = o.related || [];
    return o;
  }
  var EX = {
    candle: { id: 'candle', label: 'Soy candle 🕯️', price: 14 }, bookmark: { id: 'bookmark', label: 'Bookmark set 🔖', price: 8 },
    treat: { id: 'treat', label: 'Treat pack 🍪', price: 9 }, giftwrap: { id: 'giftwrap', label: 'Gift wrap 🎀', price: 5 },
    drink: { id: 'extra-drink', label: 'Extra drink ☕', price: 12 }
  };
  var ROLL = { discountPct: 10, label: 'Subscribe & save 10% — monthly, cancel anytime' };
  var SUBFULL = { rolling: ROLL, prepaid: [{ id: '3mo', months: 3, price: 159 }, { id: '6mo', months: 6, price: 299 }, { id: '12mo', months: 12, price: 569 }] };
  var SUBROLL = { rolling: ROLL, prepaid: [] };
  var PRODUCTS = [
    P({ id: 'book-brew-box', name: 'Book & Brew Box ☕📚', collection: 'book-brew', price: 59.95, images: four('book,coffee|cozy|book,tea|gift', 10), rating: 4.9, reviews: 312, badge: 'Most loved',
      short: 'Pick your book style and your cosy drink. We wrap it all up in pink.',
      description: '<p>Our signature box 💗 Choose the <strong>book style</strong> you love, the <strong>drink</strong> you want to sip and, if romance is your thing, how <strong>spicy</strong> you like it 🌶️. We hand-pick a brand-new paperback and pair it with a lovely warm drink, then wrap it all in blush tissue with a handwritten note ✨</p><p>Perfect for a slow Sunday, a gift for your bestie, or a monthly treat to yourself 🎀 Unplug, sip and turn the page.</p>',
      inside: ['📖 1 brand-new paperback in your chosen style', '☕ Your chosen drink (coffee, tea or hot chocolate)', '🍪 A little sweet treat', '🔖 A pretty bookmark', '💌 Handwritten note', '🎀 Blush tissue and ribbon wrapping'],
      options: ['style', 'drink', 'coffeeFormat', 'spice'], extras: [EX.candle, EX.bookmark, EX.treat, EX.giftwrap], subscription: SUBFULL, payInThree: true, related: ['coffee-lover-box', 'blind-date', 'cozy-night-in', 'candle'] }),
    P({ id: 'blind-date', name: 'Blind Date with a Book 💌', collection: 'blind-date', price: 29, images: four('book,gift|book|reading|flowers', 20), rating: 4.8, reviews: 148, badge: 'New',
      short: 'A mystery paperback wrapped in pretty paper. Only the vibe is revealed.',
      description: '<p>Fall for a story you never saw coming 💌 We wrap a brand-new paperback in your chosen colour and write only a few teasing clues on the front. No title, no author, no spoilers ✨</p><p>Choose your style, pick your wrapping and unwrap the surprise 🎁</p>',
      inside: ['📖 1 mystery paperback', '💌 3 teaser clues on the wrapping', '🔖 A bookmark', '🎀 Your choice of wrapping colour'],
      options: ['style', 'wrap'], extras: [EX.candle, EX.treat], subscription: SUBROLL, related: ['book-brew-box', 'mystery-bundle', 'bookmark-set', 'gift-card'] }),
    P({ id: 'spicy-after-dark', name: 'Spicy After Dark Box 🌶️🖤', collection: 'book-brew', price: 64.95, images: four('book,candle|chocolate|cozy|book', 30), rating: 4.9, reviews: 187, badge: '18+', ageRestricted: true,
      short: 'Adults only. A steamy dark romance with a cosy drink and a candle.',
      description: '<p>For grown-up evenings 🖤🌶️ A swoony, steamy dark romance paired with your favourite warm drink and a mood-setting candle 🕯️</p><p><strong>18+ only.</strong> You will confirm your age at checkout.</p>',
      inside: ['🌶️ 1 spicy dark romance paperback (18+)', '☕ Your chosen drink', '🕯️ Mini soy candle', '🍫 Dark chocolate treat', '🖤 Black and gold wrapping'],
      options: ['drink', 'coffeeFormat'], extras: [EX.bookmark, EX.treat], subscription: SUBROLL, related: ['book-brew-box', 'romantasy-bundle', 'candle', 'cozy-night-in'] }),
    P({ id: 'tea-time-tales', name: 'Tea Time & Tales 🍵', collection: 'coffee-tea', price: 54.95, images: four('tea,book|tea|cozy|flowers', 40), rating: 4.8, reviews: 96,
      short: 'A book you will love with a tin of delicious loose-leaf tea.',
      description: '<p>Kettle on 🫖 A hand-picked paperback and a pretty tin of loose-leaf tea, plus a little treat to dunk or nibble 🍪✨</p>',
      inside: ['📖 1 paperback in your chosen style', '🍵 Loose-leaf tea tin', '🍪 Biscuit treat', '🔖 Bookmark'],
      options: ['style', 'teaFlavour'], extras: [EX.candle, EX.giftwrap], subscription: SUBROLL, related: ['cozy-night-in', 'book-brew-box', 'mug', 'candle'] }),
    P({ id: 'cozy-night-in', name: 'Cozy Night In Bundle 🧸', collection: 'bundles', price: 79, images: four('cozy|candle|chocolate|book', 50), rating: 4.9, reviews: 121, badge: 'Gift favourite',
      short: 'Book, hot chocolate, candle and treats. Everything for the perfect night in.',
      description: '<p>Blanket? Check. Phone off? Check 🧸 This bundle has everything for a dreamy night in: a feel-good read, thick hot chocolate, a soy candle and sweet treats 🕯️🍫</p>',
      inside: ['📖 1 cozy paperback', '🍫 Hot chocolate tin', '🕯️ Soy candle', '🍪 Treat pack', '🔖 Bookmark'],
      options: ['style'], extras: [EX.giftwrap], payInThree: true, related: ['pink-bundle', 'tea-time-tales', 'candle', 'mug'] }),
    P({ id: 'romantasy-bundle', name: 'Romantasy Reader Bundle 🐉', collection: 'bundles', price: 74, images: four('book,cozy|tea|candle|reading', 60), rating: 4.9, reviews: 88,
      short: 'Dragons, magic and slow-burn love with spiced chai.',
      description: '<p>For the fantasy girlies 🐉✨ A romantasy paperback, a tin of spiced chai, a candle and bookmarks to keep your place between worlds 💜</p>',
      inside: ['🐉 1 romantasy paperback', '🫖 Spiced chai tin', '🕯️ Soy candle', '🔖 Magnetic bookmarks'],
      options: ['spice'], extras: [EX.treat, EX.giftwrap], related: ['spicy-after-dark', 'lavender-bundle', 'book-brew-box', 'bookmark-set'] }),
    P({ id: 'pink-bundle', name: 'Pink Bookish Bundle 💗', collection: 'bundles', price: 65, images: four('flowers,book|gift|candle|book', 70), rating: 4.8, reviews: 74, badge: 'Cute',
      short: 'Everything pink: a pretty book edition, candle, journal and treats.',
      description: '<p>Soft, sweet and so pretty 💗 A blush-pink book edition with a matching candle, journal and treats. Choose Linen or Velvet 🎀</p>',
      inside: ['📖 1 pink-themed paperback', '🕯️ Rose soy candle', '📓 Mini journal', '🍬 Sweet treats'],
      options: ['edition'], extras: [EX.giftwrap], related: ['lavender-bundle', 'cozy-night-in', 'reading-journal', 'candle'] }),
    P({ id: 'lavender-bundle', name: 'Lavender Bookish Bundle 💜', collection: 'bundles', price: 65, images: four('flowers|book,tea|candle|gift', 80), rating: 4.8, reviews: 61,
      short: 'Calming lavender tones with a dreamy book, tea and candle.',
      description: '<p>Dreamy and calming 💜 A lavender-toned book edition with lavender tea, a candle and a bookmark set 🌿</p>',
      inside: ['📖 1 lavender-themed paperback', '🍵 Lavender tea', '🕯️ Lavender soy candle', '🔖 Bookmark'],
      options: ['edition'], extras: [EX.giftwrap], related: ['pink-bundle', 'tea-time-tales', 'candle', 'mug'] }),
    P({ id: 'coffee-lover-box', name: "Coffee Lover's Book Box ☕", collection: 'coffee-tea', price: 62, images: four('coffee,book|coffee|book|cozy', 90), rating: 4.9, reviews: 109,
      short: 'Freshly roasted coffee with a page-turner to match.',
      description: '<p>Coffee first, then chapter one ☕📖 A book you will love with a bag of freshly roasted coffee in your favourite format 🫘</p>',
      inside: ['📖 1 paperback in your chosen style', '☕ 200g flavoured coffee', '🍪 Biscotti treat', '🔖 Bookmark'],
      options: ['style', 'coffeeFormat'], extras: [EX.drink, EX.candle], subscription: SUBROLL, related: ['book-brew-box', 'mystery-bundle', 'mug', 'cozy-night-in'] }),
    P({ id: 'mystery-bundle', name: 'Mystery Bookish Bundle ✨', collection: 'bundles', price: 49, compareAt: 59, images: four('book|reading|cozy|gift', 100), rating: 4.7, reviews: 52, badge: 'Sale',
      short: 'A twisty read, bookmarks and a treat. A little mystery for less.',
      description: '<p>Who did it? ✨🔎 A twisty mystery paperback with bookmarks and a treat for late-night sleuthing 🌙</p>',
      inside: ['🔎 1 mystery paperback', '🔖 Bookmark set', '🍫 Chocolate treat'],
      options: ['style'], extras: [EX.candle], related: ['blind-date', 'coffee-lover-box', 'reading-journal', 'bookmark-set'] }),
    P({ id: 'candle', name: 'Book Lover Soy Candle 🕯️', collection: 'accessories', price: 24, images: four('candle|candle,book|cozy|candle', 110), rating: 4.9, reviews: 203,
      short: 'Hand-poured soy candle that smells like a rainy-day bookshop.',
      description: '<p>Hand-poured in small batches 🕯️ Notes of vanilla, cedar and old paper. Around 40 hours of burn time 🤍</p>',
      inside: ['🕯️ 1 x 200g soy candle', '🎀 Pretty gift box'],
      options: [], related: ['bookmark-set', 'reading-journal', 'mug', 'cozy-night-in'] }),
    P({ id: 'bookmark-set', name: 'Magnetic Bookmark Set 🔖', collection: 'accessories', price: 12, images: four('book,flowers|book|reading|gift', 120), rating: 4.8, reviews: 77,
      short: 'Set of 4 cute magnetic bookmarks that never fall out.',
      description: '<p>Never lose your page again 🔖 Four pretty magnetic bookmarks in floral and pastel designs 🌸</p>',
      inside: ['🔖 4 magnetic bookmarks', '🎀 Gift card'],
      options: [], related: ['reading-journal', 'candle', 'blind-date', 'mug'] }),
    P({ id: 'reading-journal', name: 'Reading Journal 📓', collection: 'accessories', price: 28, images: four('reading|book,flowers|cozy|gift', 130), rating: 4.9, reviews: 64,
      short: 'Track your reads, ratings and favourite quotes in pink.',
      description: '<p>Your reading life, beautifully organised 📓💗 Track books, ratings, quotes and your to-be-read pile. 120 cream pages with a ribbon marker 🎀</p>',
      inside: ['📓 1 hardcover journal', '🖊️ Reading tracker pages', '🎀 Ribbon marker'],
      options: ['edition'], related: ['bookmark-set', 'candle', 'pink-bundle', 'mug'] }),
    P({ id: 'mug', name: "'Just One More Chapter' Mug ☕", collection: 'accessories', price: 22, images: four('coffee,cozy|tea|book,coffee|cozy', 140), rating: 4.8, reviews: 91,
      short: 'A big 400ml ceramic mug for long reading sessions.',
      description: '<p>Just one more chapter… ☕📖 A 400ml glossy ceramic mug in soft pink. Dishwasher and microwave safe 💗</p>',
      inside: ['☕ 1 x 400ml ceramic mug', '🎁 Gift box'],
      options: [], related: ['candle', 'tea-time-tales', 'coffee-lover-box', 'bookmark-set'] }),
    P({ id: 'gift-card', name: 'Digital Gift Card 🎁', collection: 'gift-cards', price: 25, images: four('gift|flowers|gift|cozy', 150), rating: 5.0, reviews: 38,
      short: 'Emailed instantly. Never expires. Perfect for any book lover.',
      description: '<p>Can not decide? Let them choose 🎁💌 Our digital gift card is emailed instantly with a cute message and can be used on anything in the shop ✨</p>',
      inside: ['💌 Emailed instantly', '🎁 Never expires', '💗 Use on any product'],
      options: ['amount'], related: ['book-brew-box', 'blind-date', 'cozy-night-in', 'candle'] }),
    P({ id: 'hot-choc-happy-ending', name: 'Hot Choc & Happy Endings 🍫💕', collection: 'book-brew', price: 57.95, images: four('chocolate,cozy|book,cozy|book,gift|candle', 400), rating: 4.8, reviews: 66,
      short: 'A romance paperback with a thick, velvety hot chocolate. Happy endings guaranteed.',
      description: '<p>Cosy up with a happy ending 🍫💕 This box is built around <strong>hot chocolate</strong>: a thick, velvety tin made for marshmallows, paired with a romance paperback of your chosen style. Spice level is yours to pick 🌶️</p><p>Wrapped in blush tissue with a handwritten note ✨</p>',
      inside: ['📖 1 romance paperback in your chosen style', '🍫 Hot chocolate tin (fixed flavour)', '🍪 A little sweet treat', '🔖 A pretty bookmark', '💌 Handwritten note', '🎀 Blush tissue and ribbon wrapping'],
      options: ['style', 'spice'], extras: [EX.candle, EX.treat], subscription: SUBFULL, payInThree: true, related: ['book-brew-box', 'cozy-night-in', 'spicy-after-dark', 'candle'] }),
    P({ id: 'book-brew-mini', name: 'Book & Brew Mini 🎀', collection: 'book-brew', price: 39.95, badge: 'New', images: four('book,coffee|coffee|book|cozy', 410), rating: 4.8, reviews: 42,
      short: 'A smaller Book & Brew box with a paperback and your favourite warm drink.',
      description: '<p>Our Book & Brew box in a lighter size 🎀 Choose your <strong>book style</strong>, your <strong>drink</strong> and your coffee format, and we pack a paperback and a cosy treat in pink tissue ☕📚</p>',
      inside: ['📖 1 paperback in your chosen style', '☕ Your chosen drink', '🔖 A bookmark', '🎀 Blush tissue and ribbon wrapping'],
      options: ['style', 'drink', 'coffeeFormat'], extras: [EX.bookmark, EX.treat], subscription: SUBROLL, related: ['book-brew-box', 'coffee-lover-box', 'mug', 'bookmark-set'] }),
    P({ id: 'blind-date-romance', name: 'Blind Date with a Book — Romance Edition 💌💖', collection: 'blind-date', price: 29, images: four('book,flowers|book|reading|gift', 420), rating: 4.8, reviews: 57,
      short: 'A swoony romance, wrapped and unrevealed. Only the vibe is shown.',
      description: '<p>Love at first unwrap 💌💖 We wrap a brand-new romance paperback in your chosen colour and write only a few teasing clues on the front. No title, no author, no spoilers ✨</p>',
      inside: ['📖 1 romance paperback', '💌 3 teaser clues on the wrapping', '🔖 A bookmark', '🎀 Your choice of wrapping colour'],
      options: ['wrap', 'spice'], extras: [EX.candle, EX.treat], subscription: SUBROLL, related: ['blind-date', 'book-brew-box', 'bookmark-set', 'gift-card'] }),
    P({ id: 'blind-date-thriller', name: 'Blind Date with a Book — Thriller Edition 💌🔎', collection: 'blind-date', price: 29, images: four('book,reading|book|cozy|gift', 430), rating: 4.7, reviews: 39,
      short: 'A twisty thriller, wrapped and unrevealed. Can you guess the ending?',
      description: '<p>Who wrapped this? 💌🔎 We send a brand-new thriller paperback in your chosen wrapping with three cryptic clues and no spoilers. Pure page-turning suspense ✨</p>',
      inside: ['🔎 1 thriller paperback', '💌 3 cryptic clues on the wrapping', '🔖 A bookmark', '🎀 Your choice of wrapping colour'],
      options: ['wrap'], extras: [EX.candle, EX.treat], subscription: SUBROLL, related: ['mystery-bundle', 'blind-date', 'bookmark-set', 'coffee-lover-box'] }),
    P({ id: 'blind-date-spicy', name: 'Blind Date with a Book — After Dark 💌🌶️ (18+)', collection: 'blind-date', price: 32, badge: 'Most loved', ageRestricted: true, images: four('book,candle|book|cozy|flowers', 440), rating: 4.9, reviews: 71,
      short: 'Adults only. A steamy dark romance, wrapped in black and gold.',
      description: '<p>For grown-up evenings 🖤🌶️ A wrapped open-door dark romance with a mood-setting touch. <strong>18+ only.</strong> You will confirm your age at checkout.</p>',
      inside: ['🌶️ 1 spicy dark romance paperback (18+)', '💌 3 teaser clues on the wrapping', '🕯️ Mini soy candle', '🖤 Black and gold wrapping'],
      options: ['wrap'], extras: [EX.candle, EX.treat], subscription: SUBROLL, related: ['spicy-after-dark', 'blind-date', 'candle', 'romantasy-bundle'] }),
    P({ id: 'coffee-sampler', name: 'Cosy Coffee Sampler ☕✨', collection: 'coffee-tea', price: 24, images: four('coffee|coffee,cozy|coffee,book|coffee', 450), rating: 4.8, reviews: 53,
      short: 'A small tasting pack of our coffees in the format you prefer.',
      description: '<p>Try a little of everything ☕✨ A sampler of our most-loved roasts, in whole beans, ground or pods. Find your favourite before you commit to a full box 🫘</p>',
      inside: ['☕ Coffee sampler pack (4 x 50g)', '🫘 Your chosen format', '📝 Tasting notes card'],
      options: ['coffeeFormat'], extras: [EX.treat, EX.giftwrap], related: ['coffee-lover-box', 'book-brew-box', 'tea-tin-trio', 'mug'] }),
    P({ id: 'tea-tin-trio', name: 'Bookish Tea Tin Trio 🍵', collection: 'coffee-tea', price: 26, images: four('tea|tea,flowers|tea,book|cozy', 460), rating: 4.9, reviews: 44,
      short: 'Three pretty tins of loose-leaf tea for slow, bookish afternoons.',
      description: '<p>Three tins, three cosy moods 🍵🌸 A trio of loose-leaf teas, each in its own pretty tin with a tasting card. Kettle on and turn the page 📖</p>',
      inside: ['🍵 3 loose-leaf tea tins (50g each)', '📝 Tasting notes card', '🎀 Gift box'],
      options: [], extras: [EX.giftwrap], related: ['tea-time-tales', 'coffee-sampler', 'lavender-bundle', 'mug'] })
  ];

  var SITE = {
    img: img,

    brand: {
      name: 'Chapter & Cup',
      tagline: 'Unplug. Sip. Turn the page.',
      email: 'hello@chapterandcup.com.au',
      phone: '1300 000 000',
      whatsapp: '61400000000',
      abn: 'ABN 00 000 000 000 (placeholder)',
      socials: [
        { name: 'Instagram', icon: 'fa-brands fa-instagram', url: '#' },
        { name: 'Facebook', icon: 'fa-brands fa-facebook-f', url: '#' },
        { name: 'TikTok', icon: 'fa-brands fa-tiktok', url: '#' },
        { name: 'Pinterest', icon: 'fa-brands fa-pinterest-p', url: '#' }
      ]
    },

    announcement: 'Free shipping on all subscription packages Australia-wide',

    nav: [
      { label: 'Home', href: 'index.html' },
      { label: 'Build Your Box', href: 'build-your-box.html' },
      { label: 'Subscriptions', href: 'subscriptions.html' },
      { label: 'Shop', href: 'shop.html' },
      { label: 'How It Works', href: 'how-it-works.html' },
      { label: 'About', href: 'about.html' },
      { label: 'FAQ', href: 'faq.html' },
      { label: 'Contact', href: 'contact.html' }
    ],

    /* type: one-off | rolling | prepaid. price = total charged today.
       perMonth = effective monthly. */
    plans: [
      { id: 'single', name: 'One Box', months: 1, type: 'one-off', price: 59.95, perMonth: 59.95,
        saving: 'Try it, no commitment', freeShipping: false, payInThree: false, afterpay: true, badge: '',
        blurb: 'A single cosy box. Perfect for gifting or a first taste.' },
      { id: 'monthly', name: 'Monthly', months: 1, type: 'rolling', price: 54.95, perMonth: 54.95,
        saving: 'Save A$5 every box', freeShipping: true, payInThree: false, afterpay: false, badge: 'Flexible',
        blurb: 'A new box every month. Skip, pause or cancel anytime.' },
      { id: '3mo', name: '3 Months', months: 3, type: 'prepaid', price: 159, perMonth: 53,
        saving: 'Save A$20.85', freeShipping: true, payInThree: true, afterpay: true, badge: '',
        blurb: 'Three months of cosy, prepaid and beautifully simple.' },
      { id: '6mo', name: '6 Months', months: 6, type: 'prepaid', price: 299, perMonth: 49.83,
        saving: 'Save A$60.70', freeShipping: true, payInThree: true, afterpay: true, badge: 'Most loved',
        blurb: 'Our readers’ favourite. Half a year of slow evenings.' },
      { id: '12mo', name: '12 Months', months: 12, type: 'prepaid', price: 569, perMonth: 47.42,
        saving: 'Save A$150.40', freeShipping: true, payInThree: true, afterpay: true, badge: 'Best value',
        blurb: 'A whole year of books and brews at our lowest price.' }
    ],

    genres: [
      { id: 'romance', name: 'Romance', desc: 'Swoony slow burns, second chances and happily-ever-afters.', icon: 'fa-solid fa-heart', image: img(800, 1000, 'book,flowers', 21), ageRestricted: false },
      { id: 'spicy', name: 'Spicy Romance (18+)', desc: 'Steamier reads with open-door scenes. Adults only.', icon: 'fa-solid fa-fire', image: img(800, 1000, 'book,candle', 22), ageRestricted: true },
      { id: 'fantasy', name: 'Fantasy & Romantasy', desc: 'Dragons, magic and love stories worth losing sleep over.', icon: 'fa-solid fa-wand-magic-sparkles', image: img(800, 1000, 'book,cozy', 23), ageRestricted: false },
      { id: 'mystery', name: 'Mystery & Thriller', desc: 'Twisty page-turners to keep you guessing until the end.', icon: 'fa-solid fa-magnifying-glass', image: img(800, 1000, 'book,reading', 24), ageRestricted: false },
      { id: 'cozy', name: 'Cozy & Feel-good', desc: 'Warm, gentle stories that feel like a hug in book form.', icon: 'fa-solid fa-mug-hot', image: img(800, 1000, 'cozy,book', 25), ageRestricted: false },
      { id: 'literary', name: 'Literary Fiction', desc: 'Beautiful prose and stories that stay with you.', icon: 'fa-solid fa-feather-pointed', image: img(800, 1000, 'book,tea', 26), ageRestricted: false },
      { id: 'surprise', name: 'Surprise me', desc: 'Tell us nothing. We will choose something you will love.', icon: 'fa-solid fa-gift', image: img(800, 1000, 'book,gift', 27), ageRestricted: false }
    ],

    drinks: [
      { id: 'vanilla-bean', name: 'Vanilla Bean', type: 'coffee', notes: 'Smooth, creamy, lightly sweet.', image: img(600, 600, 'coffee', 31) },
      { id: 'caramel-kiss', name: 'Caramel Kiss', type: 'coffee', notes: 'Buttery caramel with a toasty finish.', image: img(600, 600, 'coffee,cozy', 32) },
      { id: 'hazelnut-praline', name: 'Hazelnut Praline', type: 'coffee', notes: 'Nutty, rich and dessert-like.', image: img(600, 600, 'coffee,book', 33) },
      { id: 'single-origin', name: 'Classic Single Origin', type: 'coffee', notes: 'Chocolatey, balanced, pure coffee.', image: img(600, 600, 'coffee,beans', 34) },
      { id: 'decaf-dream', name: 'Decaf Dream', type: 'coffee', notes: 'All the comfort, none of the buzz.', image: img(600, 600, 'coffee,candle', 35) },
      { id: 'chai', name: 'Spiced Chai', type: 'tea', notes: 'Cinnamon, cardamom and ginger warmth.', image: img(600, 600, 'tea', 36) },
      { id: 'earl-grey', name: 'Earl Grey Crème', type: 'tea', notes: 'Bergamot with a silky vanilla finish.', image: img(600, 600, 'tea,book', 37) },
      { id: 'strawberry-rose', name: 'Strawberry Rose', type: 'tea', notes: 'Fruity, floral and utterly pretty.', image: img(600, 600, 'tea,flowers', 38) },
      { id: 'chamomile', name: 'Chamomile', type: 'tea', notes: 'Soft, calming and caffeine free.', image: img(600, 600, 'tea,cozy', 39) },
      { id: 'hot-choc', name: 'Hot Chocolate', type: 'chocolate', notes: 'Thick, velvety and made for marshmallows.', image: img(600, 600, 'chocolate,cozy', 40) },
      { id: 'surprise', name: 'Surprise me', type: 'surprise', notes: 'We will pick a lovely one for you.', image: img(600, 600, 'coffee,gift', 41) }
    ],

    coffeeFormats: [
      { id: 'beans', name: 'Whole beans', desc: 'Grind it fresh at home.', icon: 'fa-solid fa-seedling' },
      { id: 'ground', name: 'Ground', desc: 'Plunger, filter or moka pot.', icon: 'fa-solid fa-mug-saucer' },
      { id: 'pods', name: 'Pods', desc: 'Compatible capsules, zero fuss.', icon: 'fa-solid fa-capsules' }
    ],

    extras: [
      { id: 'candle', name: 'Soy candle', price: 14, image: img(600, 600, 'candle', 51), desc: 'Hand-poured, book-lover scents.' },
      { id: 'bookmark', name: 'Bookmark set', price: 8, image: img(600, 600, 'book,flowers', 52), desc: 'Three pretty bookmarks.' },
      { id: 'treat', name: 'Treat pack', price: 9, image: img(600, 600, 'chocolate', 53), desc: 'Small-batch sweets to nibble.' },
      { id: 'extra-drink', name: 'Extra drink', price: 12, image: img(600, 600, 'tea,coffee', 54), desc: 'A second bag or tin of your pick.' },
      { id: 'gift-wrap', name: 'Gift wrap', price: 5, image: img(600, 600, 'gift', 55), desc: 'Ribbon, tissue and a handwritten card.' }
    ],

    collections: [
      { id: 'book-brew', name: 'Book & Brew Boxes', emoji: '☕📚', image: img(900, 900, 'book,coffee', 2), blurb: 'Pick your book style and your cosy drink, we pack the rest.' },
      { id: 'blind-date', name: 'Blind Date with a Book', emoji: '💌', image: img(900, 900, 'book,gift', 3), blurb: 'A wrapped mystery read chosen just for you.' },
      { id: 'bundles', name: 'Bookish Bundles', emoji: '🎀', image: img(900, 900, 'book,flowers', 1), blurb: 'Pretty, themed bundles that make perfect gifts.' },
      { id: 'subscriptions', name: 'Subscription Club', emoji: '🔁', image: img(900, 900, 'cozy,book', 4), blurb: 'A new box every month. Free shipping, cancel anytime.' },
      { id: 'coffee-tea', name: 'Coffee & Tea', emoji: '🍵', image: img(900, 900, 'tea', 1), blurb: 'Boxes built around your favourite warm cup.' },
      { id: 'accessories', name: 'Bookish Goodies', emoji: '🕯️', image: img(900, 900, 'candle', 4), blurb: 'Candles, bookmarks, journals and mugs.' },
      { id: 'gift-cards', name: 'Gift Cards', emoji: '🎁', image: img(900, 900, 'gift', 0), blurb: 'The easiest way to gift a cosy night in.' }
    ],

    optionSets: {
      style: { label: 'Choose your book style', short: 'Book style', values: [
        { id: 'romance', label: 'Romance', emoji: '💖' }, { id: 'dark-romance', label: 'Dark Romance', emoji: '🖤' },
        { id: 'romantasy', label: 'Fantasy & Romantasy', emoji: '🐉' }, { id: 'mystery', label: 'Mystery / Thriller', emoji: '🔎' },
        { id: 'cozy', label: 'Cozy & Feel-good', emoji: '🧸' }, { id: 'fiction', label: 'Fiction', emoji: '📖' },
        { id: 'historical', label: 'Historical', emoji: '🏰' }, { id: 'surprise', label: 'Surprise me', emoji: '🎁' }] },
      drink: { label: 'Your cozy drink', short: 'Drink', values: [
        { id: 'hot-choc', label: 'Hot Chocolate', emoji: '🍫' }, { id: 'black-coffee', label: 'Black Coffee', emoji: '☕' },
        { id: 'flavoured-coffee', label: 'Flavoured Coffee', emoji: '☕✨' }, { id: 'tea', label: 'Tea', emoji: '🍵' },
        { id: 'surprise', label: 'Surprise me', emoji: '🎁' }] },
      coffeeFormat: { label: 'Coffee format', short: 'Coffee format', showIf: { drink: ['black-coffee', 'flavoured-coffee'] }, values: [
        { id: 'beans', label: 'Whole beans', emoji: '🫘' }, { id: 'ground', label: 'Ground', emoji: '☕' }, { id: 'pods', label: 'Pods', emoji: '💊' }] },
      spice: { label: 'Spice level 🌶️', short: 'Spice level', note: 'Romance books only', showIf: { style: ['romance', 'dark-romance', 'romantasy'] }, values: [
        { id: 'none', label: 'No spice', emoji: '🌸' }, { id: 'spicy', label: 'Spicy', emoji: '🌶️' },
        { id: 'very-spicy', label: 'Very spicy (18+)', emoji: '🌶️🌶️', ageRestricted: true }] },
      teaFlavour: { label: 'Tea flavour', short: 'Tea flavour', values: [
        { id: 'chai', label: 'Spiced Chai', emoji: '🫖' }, { id: 'earl-grey', label: 'Earl Grey Crème', emoji: '💜' },
        { id: 'strawberry-rose', label: 'Strawberry Rose', emoji: '🌹' }, { id: 'chamomile', label: 'Chamomile', emoji: '🌼' },
        { id: 'surprise', label: 'Surprise me', emoji: '🎁' }] },
      wrap: { label: 'Wrapping colour', short: 'Wrapping', values: [
        { id: 'blush', label: 'Blush pink', emoji: '🩷' }, { id: 'lavender', label: 'Lavender', emoji: '💜' },
        { id: 'kraft', label: 'Kraft & twine', emoji: '🤎' }, { id: 'black-gold', label: 'Black & gold', emoji: '🖤' }] },
      edition: { label: 'Choose your edition', short: 'Edition', values: [
        { id: 'linen', label: 'Linen', emoji: '🧵' }, { id: 'velvet', label: 'Velvet', emoji: '🎀' }] },
      amount: { label: 'Choose an amount', short: 'Amount', values: [
        { id: '25', label: 'A$25', emoji: '🎁', price: 25 }, { id: '50', label: 'A$50', emoji: '🎁', price: 50 },
        { id: '100', label: 'A$100', emoji: '💝', price: 100 }, { id: '150', label: 'A$150', emoji: '💝', price: 150 }] }
    },

    products: PRODUCTS,

    reviews: [
      { name: 'Jess M.', place: 'Fitzroy, VIC', rating: 5, date: '2026-10-14', productId: 'book-brew-box', text: 'Picked romance, tea and no spice. The book was perfect and everything was wrapped so prettily. Already subscribed!' },
      { name: 'Mia T.', place: 'Newtown, NSW', rating: 5, date: '2026-10-02', productId: 'book-brew-box', text: 'Gifted this to my sister and she loved it. Beautiful packaging and arrived in three days.' },
      { name: 'Sophie N.', place: 'New Farm, QLD', rating: 5, date: '2026-09-21', productId: 'blind-date', text: 'The mystery wrapping is so fun. I had no idea what was inside and it was a total five-star read.' },
      { name: 'Ella H.', place: 'Subiaco, WA', rating: 4, date: '2026-09-11', productId: 'cozy-night-in', text: 'Cosiest night in ever. The candle smells amazing and the hot choc was thick and creamy.' },
      { name: 'Chloe W.', place: 'Glenelg, SA', rating: 5, date: '2026-08-30', productId: 'spicy-after-dark', text: 'Steamy, sweet and so well packed. Loved the age check being clear at checkout.' },
      { name: 'Hannah B.', place: 'Sandy Bay, TAS', rating: 5, date: '2026-08-19', productId: 'romantasy-bundle', text: 'Dragons and chai, yes please. Free shipping to Tassie on the 6 month plan was a lovely bonus.' },
      { name: 'Olivia R.', place: 'Kingston, ACT', rating: 5, date: '2026-08-05', productId: 'pink-bundle', text: 'So pretty on my shelf. The velvet edition feels incredibly premium for the price.' },
      { name: 'Grace L.', place: 'Darwin, NT', rating: 5, date: '2026-07-28', productId: 'candle', text: 'Smells like a bookshop on a rainy day. Burns slowly and the jar is gorgeous.' }
    ],

    shipping: {
      /* Metro postcode ranges [from,to] (simplified demo rule) */
      metroRanges: [[2000, 2234], [2555, 2574], [2600, 2620], [3000, 3207], [3335, 3341], [4000, 4179], [5000, 5199], [6000, 6199], [7000, 7019], [800, 832]],
      rates: { standardMetro: 9.95, standardRegional: 12.95, express: 16.95 },
      freeOnPackages: true,
      /* SITE.shipping.zone('3000') -> 'metro' | 'regional' */
      zone: function (postcode) {
        var p = parseInt(postcode, 10);
        if (isNaN(p)) return null;
        for (var i = 0; i < this.metroRanges.length; i++) {
          if (p >= this.metroRanges[i][0] && p <= this.metroRanges[i][1]) return 'metro';
        }
        return 'regional';
      },
      /* SITE.shipping.cost('3000','standard'|'express', hasPackage) */
      cost: function (postcode, method, hasPackage) {
        if (this.freeOnPackages && hasPackage) return 0;
        if (method === 'express') return this.rates.express;
        return this.zone(postcode) === 'metro' ? this.rates.standardMetro : this.rates.standardRegional;
      },
      states: ['ACT', 'NSW', 'NT', 'QLD', 'SA', 'TAS', 'VIC', 'WA']
    },

    promos: [
      { code: 'BOOKLOVER10', type: 'percent', value: 10, desc: '10% off your order' },
      { code: 'WELCOME5', type: 'fixed', value: 5, desc: 'A$5 off your first order' }
    ],

    howItWorks: [
      { n: 1, icon: 'fa-solid fa-book-open', title: 'Pick your story', text: 'Choose a genre you love, or let us surprise you.' },
      { n: 2, icon: 'fa-solid fa-mug-hot', title: 'Choose your brew', text: 'Coffee, tea or hot chocolate, picked to match your mood.' },
      { n: 3, icon: 'fa-solid fa-box-open', title: 'Unwrap and unplug', text: 'Your box arrives. Put the phone down and sip slowly.' }
    ],

    faq: [
      { cat: 'Ordering', q: 'How does it work?', a: 'Pick a plan, choose a book genre and a drink, add any extras, and we pack and post your box.' },
      { cat: 'Ordering', q: 'What does “Surprise me” mean?', a: 'We choose the book, the drink, or both for you based on the genre or mood you like.' },
      { cat: 'Ordering', q: 'Can I buy a box as a gift?', a: 'Yes. Tick the gift option while building your box, add a free message and optional gift wrap.' },
      { cat: 'Subscriptions', q: 'What is the difference between monthly and prepaid?', a: 'Monthly renews each month and can be cancelled anytime. Prepaid packages are paid up front for 3, 6 or 12 months at a lower price.' },
      { cat: 'Subscriptions', q: 'Can I skip or pause a month?', a: 'Yes. Skip or pause from your account up to 5 days before your next box packs.' },
      { cat: 'Subscriptions', q: 'How do I cancel?', a: 'Rolling subscriptions can be cancelled anytime from your account. Prepaid packages run for their term.' },
      { cat: 'Subscriptions', q: 'Can I change my genre or drink?', a: 'Absolutely. Update your preferences in your account before the packing date.' },
      { cat: 'Payments', q: 'What payment methods do you accept?', a: 'Card, Apple Pay, Google Pay, PayPal, Afterpay and Zip. Pay in 3 is available on prepaid packages.' },
      { cat: 'Payments', q: 'Are prices GST inclusive?', a: 'Yes, all prices are in AUD and include GST.' },
      { cat: 'Shipping', q: 'How much is shipping?', a: 'Free on all subscription packages. Single boxes are A$9.95 metro and A$12.95 regional with Australia Post Standard, or A$16.95 Express.' },
      { cat: 'Shipping', q: 'How long does delivery take?', a: 'Metro areas usually 2 to 5 business days, regional 4 to 8 business days after dispatch.' },
      { cat: 'Shipping', q: 'Do you ship outside Australia?', a: 'Not yet. We currently ship Australia-wide only.' },
      { cat: 'Products', q: 'What if I have an allergy or dislike a book type?', a: 'Tell us in the notes at checkout or email us. We will do our best to avoid it.' },
      { cat: 'Products', q: 'Is Spicy Romance suitable for everyone?', a: 'No. It contains adult content and is for customers 18 and over only.' }
    ],

    testimonials: [
      { name: 'Jess', place: 'Fitzroy, VIC', text: 'My favourite night of the month. The box feels like a hug and I have found three new favourite authors.', rating: 5, image: img(200, 200, 'flowers', 91) },
      { name: 'Mia', place: 'Newtown, NSW', text: 'Gifted this to my sister and she cried happy tears. The packaging is gorgeous.', rating: 5, image: img(200, 200, 'tea', 92) },
      { name: 'Sophie', place: 'New Farm, QLD', text: 'The Caramel Kiss coffee with a slow burn romance is a perfect Sunday.', rating: 5, image: img(200, 200, 'coffee', 93) },
      { name: 'Ella', place: 'Subiaco, WA', text: 'I put my phone in another room and read for two hours. Exactly what I needed.', rating: 5, image: img(200, 200, 'book', 94) },
      { name: 'Chloe', place: 'Glenelg, SA', text: 'Surprise me has not missed once. Every book has been a keeper.', rating: 5, image: img(200, 200, 'candle', 95) },
      { name: 'Hannah', place: 'Sandy Bay, TAS', text: 'Great value on the 6 month package and free shipping to Tassie is a bonus.', rating: 5, image: img(200, 200, 'cozy', 96) }
    ],

    instagram: [
      img(500, 500, 'book,coffee', 101), img(500, 500, 'candle', 102), img(500, 500, 'tea,flowers', 103),
      img(500, 500, 'cozy,reading', 104), img(500, 500, 'book,tea', 105), img(500, 500, 'coffee,cozy', 106)
    ]
  };

  /* ---- Demo subscribers (25 rows) for admin-packing.html ---- */
  var names = ['Jessica Moore', 'Mia Thompson', 'Sophie Nguyen', 'Ella Harris', 'Chloe Wilson', 'Hannah Brown', 'Olivia Taylor', 'Grace Martin', 'Ruby Clarke', 'Isla Walker', 'Zoe Hall', 'Lily Young', 'Amelia King', 'Charlotte Scott', 'Emily Green', 'Matilda Adams', 'Evie Baker', 'Georgia Wright', 'Harper Lewis', 'Poppy Hill', 'Sienna Cooper', 'Freya Ward', 'Tessa Bell', 'Nina Reid', 'Holly Murray'];
  var states = ['NSW', 'VIC', 'QLD', 'WA', 'SA', 'TAS', 'ACT', 'NSW', 'VIC', 'QLD'];
  var planIds = ['monthly', '3mo', '6mo', '12mo', 'monthly', '6mo', 'single', '12mo'];
  var genreIds = ['romance', 'spicy', 'fantasy', 'mystery', 'cozy', 'literary', 'surprise', 'romance', 'spicy', 'romance'];
  var drinkIds = ['vanilla-bean', 'caramel-kiss', 'hazelnut-praline', 'single-origin', 'decaf-dream', 'chai', 'earl-grey', 'strawberry-rose', 'chamomile', 'hot-choc', 'surprise'];
  var extraSets = [[], ['candle'], ['bookmark', 'treat'], ['extra-drink'], [], ['candle', 'treat'], ['bookmark']];
  var subs = [];
  names.forEach(function (n, i) {
    var plan = SITE.plans.filter(function (p) { return p.id === planIds[i % planIds.length]; })[0];
    var total = plan.type === 'rolling' ? 12 : plan.months;
    var drink = SITE.drinks.filter(function (d) { return d.id === drinkIds[(i * 3) % drinkIds.length]; })[0];
    subs.push({
      id: 'SUB-' + (1001 + i),
      name: n,
      email: n.toLowerCase().replace(/[^a-z]+/g, '.') + '@example.com',
      state: states[i % states.length],
      planId: plan.id,
      boxNumber: (i % total) + 1,
      totalBoxes: total,
      genreId: genreIds[(i * 7) % genreIds.length],
      drinkId: drink.id,
      coffeeFormat: drink.type === 'coffee' ? ['beans', 'ground', 'pods'][i % 3] : null,
      extras: extraSets[i % extraSets.length],
      gift: i % 6 === 0
    });
  });
  SITE.subscribers = subs;

  window.SITE = SITE;
})();
