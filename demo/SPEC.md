# Demo Build Spec — Book + Brew Subscription Box (Australia)

Working brand name: **"Chapter & Cup"** (PLACEHOLDER — waiting on client for real name, logo, colours, photos).

## Concept
Australian online shop + community. Vision: we spend too much time on devices — unplug, slow down, enjoy a book with a warm drink.
Customer builds a box: **pick a book genre** + **pick a drink** (coffee flavour / tea / hot choc) + optional treat, or choose **"Surprise me"** for either.
Buy as **one month**, **monthly rolling subscription**, or **prepaid packages (3 / 6 / 12 months)**. Gift option.
Vibe: **girly, soft, cosy, simple to understand**. Premium-template quality — big photos, big type, gentle animation, full inner pages. NOT a boxes-and-text landing page.

## Tech rules (must follow)
- Plain HTML + **Bootstrap 5.3.3** (cdn.jsdelivr.net) + **Font Awesome 6.5.2** (cdnjs) + Google Fonts **Poppins** (300,400,500,600,700) + **Playfair Display** italic 500/600 (accent display words only).
- All files inside `demo/`. Shared: `assets/css/style.css`, `assets/js/main.js`, `assets/data.js`. Page-specific CSS → `assets/css/pages/<page>.css`; page JS → `assets/js/pages/<page>.js`. **Never edit another agent's page files.** Only the base agent edits style.css / main.js / data.js.
- All content data (genres, drinks, plans, products, prices, shipping, FAQ, testimonials) lives in `assets/data.js` as `window.SITE = {...}`. Pages render from it.
- Header + footer + WhatsApp float rendered by `main.js` into `<div id="site-header"></div>` and `<div id="site-footer"></div>` so all pages match.
- Cart + builder state in `localStorage` (wrap in try/catch). Fully working UI — no dead buttons.
- Mobile-first, responsive, semantic HTML, alt text, visible focus states, labels on inputs, AA contrast.
- Images: `https://loremflickr.com/{w}/{h}/{keywords}?lock={n}` e.g. `https://loremflickr.com/1200/800/book,coffee?lock=11` (keywords: book, coffee, tea, cozy, reading, flowers, candle). Use distinct lock numbers. Always set width/height or aspect-ratio + object-fit:cover. Client photos replace later.
- Currency AUD, prices include GST (show "incl. GST").

## Design system

### Colours (CSS vars in style.css `:root`)
| Token | Value | Use |
|---|---|---|
| --cc-primary | #B84A6E | rose — buttons, links, key accents (white text passes AA) |
| --cc-primary-dark | #963A58 | hover/active |
| --cc-blush | #F9DCE3 | soft section bg, chips |
| --cc-blush-light | #FDF0F3 | cards/alt bg |
| --cc-cream | #FFF8F4 | page bg |
| --cc-lavender | #C9B8EA | secondary accent (tags, illustrations) |
| --cc-lavender-light | #EEE8FA | lavender bg |
| --cc-plum | #3B1F2B | dark section bands, footer (cream text) |
| --cc-coffee | #6B4537 | drink-related accents |
| --cc-ink | #2A1F24 | headings/body text |
| --cc-muted | #6E5F66 | secondary text |
| --cc-border | #EBDDE2 | borders |
| --cc-success | #2E7D5B / --cc-warning #B7791F / --cc-error #C0392B |

### Typography
- Body: Poppins 400, 16px/1.65, ink. Small/caption 14px; eyebrow 13px 600 uppercase letter-spacing .12em primary.
- Headings Poppins 600. Display accent word wrapped in `<em class="accent">` → Playfair Display italic, primary colour.
- Scale: h1 clamp(2.4rem,5vw,4.25rem) / h2 clamp(1.9rem,3.5vw,3rem) / h3 1.5rem / h4 1.25rem / h5 1.1rem / h6 1rem.
- Weights used: 300 (lead text), 400, 500, 600, 700 (prices).

### Buttons (one system, everywhere)
`.btn-cc` base: pill radius 999px, padding 14px 30px, Poppins 500 15px, transition .25s, focus-visible 3px ring rgba(184,74,110,.35), disabled opacity .5 no pointer.
Variants: `.btn-cc-primary` (rose bg, white) · `.btn-cc-secondary` (blush bg, plum text) · `.btn-cc-outline` (transparent, rose border+text) · `.btn-cc-ghost` (text only, underline on hover) · `.btn-cc-light` (cream on dark bands) · `.btn-cc-danger` (error). Sizes `.btn-cc-sm` (10px 20px, 14px) `.btn-cc-lg` (18px 38px, 17px). Hover: lift translateY(-2px) + soft shadow.

### Spacing / layout
- 8px base scale: 4 8 16 24 32 48 64 96 128 (vars --sp-1..--sp-9).
- Sections: padding 96px top/bottom desktop, 64px mobile (`.section`), `.section-sm` 64/48.
- Container max 1200px (Bootstrap .container + override). Radius: cards 24px, inputs 14px, images 24px.
- Shadow soft: 0 10px 30px rgba(59,31,43,.08).
- Breakpoints: Bootstrap defaults (576/768/992/1200).
- Subtle reveal-on-scroll (`.reveal` class + IntersectionObserver in main.js), respects prefers-reduced-motion.

## Pages
| File | Content |
|---|---|
| index.html | Full-width photo hero ("Unplug. Sip. Turn the page."), how-it-works 3 steps, pick-your-genre cards, drink row, packages preview, "Surprise me" band (plum), one-off bundles, community/vision section, testimonials, Instagram-style grid, newsletter |
| build-your-box.html | Multi-step builder: 1 Plan (one box / monthly / 3 / 6 / 12 mo) → 2 Genre (+ Surprise me, spice level 18+ note for Spicy) → 3 Drink (coffee flavours/tea/hot choc + Surprise me; coffee format beans/ground/pods) → 4 Extras (candle, bookmark, treats) + gift toggle with message → 5 Review (summary, price, payment options: pay full / pay in 3 instalments for packages, Afterpay/Zip note) → Add to cart. Sticky summary sidebar on desktop, bottom bar on mobile. |
| subscriptions.html | Plans compare (cards + table), savings, how billing works, pay-in-3 explained, pause/skip/cancel policy, gift subscriptions |
| shop.html | One-off bundles & extras grid with filter chips (genre/type) + sort |
| product.html?id= | Product detail: gallery, options, qty, add to cart, Afterpay "or 4 payments of", details accordion, related |
| cart.html | Cart lines (editable qty/remove), shipping estimate by AU postcode (metro/regional), GST shown, promo code demo (BOOKLOVER10) |
| checkout.html | Contact, AU address (state select, postcode), shipping method (Australia Post Standard/Express, free on packages), payment: Card (Stripe), Apple/Google Pay, PayPal, Afterpay, Zip, Pay in 3 (packages only); 18+ checkbox if Spicy; order placed → confirmation view (demo, no real payment) |
| account.html | Customer demo dashboard: active subscription (plan, months remaining, genre, drink), change preferences for next box, skip/pause, order history, address |
| admin-packing.html | Owner demo: monthly packing list table — customer, plan, box # of total, genre, drink, coffee format, extras, gift, state; filters + CSV export + print; summary counts (e.g. 12 Romance, 8 Spicy...) |
| about.html | Founder story + vision (less screen time, more joy), values, community |
| how-it-works.html | Steps detailed, what's in the box, delivery timeline, surprise me explained |
| faq.html | Accordion from data.js, search filter |
| contact.html | Form (validated, demo submit), WhatsApp, email, socials, Australia-based |

Nav: Home · Build Your Box · Subscriptions · Shop · How It Works · About · FAQ · Contact + cart icon with count + account icon. Footer: links, newsletter, payment icons (Visa, Mastercard, Amex, PayPal, Apple Pay, Afterpay text badge, Zip text badge), "Proudly Australian", ABN placeholder.
Announcement bar: "Free shipping on all subscription packages Australia-wide".

## Pricing (AUD, demo — waiting on client)
- Single box A$59.95 + shipping A$9.95 (metro) / A$12.95 (regional)
- Monthly rolling A$54.95/month, free shipping
- 3-month prepaid A$159 (A$53/mo) · 6-month A$299 (A$49.83/mo) · 12-month A$569 (A$47.42/mo)
- Pay in 3 available on 3/6/12-month packages; Afterpay/Zip on one-off and prepaid (not rolling monthly)
- Extras: candle A$14, bookmark set A$8, treat pack A$9, extra drink A$12
- Gift message free; gift wrap A$5

## Waiting on client
Brand name, logo, final colours, photos, real prices, coffee/tea suppliers, ABN, shipping carrier choice, payment gateway accounts.
