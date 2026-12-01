> **Rule (VJ, 2026-12-01): NO free postage anywhere.** Postage is charged on one-time orders and on every subscription box (rate × boxes).

# Round 3 fix spec: all three designs (A Due Date, B Margins, C Spines)

VJ: "the starting UI is really good, but something is missing in every section." An outsider review (first-time, non-techy shopper on her phone from an Instagram ad) found the problems below. **Keep each design's look and signature.** Fix the clarity and the e-commerce flow. Still follow ANTI-SLOP.md and BRIEFS.md.

## 1. Product page: STANDARD e-commerce structure (VJ's decision, same order in all 3)
Desktop: 2 columns. **Left = gallery** (sticky on desktop): main image plus 3–4 thumbnails, swipeable on mobile. Use the product's `images` from data.js (stock photos for now). Do **not** show the caption "stock photo, real one soon". C may keep its 3D book as one gallery slide or as a small toggle, but real photos come first.
**Right column, top to bottom:**
1. Breadcrumb (small), title, stars + review count (links to the reviews section).
2. Price ("A$59.95"), plus one plain line: what you get and when it posts. Example: "One book chosen for you plus a hot drink and a small treat. Order by Sun 20 Dec, posts Mon 28 Dec."
3. **Variants (required, always visible)**, marked with `*`, styled in each design's own way (pills, tabs or slip ticks):
   - Book style (genre). Include a "Surprise me" option.
   - Drink. Include a "Surprise me" option.
   - Coffee format: only shown when a coffee drink is chosen.
   - Book format: paperback / hardcover (+A$6) / special edition sprayed edges (+A$12).
   - Products without these options show only what they have, e.g. a mug shows nothing, a gift card shows its amount.
4. **Accordion "Personalise your box (optional)"**, closed by default. The header shows a count when something is set, e.g. "2 added". Inside:
   - Favourite tropes, with a plain hint: "the kind of story you love, e.g. enemies to lovers". Max 3.
   - Spice level: closed door, then 1–5. Only shown for romance-type styles.
   - How you take your drink (sweet or not, loose leaf or bags, caffeine-free).
   - Books already read: textarea, or a StoryGraph/Goodreads link.
   - Content warnings to avoid (checkboxes).
5. **Accordion "Add extras"**, closed by default. The header shows "+A$x" when ticked. Inside: tick rows with name, one-line description and price. Use the product's `extras` plus an annotation kit A$12, if not already present.
6. **Accordion "Make it a gift"**, closed by default: recipient name, gift note, send date.
7. **How would you like it?** Two big radio choices:
   - **One-time purchase**: "A$59.95, postage from A$9.95".
   - **Subscribe**: "from A$47.42 a box". When chosen, reveal a **dropdown (`<select>`)** with these options, each showing its price in the option text:
     - "Monthly: A$53.96 a box, cancel anytime"
     - "3 months prepaid: A$159 (A$53 a box)"
     - "6 months prepaid: A$299 (A$49.83 a box)"
     - "12 months prepaid: A$569 (A$47.42 a box)"
   - Prepaid options show a small "Pay in 3 available at checkout" line.
   - Use the product's subscription data. If the product has no subscription, show only the one-time choice. If it has rolling only, the dropdown holds only Monthly.
8. **Total line**, live: "Total A$x" plus a small breakdown, e.g. "box A$59.95 + extras A$14 × 6 months". The Afterpay line appears under the total (not for Monthly).
9. Quantity (hidden for subscriptions) and a **big Add to cart button**. Plain wording, "Add to cart"; the design flavour may go in a small sub-label. Required errors appear inline next to the group and the page scrolls there.
10. **Sticky mobile bar** (below 992px, shown once the main button is off-screen): total + "Add to cart". It scrolls to the first missing required option, or adds to the cart.
11. One trust line under the button: "Skip, pause or cancel any month before the 20th · Ships from Australia · Secure checkout".

**Below the 2 columns:**
- "What's inside" (with value breakdown).
- How it works: 3 plain steps. This content genuinely is a sequence, so numbering is OK.
- Delivery & postage.
- Reviews (stars plus text, name the book).
- FAQ accordion (5–6 questions).
- You may also like.

**Cart item:** keep the existing contract (`meta.options`, `optionLabels`, `extras`, `purchase`: `'one-time'`, `'rolling'`, `'3mo'`, `'6mo'` or `'12mo'`, `purchaseLabel`, `planType`, `payInThree`, `ageRestricted`). Put personalise and gift answers in `optionLabels` too, so they show in the cart. Then show the design's confirmation with a "View cart" link.

## 2. Homepage: clarity fixes (keep each design's signature sections)
- **First screen must answer** what it is, what's in a box, the price and how often. Add a plain line near the hero, e.g. "A monthly book + drink box, A$59.95, or subscribe and save. Posted Australia-wide." Add a clear primary button **"Build your box"** linking to the product page for `book-brew-box`. Rename jargon:
  - A: "Fill in a request slip" → "Build your box"; "Loan period" → "One-time or subscribe".
  - C: "Shop by trope" → "Pick your kind of story", with a one-line explanation.
  - Don't call spice "Heat" without explaining it.
- Show **one real-looking photo of the box** near the top. Use local stock `assets/img/stock/gift-4.jpg`, `cozy-1.jpg` or `bookcoffee-2.jpg`, styled to fit the design (taped polaroid, stamped photo or shelf frame).
- Add **"How it works" in 3 plain steps** (choose your book style and drink → we pick the book and pack it → it arrives by the end of the month; skip or cancel any time).
- Add a **product grid with photos and prices** for the shop range (SITE.products: photo, name, price, link). Place it high, before the founder note. Keep each design's flavour (catalogue card, tabbed page, shelf).
- Add a **delivery & postage** summary: A$9.95 metro / A$12.95 regional for one-offs, free on subscriptions, posts on the 28th, 2–6 business days by Australia Post.
- Add a **gift** mention and an entry point: "Gift a box or a 3, 6 or 12 month subscription", linking to the product page.
- Add an **FAQ** (5–6 questions: what's in a box, can I choose the book, skip/pause/cancel, delivery time, what if I've read it, gift).
- Reviews get star ratings and keep naming the book.
- Product cards and all key buttons use plain words.
- Keep: countdown, value receipt, past boxes, founder note, book club.
- Order the homepage for a newcomer:
  1. Hero (what + price + Build your box)
  2. How it works
  3. This month's box
  4. Shop range
  5. What's inside / value
  6. Reviews
  7. Gift
  8. Past boxes
  9. Founder
  10. Delivery + FAQ
  11. Footer
  - Signature elements stay in their designs.

## 3. Quality
- Mobile-first to 360px, with no horizontal scroll.
- Keyboard: accordions are `<button aria-expanded>` or `<details>`.
- `prefers-reduced-motion` respected.
- Run `node --check` on all JS.
- Verify in the browser if you can at http://localhost:8811/designs/<folder>/index.html (a server is already running; don't start one).
