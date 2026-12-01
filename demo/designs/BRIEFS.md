# Three design directions — homepage + product page each

Read with: `ANTI-SLOP.md` (same folder). Data: `../assets/data.js` (window.SITE). Cart API: `../assets/js/main.js`.

## Book-lover research (Sonnet persona: 28yo Melbourne reader, 80+ books/yr, BookTok, romance/romantasy/cozy mystery, has used FairyLoot/OwlCrate)
**Trust:** this month's theme / spoiler-free sneak peek before paying; past boxes; real unboxing photos; "what's inside" with RRP value; clear dates (order by the 20th, ships the 28th); reviews that NAME THE BOOK; small shop with a face + story; honest shipping/GST/cancel; content warnings + spice labelled.
**Bounce:** stock photos, emoji on every heading, fluffy lines ("never run out of cosy"), offer-stuffed banners before I know what I'm buying, reviews with no book titles.
**Product page — what I want to choose (ranked):**
1. Tropes / moods: enemies-to-lovers, slow burn, found family, grumpy/sunshine, fake dating, second chance, forced proximity, small-town, morally grey, why-choose (pick up to 3) — genre alone isn't enough.
2. Spice: 🌶️ scale 1–5 plus "closed door".
3. "Already read": paste StoryGraph/Goodreads link or type titles to avoid duplicates.
4. Content warnings to avoid (checkboxes).
5. Format: paperback / hardcover / special edition (sprayed edges, exclusive cover, signed when available).
6. Drink + how I take it: chai, vanilla latte, hot choc, loose-leaf vs bags, sweet or not, no-caffeine option.
7. Extras: annotation kit (tabs, pens, highlighters), bookmark.
8. Gift note + send date; skip/swap.
**Real words:** TBR, book hangover, comfort read, slow burn, tropey, spicy / closed door, DNF, five-star read, annotating/tabbing, reading slump, sprayed edges, cosy fantasy.
**Visual vibes that feel genuinely bookish-girly:** library due-date card + stamp, ribbon/tassel bookmark, sprayed edges, handwritten note on card, pressed flowers, café receipt as the "what's inside" list, washi tape + tabs, kraft paper + wax seal, one handwritten font. Not pink gradients.

## Shared rules for all three
- Files live in `demo/designs/<folder>/`: `index.html`, `product.html`, `style.css`, `app.js` (+ optional extra). Put `<base href="../../">` in `<head>` so `assets/...`, `cart.html`, `checkout.html` resolve to the demo root; therefore link your own pages as `designs/<folder>/product.html?id=...`. Load `assets/data.js` then `assets/js/main.js` (for `Cart`, `formatAUD`, `showToast`, WhatsApp float). Do NOT add `#site-header`/`#site-footer` divs — build your OWN header + footer (that's the point). Do not edit any file outside your folder.
- Bootstrap 5.3.3 grid/utilities allowed but must not look like Bootstrap. Font Awesome only where an icon is truly needed (cart, search, menu). **Poppins** is used only as the small UI/utility face (buttons, form labels, prices) — display + reading faces are your direction's own (Google Fonts).
- Product page: works for any `?id=` in SITE.products (default `book-brew-box`). Add the research options for box products (book-brew collection + blind-date + spicy-after-dark): tropes (max 3), spice 1–5 + closed door (only when romance-ish style chosen or for spicy products), already-read textarea/link, content warnings checkboxes, format, drink + how-you-take-it, extras incl. annotation kit, gift note. Define these option sets inside your own JS (don't edit data.js). Keep purchase options: one-time / monthly subscription (save 10%) / prepaid 3·6·12 months (pay in 3 available on prepaid). Live price. Add to cart with `Cart.add({id, kind:'product', productId, name, price, qty, image, meta:{options, optionLabels:{Label:'value text'}, extras, purchase, purchaseLabel, planType:'one-off'|'rolling'|'prepaid', payInThree, ageRestricted}})` — cart.html already renders optionLabels. Then a confirmation in your style with link to `cart.html`.
- Homepage must include (in your own form, not as generic sections): this month's box theme with spoiler-free hints + reveal countdown to cut-off (order by the 20th, ships the 28th — compute next dates), past boxes (3–4, named fictional books + drinks), what's inside with value breakdown, the shop range (products from SITE.products — real links to your product page), a founder note in first person (placeholder name "[Founder name]"), reviews that name books, book club / community line, short pause/skip/cancel facts, footer. AUD, Australian.
- Photos: use local `assets/img/stock/*.jpg` sparingly (they're stock — client photos come later). Lean on type, colour, CSS-made objects (cards, stamps, tabs, receipts, spines) instead.
- Copy: no emoji in headings. Plain, warm, specific, a bit funny, real bookish words. No AI phrases (see ANTI-SLOP).
- Quality: responsive to 360px, visible focus, reduced-motion respected, no horizontal scroll, semantic HTML, alt text, labels.

## A — "Due Date" → folder `a-due-date`
World: the borrowed library book. Palette: rose-pink card stock #F6D3D9, stamp ink plum-violet #6B2F5B, typewriter ink #231C26, faded date-stamp red #C2384F, pencil yellow #E9B949, white #FFFDFC. Type: display "Young Serif"; typewriter/utility "Courier Prime" (dates, labels, prices on cards); reading "Lora"; UI Poppins.
**Signature:** the header IS a library book pocket + check-out card: logo stamped on the pocket, nav items as ruled rows on the card (Borrower / Box / Due), cart count shown as a stamped number. Homepage hero = the month's check-out card sliding half out of its pocket with spoiler-free hints typed on it and the cut-off "DUE" date stamped (slightly rotated, ink texture). Products are index/catalogue cards with call numbers (e.g. "ROM 823.92 · BB-01"). Product page options feel like filling in a library request slip (typed fields, checkboxes as ink ticks). Square-ish corners, ruled lines, stamps; no soft shadows.

## B — "Margins" → folder `b-margins`
World: a romance paperback that's been annotated and tabbed by its reader. Palette: page white #FFFCF7, highlighter butter #FFE45E, highlighter pink #FF8FB8, tab mint #7FD6B5, tab lilac #B9A3F0, ink #2A1E2A, red pen #D63A5A. Type: display "DM Serif Display" (used big, upright); reading "Literata"; handwriting "Caveat" for margin notes; UI Poppins.
**Signature:** coloured annotation TABS sticking out from the top edge of the header as the nav (each tab a different tab colour, slight overlap, active tab pulled lower); content laid out like book pages with wide margins where handwritten notes, underlines and highlighter swipes (CSS) comment on the content ("cried on the train, 5/5", arrows). Option pills on product page are page tabs; selected = highlighted. Hero: a big pull-quote from this month's (fictional) book with highlighter swipe animating once, margin note pointing at the box.

## C — "Spines" → folder `c-spines`
World: the bookshelf. Palette: shelf white #FFF7F9, spine pink #F29AB6, spine lilac #B8A4E3, spine sage #A9C9A4, spine peach #F6B98A, spine cherry #B3264B, ink #2B1B2A, gold foil #C9A227. Type: display "Bodoni Moda" (special-edition foil feel, high contrast, used in caps on spines and big titles); body "Karla"; UI Poppins.
**Signature:** the header nav is a row of vertical book SPINES standing on a shelf line (each spine = a collection, title set vertically, varied heights/widths/colours, hover/focus tips the book out). Homepage "shop by trope" shelf: spines labelled with tropes, click pulls the book forward showing matching box. Product page: a CSS-built book with sprayed edges whose edge colour and spine update with chosen options (format/special edition); options below as a tidy shelf. Sprayed-edge stripe motif used once more (footer shelf).
