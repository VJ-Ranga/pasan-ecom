/* =========================================================================
   Chapter & Cup — central site data (PLACEHOLDER brand, waiting on client)
   window.SITE drives every page. Only the base agent edits this file.
   Prices AUD, GST inclusive.
   Helper: SITE.img(w,h,keywords,lock) -> local CC0 stock photo
   (assets/img/stock, credits in CREDITS.txt). Swap for client photos later.
   ========================================================================= */
(function () {
  var POOLS = {chocolate:["chocolate-1","chocolate-2","chocolate-3","chocolate-4","chocolate-5","chocolate-6"],tea:["tea-1","tea-2","tea-3","tea-4","tea-5"],gift:["gift-4","gift-3","flowers-1"],flowers:["flowers-1","flowers-2","books-3"],candle:["candle-4","candle-5","candle-6"],reading:["reading-1","reading-2","bookshelf-3","bookshelf-4","books-1"],cozy:["cozy-1","candle-5","bookcoffee-1","candle-6","tea-2","candle-4"],coffee:["bookcoffee-2","bookcoffee-5","latte-1","latte-2","latte-3","latte-5","latte-6","beans-3","bookcoffee-1"],book:["books-1","books-3","books-4","books-5","bookcoffee-2","reading-1","bookshelf-3","bookshelf-4"]};
  var PRIORITY = ["chocolate","tea","gift","flowers","candle","reading","cozy","coffee","book"];
  var SYN = {cup:"coffee",latte:"coffee",beans:"coffee",blanket:"cozy",library:"book",books:"book",bookshelf:"reading",woman:"reading",box:"gift",present:"gift",rose:"flowers",bookmark:"book",treats:"chocolate",cookies:"chocolate",cake:"chocolate",sweets:"chocolate"};
  var img = function (w, h, kw, lock) {
    if (lock === 11) return 'assets/img/stock/cozy-1.jpg';
    var words = String(kw).toLowerCase().split(',').map(function (k) { return SYN[k] || k; });
    var pool = POOLS.book;
    for (var i = 0; i < PRIORITY.length; i++) {
      if (words.indexOf(PRIORITY[i]) !== -1) { pool = POOLS[PRIORITY[i]]; break; }
    }
    return 'assets/img/stock/' + pool[(Number(lock) || 0) % pool.length] + '.jpg';
  };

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

    products: [
      { id: 'cosy-romance', name: 'The Cosy Romance Bundle', price: 49.95, genre: 'romance', type: 'bundle', images: [img(900, 900, 'book,flowers', 61), img(900, 900, 'book,coffee', 62), img(900, 900, 'candle,book', 63)], description: 'A hand-picked romance paired with a vanilla latte blend and a candle for the perfect evening.', includes: ['1 romance paperback', '200g Vanilla Bean coffee', 'Mini soy candle', 'Bookmark'] },
      { id: 'after-dark', name: 'After Dark Spicy Set', price: 52.95, genre: 'spicy', type: 'bundle', images: [img(900, 900, 'book,candle', 64), img(900, 900, 'chocolate,cozy', 65), img(900, 900, 'book,tea', 66)], description: 'For adults only: a steamy read, velvety hot chocolate and a candle to set the mood.', includes: ['1 spicy romance paperback (18+)', 'Hot chocolate tin', 'Soy candle', 'Treat pack'] },
      { id: 'dragons-and-chai', name: 'Dragons & Chai Bundle', price: 54.95, genre: 'fantasy', type: 'bundle', images: [img(900, 900, 'book,tea', 67), img(900, 900, 'book,cozy', 68), img(900, 900, 'tea,book', 69)], description: 'A romantasy adventure with spiced chai to match its magic.', includes: ['1 romantasy paperback', 'Spiced Chai tin', 'Bookmark set'] },
      { id: 'whodunit-brew', name: 'Whodunit & Brew', price: 47.95, genre: 'mystery', type: 'bundle', images: [img(900, 900, 'book,coffee', 70), img(900, 900, 'book,reading', 71), img(900, 900, 'coffee,cozy', 72)], description: 'A twisty thriller and bold single origin coffee for late-night sleuthing.', includes: ['1 mystery or thriller paperback', '200g Single Origin coffee', 'Bookmark'] },
      { id: 'sunday-soft', name: 'Soft Sunday Bundle', price: 46.95, genre: 'cozy', type: 'bundle', images: [img(900, 900, 'cozy,book', 73), img(900, 900, 'tea,cozy', 74), img(900, 900, 'candle,cozy', 75)], description: 'A gentle feel-good story with chamomile tea and a cosy candle.', includes: ['1 feel-good paperback', 'Chamomile tea tin', 'Mini candle'] },
      { id: 'quiet-pages', name: 'Quiet Pages Bundle', price: 49.95, genre: 'literary', type: 'bundle', images: [img(900, 900, 'book,reading', 76), img(900, 900, 'tea,book', 77), img(900, 900, 'book,flowers', 78)], description: 'A beautifully written novel paired with Earl Grey Crème.', includes: ['1 literary fiction paperback', 'Earl Grey Crème tin', 'Bookmark set'] },
      { id: 'surprise-box', name: 'The Surprise Box', price: 59.95, genre: 'surprise', type: 'box', images: [img(900, 900, 'gift,book', 79), img(900, 900, 'coffee,gift', 80), img(900, 900, 'book,cozy', 81)], description: 'Our signature box where we choose both the book and the brew.', includes: ['1 surprise paperback', '1 surprise drink', 'Treat', 'Bookmark'] },
      { id: 'candle-trio', name: 'Reading Candle Trio', price: 36.95, genre: 'surprise', type: 'extra', images: [img(900, 900, 'candle', 82), img(900, 900, 'candle,book', 83)], description: 'Three mini soy candles with notes of vanilla, rose and fresh linen.', includes: ['3 mini soy candles', 'Gift box'] },
      { id: 'tea-sampler', name: 'Tea Lover’s Sampler', price: 29.95, genre: 'surprise', type: 'extra', images: [img(900, 900, 'tea', 84), img(900, 900, 'tea,flowers', 85)], description: 'Four small tins: Chai, Earl Grey Crème, Strawberry Rose and Chamomile.', includes: ['4 sampler tins', 'Tasting card'] },
      { id: 'coffee-trio', name: 'Coffee Flight Trio', price: 34.95, genre: 'surprise', type: 'extra', images: [img(900, 900, 'coffee,beans', 86), img(900, 900, 'coffee', 87)], description: 'Vanilla Bean, Caramel Kiss and Hazelnut Praline in 100g bags.', includes: ['3 x 100g coffee bags', 'Flavour notes card'] }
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
