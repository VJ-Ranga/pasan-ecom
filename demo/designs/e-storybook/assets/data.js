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
  function D() { return Array.prototype.map.call(arguments, function (t) { return '<p>' + t + '</p>'; }).join(''); }
  function B(o) {
    o.collection = 'bookish';
    o.includes = o.merch.concat(['Blind Date with a Book, wrapped', 'Your choice of drink']);
    o.inside = o.includes; delete o.merch;
    o.options = ['genre', 'drink', 'spice'].concat(o.apparel ? ['size'] : []);
    o.apparel = !!o.apparel;
    o.extras = [];
    return P(o);
  }
  var PRODUCTS = [
    B({ id: 'just-one-more-chapter', name: 'Just One More Chapter Bundle', season: 'everyday', price: 99, images: four('book,coffee|cozy|book,tea|gift', 10), rating: 4.9, reviews: 312, badge: 'Bestseller',
      short: 'A slouchy sweatshirt, a big mug and a wrapped book you will not put down.',
      description: D('This is the one most people start with. A soft crew-neck sweatshirt, a 400ml ceramic mug and a bookmark, packed around a wrapped book picked for the genre you choose.', 'Tell us what you like to read and what you like to sip, and we do the rest. It is the kind of parcel that turns a quiet evening into a proper one.'),
      merch: ['Just One More Chapter sweatshirt', '400ml ceramic mug', 'Magnetic bookmark', 'Reading socks'], apparel: true, related: ['cosy-rainy-day', 'well-read-caffeinated', 'self-care-sunday'] }),
    B({ id: 'summer-reading-hammock', name: 'Summer Reading Hammock Bundle', season: 'summer', price: 89, images: four('book,flowers|reading|book|coffee,book', 20), rating: 4.8, reviews: 96, badge: 'New',
      short: 'Tote, tumbler and a sun-ready read for the backyard, beach or hammock.',
      description: D('Built for long, lazy summer afternoons. A canvas tote big enough for your book and a towel, an insulated tumbler that keeps your iced drink cold, and a sunny bookmark.', 'Pop it in the bag, find some shade and settle in.'),
      merch: ['Canvas book tote', 'Insulated 500ml tumbler', 'Sunny bookmark', 'Book light'], related: ['beach-read-iced-latte', 'book-club-besties', 'just-one-more-chapter'] }),
    B({ id: 'christmas-bookworm', name: 'Christmas Bookworm Bundle', season: 'christmas', price: 109, images: four('candle,book|cozy|gift|chocolate,cozy', 30), rating: 4.9, reviews: 187, badge: 'Christmas',
      short: 'A festive tee, a Christmas candle and a wrapped book for the reader in your life.',
      description: D('For the person who would rather be reading by the tree. A soft festive tee, a little soy candle that smells like gingerbread and pine, and a mug for the Christmas morning cuppa.', 'It arrives wrapped and ready to go under the tree.'),
      merch: ['Christmas bookworm tee', 'Gingerbread soy candle', 'Festive mug', 'Bookmark set'], apparel: true, related: ['christmas-eve-reading', 'cosy-rainy-day', 'self-care-sunday'] }),
    B({ id: 'beach-read-iced-latte', name: 'Beach Read & Iced Latte Bundle', season: 'summer', price: 79.95, compareAt: 94.95, images: four('coffee,book|latte|book|coffee', 40), rating: 4.8, reviews: 74, badge: 'Sale',
      short: 'A tall reusable cup, a beach tote and a paperback made for the sand.',
      description: D('Iced coffee in one hand, a book in the other. This bundle has a reusable iced-coffee cup with a straw, a light tote and a sandy-proof bookmark.', 'Pick a cold-friendly drink and a page-turner, and your next beach day is sorted.'),
      merch: ['Reusable iced-coffee cup with straw', 'Beach tote', 'Bookmark'], related: ['summer-reading-hammock', 'well-read-caffeinated', 'book-club-besties'] }),
    B({ id: 'cosy-rainy-day', name: 'Cosy Rainy Day Bundle', season: 'everyday', price: 94.95, images: four('cozy|candle|tea,book|book', 50), rating: 4.9, reviews: 121,
      short: 'Fuzzy socks, a soy candle and a mug for when the weather says stay in.',
      description: D('Rain on the roof and nowhere to be. Fuzzy bed socks, a soy candle that smells like rain and cedar, and a mug that holds a lot of tea.', 'Add a wrapped book and you have the whole afternoon planned.'),
      merch: ['Fuzzy reading socks', 'Rain and cedar soy candle', 'Ceramic mug', 'Bookmark'], apparel: true, related: ['just-one-more-chapter', 'self-care-sunday', 'christmas-bookworm'] }),
    B({ id: 'romance-era', name: 'Romance Era Bundle', season: 'summer', price: 99.95, images: four('book,flowers|book|candle|reading', 60), rating: 4.9, reviews: 88, badge: 'Bestseller',
      short: 'A swoony tee, a rose candle and a wrapped romance. Spice level is yours to pick.',
      description: D('For anyone currently in their romance era. A soft slogan tee, a rose and vanilla candle and a set of floral bookmarks to keep your place in the good bits.', 'Choose your spice level, from none at all to very spicy, and we match the book.'),
      merch: ['Romance Era tee', 'Rose and vanilla soy candle', 'Floral bookmark set', 'Mini annotation tabs'], apparel: true, related: ['midnight-mystery', 'fairy-tale-forest', 'self-care-sunday'] }),
    B({ id: 'midnight-mystery', name: 'Midnight Mystery Bundle', season: 'everyday', price: 84.95, images: four('book,reading|book|cozy|candle', 70), rating: 4.7, reviews: 52,
      short: 'A moody candle, a torch-style book light and a twisty wrapped read.',
      description: D('Who did it? You will want to stay up and find out. A dark amber candle, a clip-on book light and magnetic bookmarks for the late-night sleuthing.', 'Pick mystery, thriller or true crime and we will choose something that keeps you guessing.'),
      merch: ['Dark amber soy candle', 'Clip-on book light', 'Magnetic bookmarks', 'Sticky annotation set'], related: ['romance-era', 'well-read-caffeinated', 'cosy-rainy-day'] }),
    B({ id: 'fairy-tale-forest', name: 'Fairy Tale Forest Bundle', season: 'everyday', price: 92, images: four('book,cozy|tea|candle|reading', 80), rating: 4.9, reviews: 61,
      short: 'A woodland candle, enamel pin and tea-ready mug for fantasy and romantasy fans.',
      description: D('Dragons, fae and forests you wish you could walk into. A pine and moss candle, an enamel pin for your bag and a mug with a little woodland scene.', 'Choose fantasy or romantasy and a drink to sip while you vanish into another world.'),
      merch: ['Pine and moss soy candle', 'Enamel pin', 'Woodland mug', 'Bookmark'], related: ['romance-era', 'midnight-mystery', 'book-club-besties'] }),
    B({ id: 'book-club-besties', name: 'Book Club Besties Bundle', season: 'christmas', price: 119, images: four('gift,book|book|flowers|coffee,book', 90), rating: 4.8, reviews: 109,
      short: 'A set of bookish goodies made for sharing, plus a wrapped book to swap.',
      description: D('Made for the group chat that is mostly about books. Matching tote bags, discussion-question cards and bookmarks, so the next book club night has a bit of ceremony.', 'Grab one for your best friend, or send it as a gift and read together.'),
      merch: ['Matching book tote', 'Discussion question cards', 'Bookmark set', 'Mug'], related: ['summer-reading-hammock', 'just-one-more-chapter', 'fairy-tale-forest'] }),
    B({ id: 'self-care-sunday', name: 'Self-Care Sunday Bundle', season: 'christmas', price: 104.95, images: four('candle|cozy|tea|book,cozy', 100), rating: 4.9, reviews: 64,
      short: 'A sweatshirt, a lavender candle and a slow read for a proper day off.',
      description: D('Phone off, candle on. A cosy sweatshirt, a lavender soy candle and a face mask for the part of the weekend that is only about you.', 'We pair it with a gentle book and the drink of your choice.'),
      merch: ['Self-care Sunday sweatshirt', 'Lavender soy candle', 'Sheet face mask', 'Bookmark'], apparel: true, related: ['cosy-rainy-day', 'just-one-more-chapter', 'christmas-bookworm'] }),
    B({ id: 'christmas-eve-reading', name: 'Christmas Eve Reading Bundle', season: 'christmas', price: 89, compareAt: 104, images: four('candle,book|chocolate,cozy|gift|cozy', 110), rating: 4.8, reviews: 91, badge: 'Sale',
      short: 'Candle, mug and a wrapped read for the quiet hour on Christmas Eve.',
      description: D('Once the presents are wrapped and the house goes quiet, there is a nice hour to yourself. A little pine candle, a Christmas mug and a ribbon-tied bookmark for it.', 'Pop it under the tree early, or keep it for yourself.'),
      merch: ['Pine and fig soy candle', 'Christmas mug', 'Ribbon bookmark', 'Mini hot chocolate sachet'], related: ['christmas-bookworm', 'cosy-rainy-day', 'self-care-sunday'] }),
    B({ id: 'well-read-caffeinated', name: 'Well Read & Caffeinated Bundle', season: 'summer', price: 74.95, images: four('coffee,book|coffee|book|latte', 120), rating: 4.9, reviews: 38,
      short: 'A big mug, coffee-scented candle and bookmarks for the coffee-first reader.',
      description: D('Coffee first, then chapter one. A tall mug, a roasted coffee soy candle and a pack of bookmarks, with a wrapped book and a drink picked by you.', 'A small, good gift for anyone who reads with a cup in hand.'),
      merch: ['Tall ceramic mug', 'Roasted coffee soy candle', 'Bookmark pack'], related: ['just-one-more-chapter', 'beach-read-iced-latte', 'midnight-mystery'] })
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

    announcement: 'Every bundle can be a one-off gift or a 3, 6 or 12 month subscription',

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
        saving: 'Save A$5 every box', freeShipping: false, payInThree: false, afterpay: false, badge: 'Flexible',
        blurb: 'A new box every month. Skip, pause or cancel anytime.' },
      { id: '3mo', name: '3 Months', months: 3, type: 'prepaid', price: 159, perMonth: 53,
        saving: 'Save A$20.85', freeShipping: false, payInThree: true, afterpay: true, badge: '',
        blurb: 'Three months of cosy, prepaid and beautifully simple.' },
      { id: '6mo', name: '6 Months', months: 6, type: 'prepaid', price: 299, perMonth: 49.83,
        saving: 'Save A$60.70', freeShipping: false, payInThree: true, afterpay: true, badge: 'Most loved',
        blurb: 'Our readers’ favourite. Half a year of slow evenings.' },
      { id: '12mo', name: '12 Months', months: 12, type: 'prepaid', price: 569, perMonth: 47.42,
        saving: 'Save A$150.40', freeShipping: false, payInThree: true, afterpay: true, badge: 'Best value',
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
      { id: 'bookish', name: 'Bookish Bundles', image: img(900, 900, 'book,flowers', 1), blurb: 'Themed gift bundles with merch, a wrapped Blind Date with a Book and your choice of drink. Buy one-time or subscribe for 3, 6 or 12 months.' }
    ],

    seasons: [
      { id: 'christmas', name: 'Christmas' },
      { id: 'summer', name: 'Summer Reads' },
      { id: 'everyday', name: 'Everyday Favourites' }
    ],

    subscription: { options: [{ id: '3mo', months: 3, save: 0.05, label: '3 months' }, { id: '6mo', months: 6, save: 0.10, label: '6 months' }, { id: '12mo', months: 12, save: 0.15, label: '12 months' }], freeShipping: false, payInThree: true, note: 'A new book and drink each month in this bundle\u2019s style. Postage applies to every box. Skip or cancel before the 20th.' },

    optionSets: {
      style: { label: 'Choose your book style', short: 'Book style', values: [
        { id: 'romance', label: 'Romance', emoji: '💖' }, { id: 'dark-romance', label: 'Dark Romance', emoji: '🖤' },
        { id: 'romantasy', label: 'Fantasy & Romantasy', emoji: '🐉' }, { id: 'mystery', label: 'Mystery / Thriller', emoji: '🔎' },
        { id: 'cozy', label: 'Cozy & Feel-good', emoji: '🧸' }, { id: 'fiction', label: 'Fiction', emoji: '📖' },
        { id: 'historical', label: 'Historical', emoji: '🏰' }, { id: 'surprise', label: 'Surprise me', emoji: '🎁' }] },
      genre: { label: 'Book genre', short: 'Book genre', required: true, values: [
        { id: 'romance', label: 'Romance' }, { id: 'dark-romance', label: 'Dark Romance' }, { id: 'romantasy', label: 'Fantasy & Romantasy' },
        { id: 'mystery', label: 'Mystery / Thriller' }, { id: 'cozy', label: 'Cosy & Feel-good' }, { id: 'fiction', label: 'Fiction' },
        { id: 'historical', label: 'Historical' }, { id: 'horror', label: 'Horror' }, { id: 'non-fiction', label: 'Non-fiction' },
        { id: 'personal-development', label: 'Personal Development' }, { id: 'true-crime', label: 'True Crime' }, { id: 'surprise', label: 'Surprise me' }] },
      drink: { label: 'Your cosy drink', short: 'Drink', required: true, values: [
        { id: 'hot-choc', label: 'Hot Chocolate' }, { id: 'black-coffee', label: 'Black Coffee' },
        { id: 'flavoured-coffee', label: 'Flavoured Coffee' }, { id: 'tea', label: 'Tea' },
        { id: 'surprise', label: 'Surprise me' }] },
      size: { label: 'Size', short: 'Size', values: ['S', 'M', 'L', 'XL', '2XL', '3XL'].map(function (z) { return { id: z.toLowerCase(), label: z }; }) },
      addons: { label: 'Add-ons', short: 'Add-ons', values: [
        { id: 'annotation-kit', label: 'Annotation kit', price: 12 }, { id: 'candle', label: 'Soy candle', price: 14 },
        { id: 'gift-wrap', label: 'Gift wrap & note', price: 5, reveals: 'giftMessage' }] },
      coffeeFormat: { label: 'Coffee format', short: 'Coffee format', showIf: { drink: ['black-coffee', 'flavoured-coffee'] }, values: [
        { id: 'beans', label: 'Whole beans', emoji: '🫘' }, { id: 'ground', label: 'Ground', emoji: '☕' }, { id: 'pods', label: 'Pods', emoji: '💊' }] },
      spice: { label: 'Spice level 🌶️', short: 'Spice level', note: 'Romance books only', showIf: { genre: ['romance', 'dark-romance', 'romantasy'], style: ['romance', 'dark-romance', 'romantasy'] }, values: [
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
      { name: 'Jess M.', place: 'Fitzroy, VIC', rating: 5, date: '2026-11-14', productId: 'just-one-more-chapter', text: 'Picked romance and tea. The Just One More Chapter Bundle was wrapped so prettily and the sweatshirt is already my favourite.' },
      { name: 'Mia T.', place: 'Newtown, NSW', rating: 5, date: '2026-11-02', productId: 'christmas-bookworm', text: 'Gifted the Christmas Bookworm Bundle to my sister and she loved it. Arrived in three days.' },
      { name: 'Sophie N.', place: 'New Farm, QLD', rating: 5, date: '2026-10-21', productId: 'beach-read-iced-latte', text: 'The Beach Read & Iced Latte Bundle came to Bribie with me. That cup keeps drinks cold for hours.' },
      { name: 'Ella H.', place: 'Subiaco, WA', rating: 4, date: '2026-10-11', productId: 'cosy-rainy-day', text: 'Cosy Rainy Day Bundle lived up to its name. Candle smells amazing and the socks are so soft.' },
      { name: 'Chloe W.', place: 'Glenelg, SA', rating: 5, date: '2026-09-30', productId: 'romance-era', text: 'Very spicy, very good, and the 18+ check was clear at checkout. Romance Era Bundle is a keeper.' },
      { name: 'Hannah B.', place: 'Sandy Bay, TAS', rating: 5, date: '2026-09-19', productId: 'fairy-tale-forest', text: 'Fairy Tale Forest Bundle with a romantasy pick and chai. Saving 10% on the 6 month subscription was a lovely bonus.' },
      { name: 'Olivia R.', place: 'Kingston, ACT', rating: 5, date: '2026-09-05', productId: 'self-care-sunday', text: 'Self-Care Sunday Bundle is exactly what it says. The sweatshirt feels premium for the price.' },
      { name: 'Grace L.', place: 'Darwin, NT', rating: 5, date: '2026-08-28', productId: 'midnight-mystery', text: 'Midnight Mystery Bundle got me through a whole thriller in two nights. The book light is brilliant.' }
    ],

    shipping: {
      /* Metro postcode ranges [from,to] (simplified demo rule) */
      metroRanges: [[2000, 2234], [2555, 2574], [2600, 2620], [3000, 3207], [3335, 3341], [4000, 4179], [5000, 5199], [6000, 6199], [7000, 7019], [800, 832]],
      rates: { standardMetro: 9.95, standardRegional: 12.95, express: 16.95 },
      freeOnPackages: false, /* VJ 2026-12-01: no free postage, ever */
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
      /* No free postage. A subscription posts one box a month, so postage is charged
         per box: rate x number of boxes (the longest prepaid plan in the cart). */
      boxes: function () {
        var n = 1;
        try { (window.Cart ? window.Cart.get() : []).forEach(function (i) {
          if (i.meta && i.meta.planType === 'prepaid') { var m = parseInt(i.meta.months || i.meta.purchase, 10) || 1; if (m > n) n = m; }
        }); } catch (e) {}
        return n;
      },
      perBox: function (postcode, method) {
        if (method === 'express') return this.rates.express;
        return this.zone(postcode) === 'metro' ? this.rates.standardMetro : this.rates.standardRegional;
      },
      cost: function (postcode, method) {
        return Math.round(this.perBox(postcode, method) * this.boxes() * 100) / 100;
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
      { cat: 'Bundles', q: 'What is in a bundle?', a: 'Every Bookish Bundle has a few themed merch items (like a mug, tee, candle or bookmark), a Blind Date with a Book wrapped in your chosen genre, and a drink of your choice.' },
      { cat: 'Bundles', q: 'Can I choose the book?', a: 'You choose the genre, from Romance to True Crime, and we pick the book and wrap it so the title stays a secret. Not sure? Choose Surprise me and we will pick something we think you will love.' },
      { cat: 'Bundles', q: 'What if I have already read it?', a: 'Tell us in the notes at checkout or email us the books you have read, and we will avoid them. If one slips through, contact us and we will swap it.' },
      { cat: 'Bundles', q: 'Can I buy a bundle as a gift?', a: 'Yes. Add gift wrap and a note for A$5 and we will include your message.' },
      { cat: 'Subscriptions', q: 'Can I get a bundle as a one-time purchase or a subscription?', a: 'Both. Every bundle can be a one-off gift, or a subscription for 3, 6 or 12 months. Subscribe for 3 months to save 5%, 6 months to save 10%, or 12 months to save 15%. Postage applies to every box.' },
      { cat: 'Subscriptions', q: 'How does a subscription work?', a: 'You get the same bundle style each month with a new book and fresh drink. You can pay in 3 at checkout.' },
      { cat: 'Subscriptions', q: 'Can I skip or cancel?', a: 'Yes. Skip or cancel from your account before the 20th and it applies to the next month\u2019s box.' },
      { cat: 'Payments', q: 'What payment methods do you accept?', a: 'Card, Apple Pay, Google Pay, PayPal, Afterpay and Zip. Pay in 3 is available on subscriptions.' },
      { cat: 'Payments', q: 'Are prices GST inclusive?', a: 'Yes, all prices are in AUD and include GST.' },
      { cat: 'Shipping', q: 'How much is shipping?', a: 'Postage is A$9.95 metro or A$12.95 regional per box, on one-time bundles and on every subscription box with Australia Post Standard, or A$16.95 Express.' },
      { cat: 'Shipping', q: 'How long does delivery take?', a: 'Metro areas usually 2 to 5 business days, regional 4 to 8 business days after dispatch.' },
      { cat: 'Shipping', q: 'Do you ship outside Australia?', a: 'Not yet. We currently ship Australia-wide only.' },
      { cat: 'Products', q: 'Are the spicy books suitable for everyone?', a: 'No. Very spicy books contain adult content and are for customers 18 and over only.' }
    ],

    testimonials: [
      { name: 'Jess', place: 'Fitzroy, VIC', text: 'My favourite night of the month. The Just One More Chapter Bundle feels like a hug and I have found three new favourite authors.', rating: 5, image: img(200, 200, 'flowers', 91) },
      { name: 'Mia', place: 'Newtown, NSW', text: 'Gifted the Christmas Bookworm Bundle to my sister and she cried happy tears. The packaging is gorgeous.', rating: 5, image: img(200, 200, 'tea', 92) },
      { name: 'Sophie', place: 'New Farm, QLD', text: 'The Caramel Kiss coffee with a slow burn romance is a perfect Sunday.', rating: 5, image: img(200, 200, 'coffee', 93) },
      { name: 'Ella', place: 'Subiaco, WA', text: 'I put my phone in another room and read for two hours. Exactly what I needed.', rating: 5, image: img(200, 200, 'book', 94) },
      { name: 'Chloe', place: 'Glenelg, SA', text: 'Surprise me has not missed once. Every book has been a keeper.', rating: 5, image: img(200, 200, 'candle', 95) },
      { name: 'Hannah', place: 'Sandy Bay, TAS', text: 'Great value on the 6 month subscription, and every box has turned up to Tassie right on time.', rating: 5, image: img(200, 200, 'cozy', 96) }
    ],

    instagram: [
      img(500, 500, 'book,coffee', 101), img(500, 500, 'candle', 102), img(500, 500, 'tea,flowers', 103),
      img(500, 500, 'cozy,reading', 104), img(500, 500, 'book,tea', 105), img(500, 500, 'coffee,cozy', 106)
    ]
  };

  /* ---- Demo subscribers (25 rows) for admin-packing.html ---- */
  var names = ['Jessica Moore', 'Mia Thompson', 'Sophie Nguyen', 'Ella Harris', 'Chloe Wilson', 'Hannah Brown', 'Olivia Taylor', 'Grace Martin', 'Ruby Clarke', 'Isla Walker', 'Zoe Hall', 'Lily Young', 'Amelia King', 'Charlotte Scott', 'Emily Green', 'Matilda Adams', 'Evie Baker', 'Georgia Wright', 'Harper Lewis', 'Poppy Hill', 'Sienna Cooper', 'Freya Ward', 'Tessa Bell', 'Nina Reid', 'Holly Murray'];
  var states = ['NSW', 'VIC', 'QLD', 'WA', 'SA', 'TAS', 'ACT', 'NSW', 'VIC', 'QLD'];
  var planIds = ['3mo', '6mo', '12mo', '6mo', '3mo', '12mo', '6mo', '3mo'];
  var productIds = PRODUCTS.map(function (p) { return p.id; });
  var genreIds = ['romance', 'dark-romance', 'romantasy', 'mystery', 'cozy', 'fiction', 'surprise', 'romance', 'true-crime', 'historical'];
  var drinkIds = ['tea', 'flavoured-coffee', 'hot-choc', 'black-coffee', 'surprise'];
  var extraSets = [[], ['candle'], ['annotation-kit', 'candle'], ['gift-wrap'], [], ['annotation-kit'], ['candle', 'gift-wrap']];
  var subs = [];
  names.forEach(function (n, i) {
    var plan = SITE.plans.filter(function (p) { return p.id === planIds[i % planIds.length]; })[0];
    var total = plan.months;
    var drink = { id: drinkIds[(i * 3) % drinkIds.length] }; drink.type = (drink.id === 'black-coffee' || drink.id === 'flavoured-coffee') ? 'coffee' : drink.id;
    subs.push({
      id: 'SUB-' + (1001 + i),
      name: n,
      email: n.toLowerCase().replace(/[^a-z]+/g, '.') + '@example.com',
      state: states[i % states.length],
      productId: productIds[i % productIds.length],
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

/* Generated product photos (AI, assets/img/products). Each bundle: its own photo,
   then its season tile and the all-bundles tile for the gallery. */
(function () {
  var S = window.SITE; if (!S || !S.products) return;
  var base = (S.img(1, 1, 'book', 1).indexOf('../../') === 0) ? '../../assets/img/' : 'assets/img/';
  S.products.forEach(function (p) {
    var own = base + 'products/' + p.id + '.jpg';
    p.images = [own, base + 'products/tile-' + (p.season || 'all') + '.jpg', base + 'products/tile-all.jpg'];
  });
  S.instagram = S.products.slice(0, 6).map(function (p) { return p.images[0]; });
})();
