> **Rule (VJ, 2026-12-01): NO free postage anywhere.** Postage is charged on one-time orders and on every subscription box (rate × boxes).

# Business model fix: ALL demos (A Due Date, C Spines, D Bookshop, E Storybook)

VJ's correction: "you mixed up the subscription thing."
The real shop (like gigiandco.co.uk/collections/bookish-collection) sells **one kind of product: Bookish Bundles**. Each bundle is a themed gift box:
- some merch (mug or tumbler, sweatshirt or tee, bookmark, candle, tote…)
- a **Blind Date with a Book** chosen by genre
- a **drink** chosen by the customer

**There is no separate subscription product, no "Book & Brew Box", and no subscriptions page.** Any bundle can be bought **one-time** or as a **subscription** for **3, 6 or 12 months**: the same bundle style arrives each month with a new book and fresh drink.

## Product page options, per bundle (in this order)
1. **Book genre** (required, pills):
   - Romance
   - Dark Romance
   - Fantasy & Romantasy
   - Mystery / Thriller
   - Cosy & Feel-good
   - Fiction
   - Historical
   - Horror
   - Non-fiction
   - Personal Development
   - True Crime
   - **Surprise me**
2. **Your cosy drink** (required, pills):
   - Hot Chocolate
   - Black Coffee
   - Flavoured Coffee
   - Tea
   - **Surprise me**
3. **Spice level** (only when the genre is Romance, Dark Romance or Fantasy & Romantasy): No spice / Spicy / Very spicy (18+, flags `ageRestricted`).
4. **Size** (required only for bundles that include apparel): S, M, L, XL, 2XL, 3XL.
5. Optional add-ons (checkboxes):
   - Annotation kit +A$12
   - Soy candle +A$14
   - Gift wrap & note +A$5, which reveals a gift message field
6. **How would you like it?**
   - **One-time purchase**: price, plus postage from A$9.95.
   - **Subscribe & save**: reveals a **dropdown** with:
     - "3 months: save 5%"
     - "6 months: save 10%"
     - "12 months: save 15%"
   - With a subscription:
     - per-box price = bundle price × (1 − discount)
     - total = per-box price × months (+ add-ons × months)
     -
     - "Pay in 3 available at checkout"
     - copy: "A new book and drink each month in this bundle's style. Skip or cancel before the 20th."
7. Live total → Add to cart (+ Buy now). Required errors inline.

## Shared data (`demo/assets/data.js`)
- `SITE.products` = **12 Bookish Bundles only**.
- Australian seasons: it's December, so summer and Christmas.
- Fields: `id, name (no emoji), collection: 'bookish', season ('christmas'|'summer'|'everyday'), price (A$69–A$119), compareAt|null, images[4], rating, reviews, badge|null, short, description (warm, specific), includes[] (merch items + "Blind Date with a Book, wrapped" + "Your choice of drink"), apparel: true|false, related[]`.
- `SITE.optionSets` gains `genre`, `drink`, `spice`, `size`, `addons`.
- `SITE.subscription = { options:[{id:'3mo',months:3,save:0.05,label:'3 months'},{id:'6mo',months:6,save:0.10,label:'6 months'},{id:'12mo',months:12,save:0.15,label:'12 months'}], freeShipping:true, payInThree:true, note:'A new book and drink each month in this bundle’s style. Skip or cancel before the 20th.' }`.
- `SITE.collections` = `[{id:'bookish', name:'Bookish Bundles'}]`, plus season filters: Christmas, Summer Reads, Everyday Favourites.
- Keep the other SITE fields so nothing crashes (faq, brand, shipping, promos, reviews, testimonials, img helper…). Update the FAQ to explain one-time vs subscription on any bundle. Remove or ignore old plan and box products.

## Cart item contract (unchanged shape)
```
{ id, kind:'product', productId, name, price /* final per line */, qty, image,
  meta:{ options:{genre,drink,spice?,size?}, optionLabels:{'Book genre':'Romance','Drink':'Tea',...},
         extras:[...], purchase:'one-time'|'3mo'|'6mo'|'12mo', purchaseLabel:'One-time'|'Subscription · 6 months',
         planType:'one-off'|'prepaid', payInThree:bool (true for subscriptions), ageRestricted:bool } }
```
- when any item has `planType === 'prepaid'`.
- Checkout:
  - Pay in 3 only shows when an item has `payInThree`.
  - The 18+ checkbox shows when an item has `ageRestricted`.
  - There is no "rolling monthly" any more.

## Site-wide changes in every demo
- **Nav:** Home · Shop (all bundles; dropdown or chips for Christmas / Summer Reads / Everyday) · How it works · About · FAQ · Contact · Sign in · Cart. **Remove "Subscriptions" and "Book & Brew Box"** from nav, footer and homepage links. Delete or redirect each demo's `subscriptions.html` to its `shop.html` (a meta refresh is fine).
- **Homepage:**
  - Show the bundles (not "build your box").
  - The primary CTA is "Shop bundles".
  - Explain once, plainly: "Every bundle can be a one-off gift or a 3, 6 or 12 month subscription."
  - Replace any "Book & Brew Box" / "Build your box" wording.
- **Shop page:** all 12 bundles, with season filters and sort.
- **Account page:** the dashboard shows an active subscription as "Just One More Chapter Bundle · 6 months · box 2 of 6 · Romance · Tea".
- Old product ids like `book-brew-box` must not be linked anywhere. If someone lands on `product.html?id=book-brew-box`, show the first bundle.
