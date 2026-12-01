# SPEC v2 — Shop-first rebuild (replaces SPEC.md layout decisions; design tokens/buttons/fonts in SPEC.md still apply)

Client feedback: site must work like the reference Shopify stores (gigiandco.co.uk, bookish-bundles.com, lailamandco.myshopify.com):
**Homepage = product-led store → click product → single product page → choose options (book style, drink, spice, extras) → choose One-time OR Subscription → Add to cart → cart → checkout.**
No separate "builder wizard" in the main journey.

## Reference patterns to copy (layout only, not their content/brand)
- Pink announcement bar (rotating 2–3 messages with < > arrows).
- Header: search icon left, **logo centred**, account + cart icons right; below it a centred **collection nav row** (some with dropdowns). Sticky, white. On mobile: hamburger left, logo centre, cart right.
- Hero: full-width **image banner slideshow** (2–3 slides, headline + button, dots/arrows, autoplay pause button).
- Short centred promo text block (e.g. "Free shipping on all subscription boxes Australia-wide · Pay in 4 with Afterpay").
- Repeated **collection rows**: section title (e.g. "Book & Brew Boxes ☕📚"), 4 product cards, "View all" button. Alternate white / soft-pink section backgrounds.
- **Product card**: square/portrait image (second image on hover), badge (Sale / Sold out / New / Most loved), title with emoji, star rating + count, "From A$xx", compare-at strike price when on sale, quick "Choose options" button.
- **Product page**: left gallery (main image + thumbnail row, arrows); right column: title (emoji), stars, price (+ compare-at), "Shipping calculated at checkout", Afterpay line "or 4 interest-free payments of A$x with Afterpay" (+ Zip), then **option groups as pill buttons** (rounded pills, selected = filled pink), then **Purchase options** box, qty stepper, big Add to cart + secondary "Buy it now", subscription consent small text, then emoji-rich description, "What's inside 🎁", accordions (Shipping, Subscription info, FAQ), reviews block (avg + list), "You may also like" row.
- Collection page: banner title, filter chips + sort, product grid, product count.
- Emoji used in product names/section titles (cute, girly) — like the references.
- Rewards-style floating pill bottom-left is NOT needed; WhatsApp float bottom-right stays.

## Data schema (assets/data.js — only Agent A edits)
Keep existing SITE fields (brand, faq, testimonials, shipping helpers, img helper, subscribers, promos, genres, drinks…). Add/replace:

```js
SITE.collections = [ {id:'book-brew', name:'Book & Brew Boxes', emoji:'☕📚', image, blurb},
  {id:'blind-date', name:'Blind Date with a Book', emoji:'💌'}, {id:'bundles', name:'Bookish Bundles', emoji:'🎀'},
  {id:'subscriptions', name:'Subscription Club', emoji:'🔁'}, {id:'coffee-tea', name:'Coffee & Tea', emoji:'🍵'},
  {id:'accessories', name:'Bookish Goodies', emoji:'🕯️'}, {id:'gift-cards', name:'Gift Cards', emoji:'🎁'} ];

SITE.optionSets = {   // reusable option groups
  style:  {label:'Choose your book style', values:[{id:'romance',label:'Romance',emoji:'💖'}, {id:'dark-romance',label:'Dark Romance',emoji:'🖤'}, {id:'romantasy',label:'Fantasy & Romantasy',emoji:'🐉'}, {id:'mystery',label:'Mystery / Thriller',emoji:'🔎'}, {id:'cozy',label:'Cozy & Feel-good',emoji:'🧸'}, {id:'fiction',label:'Fiction',emoji:'📖'}, {id:'historical',label:'Historical',emoji:'🏰'}, {id:'surprise',label:'Surprise me',emoji:'🎁'}]},
  drink:  {label:'Your cozy drink', values:[{id:'hot-choc',label:'Hot Chocolate',emoji:'🍫'}, {id:'black-coffee',label:'Black Coffee',emoji:'☕'}, {id:'flavoured-coffee',label:'Flavoured Coffee',emoji:'☕✨'}, {id:'tea',label:'Tea',emoji:'🍵'}, {id:'surprise',label:'Surprise me',emoji:'🎁'}]},
  coffeeFormat: {label:'Coffee format', showIf:{drink:['black-coffee','flavoured-coffee']}, values:[beans, ground, pods]},
  spice:  {label:'Spice level 🌶️', note:'Romance books only', showIf:{style:['romance','dark-romance','romantasy']}, values:[{id:'none',label:'No spice',emoji:''}, {id:'spicy',label:'Spicy',emoji:'🌶️'}, {id:'very-spicy',label:'Very spicy (18+)',emoji:'🌶️🌶️', ageRestricted:true}]},
  wrap:   {label:'Wrapping colour', values:[blush pink, lavender, kraft & twine, black & gold]},
};

product = { id, name /* with emoji */, collection, price, compareAt|null, images:[4 urls], rating, reviews, badge|null,
  soldOut:false, short, description /* emoji-rich paragraphs, HTML ok */, inside:[ 'emoji item', ... ],
  options:['style','drink','coffeeFormat','spice'] /* keys into optionSets, rendered in this order */,
  extras:[ {id:'candle', label:'Soy candle', price:14}, ... ] /* optional checkbox add-ons */,
  subscription: null | { rolling:{discountPct:10, label:'Subscribe & save 10% — monthly, cancel anytime'},
                         prepaid:[{id:'3mo',months:3,price:159},{id:'6mo',months:6,price:299},{id:'12mo',months:12,price:569}] },
  payInThree: true|false /* prepaid only */, related:[ids] }
```
Products (~14, AUD): flagship **"Book & Brew Box ☕📚"** A$59.95 (style, drink, coffeeFormat, spice; extras; subscription rolling + 3/6/12 prepaid) · "Blind Date with a Book 💌" A$29 (style, wrap; subscription rolling) · "Spicy After Dark Box 🌶️🖤" A$64.95 (18+, drink, coffeeFormat; subscription) · "Tea Time & Tales 🍵" A$54.95 (style, tea flavour optional) · "Cozy Night In Bundle 🧸" A$79 · "Romantasy Reader Bundle 🐉" A$74 · "Pink Bookish Bundle 💗" A$65 (edition Linen/Velvet) · "Lavender Bookish Bundle 💜" A$65 · "Coffee Lover's Book Box ☕" A$62 · "Mystery Bookish Bundle ✨" A$49 (compareAt 59) · goodies: "Book Lover Soy Candle 🕯️" A$24, "Magnetic Bookmark Set 🔖" A$12, "Reading Journal 📓" A$28, "'Just One More Chapter' Mug ☕" A$22 · "Digital Gift Card 🎁" (amount option 25/50/100/150).

## Cart item contract (Agent A writes, all cart/checkout read)
`{ id: productId+'|'+hash(options+purchase), kind:'product', productId, name, price /* per unit, final */, qty, image,
   meta:{ options:{style:'romance', drink:'tea', ...} /* ids */, optionLabels:{'Book style':'💖 Romance', ...},
          extras:[ids], purchase:'one-time'|'rolling'|'3mo'|'6mo'|'12mo', purchaseLabel, planType:'one-off'|'rolling'|'prepaid',
          payInThree:bool, ageRestricted:bool } }`
`Cart.hasPackage()` must be true for rolling/prepaid (main.js already checks meta.planType !== 'one-off' — keep planType set).
Checkout: 18+ checkbox when any item meta.ageRestricted; hide Afterpay/Zip if any rolling item; Pay in 3 only when an item has payInThree.

## Pages
- index.html — rebuilt to the reference pattern (Agent B).
- shop.html → becomes the collection page `shop.html?c=<collectionId>` (all products when no c) (Agent B).
- product.html?id= — rebuilt option engine + purchase options (Agent A).
- cart.html / checkout.html — adapt to new cart contract (Agent A).
- build-your-box.html — becomes a redirect to product.html?id=book-brew-box (Agent A).
- subscriptions.html — keep, but its CTAs link to product.html?id=book-brew-box (Agent B).
- Header/nav in main.js + style.css restyle to reference layout (Agent B). Nav: Home · Book & Brew Boxes · Blind Date 💌 · Bookish Bundles · Subscription Club 🔁 (dropdown: How it works, Plans) · Goodies (dropdown: Coffee & Tea, Bookish Goodies, Gift Cards) · About · FAQ · Contact.
