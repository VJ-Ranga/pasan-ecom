# Full-site spec: build A "Due Date" and C "Spines" into complete demo websites

VJ picked **A (a-due-date)** and **C (c-spines)**. Each becomes a complete, self-contained demo site inside its own folder, published on GitHub Pages under the subpath `/pasan-ecom/demo/designs/<folder>/`.
Keep each design's look exactly: fonts, palette, signature details, the traditional header, and the product page structure in FIX-SPEC. Every new page must look like it belongs to that design.
Rules still apply: ANTI-SLOP.md, BRIEFS.md (shared rules + the design's section), FIX-SPEC.md, HEADER-SPEC.md.

## Pages each design must have (in its own folder)
| File | Content |
|---|---|
| index.html | exists (homepage) |
| product.html | exists (`?id=`) |
| **shop.html** | Collection page. `?c=<collectionId>` filters; no param = all. Shows the collection title and a one-line blurb, chips for every `SITE.collections`, a sort control (featured, price low→high, high→low, rating) and a count. Product grid in the design's card style (photo, name, price, stars, link to own product.html). |
| **cart.html** | Lines from `Cart.get()`: image, name linking to product, every `meta.optionLabels` + extras + `purchaseLabel`, qty stepper (not for subscriptions), remove. Promo code (`SITE.promos`, e.g. BOOKLOVER10). Postage estimate by AU postcode via `SITE.shipping.zone/cost` (free when `Cart.hasPackage()`). Subtotal, discount, postage, total, "Includes GST of A$x" (total/11). Empty state with "Build your box" and "Browse the shop". Checkout button. Listen to `cart:change`. |
| **checkout.html** | Two columns: form + order summary. Contact (email, phone). Australian address (all states/territories select, 4-digit postcode). Postage: Australia Post Standard / Express (free on subscriptions). Payment as radio cards: Card (demo fields, labelled "Demo, no payment taken", `autocomplete="off"`), Apple Pay / Google Pay, PayPal, Afterpay, Zip (hide Afterpay/Zip if any item has `meta.purchase==='rolling'`), Pay in 3 (only if any item has `meta.payInThree`; show 3 dates and amounts). Required 18+ checkbox if any `meta.ageRestricted` or the spice is very spicy. Terms checkbox. Inline validation. Place order shows a confirmation view (order number, summary, what happens next), then `Cart.clear()`. A small note: demo checkout, no real payment. |
| **account.html** | "Sign in" page. Sign-in form (email + password, "Create an account" toggle, "Forgot password" link that shows a message). Any input logs in, demo only, stored in localStorage `cc_demo_user`. Once signed in, show a dashboard: active subscription (6-month prepaid, box 2 of 6, next ship date, book style, drink), "Change next box" (style/drink pills, save → toast), skip next month, pause 1–3 months, cancel (rolling only, confirm), order history table, addresses, sign out. The header "Sign in" should read "Account" when signed in (app.js reads `cc_demo_user`). |
| **subscriptions.html** | The plans compared: one-time, monthly (save 10%, cancel anytime), and 3/6/12 months prepaid, with per-box prices from `SITE.products` book-brew-box subscription data. How billing works, Pay in 3 explained with a worked example, skip/pause/cancel rules (before the 20th), gift subscriptions, FAQ snippet, CTA to own product page. |
| **how-it-works.html** | Plain 3–4 steps. What's inside a box (with value). Dates: order by the 20th, posts the 28th, Australia Post 2–6 business days. "Surprise me" explained. What if I've read it (free swap). CTA. |
| **about.html** | Founder story in first person ("[Founder name]", placeholder), why: less screen time, a slow hour with a book. How books are picked. Small Australian business details. Book club / community. |
| **faq.html** | All of `SITE.faq`, grouped, with a search filter, as an accordion (`<details>` or `aria-expanded`). Contact CTA. |
| **contact.html** | Form (name, email, order number optional, topic select, message) with labels, validation, and a demo submit that shows a success message. WhatsApp link (`SITE.brand.whatsapp`), email, Instagram. Reply time. "Based in Australia". |

## Links: everything stays inside the design
- Header, footer, homepage, product and all pages link only to the design's own pages, e.g. `designs/a-due-date/cart.html` (pages use `<base href="../../">`). **No links to the old root pages** (`demo/cart.html` etc.).
- Header nav (HEADER-SPEC): Shop dropdown → own `shop.html?c=…` and "Shop all" → own `shop.html`; Book & Brew Box → own product; Subscriptions → own subscriptions.html; Gifts → own `index.html#gift(s)`; About → own about.html; FAQ → own faq.html; Sign in → own account.html; Cart → own cart.html.
- Footer: shop links, help links (how it works, FAQ, contact, delivery, subscriptions), about, Instagram, ABN placeholder, "Demo site. No real orders".
- The product page's "View cart" goes to own cart.html; Buy now goes to own checkout.html.
- Pages must work under a subpath (GitHub Pages: `https://vj-ranga.github.io/pasan-ecom/demo/designs/<folder>/`). Use relative URLs only, never absolute paths that start with `/`.

## Shared code
- Keep using `assets/data.js` and `assets/js/main.js` (Cart, formatAUD, showToast). Do not edit them.
- New page JS goes in the design folder (e.g. `cart.js`, `checkout.js`). Copy logic from `demo/assets/js/pages/cart.js` / `checkout.js` / `account.js` where useful, restyled.

## Quality
- Responsive to 360px with no horizontal scroll, visible focus, `prefers-reduced-motion` respected, semantic HTML, labels, alt text.
- Plain Australian bookish copy; no emoji headings; no AI phrases.
- Run `node --check` on all JS.
- A server is running at http://localhost:8811 (don't start one). Test there if you can.
