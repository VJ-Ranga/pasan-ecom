# D "Bookshop": the familiar store layout, in the book theme

VJ: "Build the normal one (demo/index.html, the v2 Shopify-style store) as a book-theme website too, mixed with the other two designs."
Folder: `demo/designs/d-bookshop/`. This is a **full site** with the same pages as A and C (see FULLSITE-SPEC.md).
Also follow FIX-SPEC.md (product page order + homepage clarity), HEADER-SPEC.md (traditional header), ANTI-SLOP.md and BRIEFS.md shared rules (base href, Poppins only for UI, no emoji headings, plain Australian bookish copy).

## Idea
Keep the **v2 store layout**, the easiest for normal shoppers. The reference is `demo/index.html` plus `demo/assets/js/pages/index.js` and `demo/assets/css/pages/index.css`. It has:
- an announcement bar
- a sticky header
- a full-width banner slideshow (3 slides)
- a short promo line
- collection rows of 4 product cards with "View all"
- a subscription band
- a "shop by style" row
- reviews
- a story strip
- a newsletter

Dress it as a real indie bookshop, with **details borrowed from both chosen designs**:
- **From A (Due Date):**
  - Courier Prime typewriter labels for small meta: prices on cards, dates, call numbers like "ROM 823.92 · BB-01".
  - One rotated ink **date stamp** in the hero ("ORDER BY 20 DEC · SHIPS 28 DEC", computed).
  - A ruled-line receipt for "what's inside" with value.
  - The order confirmation as a stamped slip.
- **From C (Spines):**
  - **Bodoni Moda** display headings in caps with a gold-foil hairline.
  - Collection chips/tabs styled as short **book spines** in the spine palette.
  - The **sprayed-edge stripe** (thin multicolour gradient band) used as the section divider, 2–3 times maximum.
  - Small coloured spine edge on the left of cart lines.
- **Its own touch:** product cards like books on a shop table. Photo, a thin spine-coloured edge on the left, title in Bodoni, typewriter price, stars, and a "Choose options" button.
- Remove the v2 tells:
  - no emoji in headings or names (strip emoji from `SITE.products` names when displaying)
  - no Playfair italic accent words
  - no icon-circle steps
  - no dark overlay photo hero with a gradient (use a light hero: photo on one side, copy on the other, or a slideshow with a solid card overlay instead of a gradient)

## Palette (blend of A + C)
| Token | Hex |
|---|---|
| paper | #FFF9FA |
| card rose | #F6D3D9 |
| plum ink | #6B2F5B |
| ink | #24192A |
| spine pink | #F29AB6 |
| spine lilac | #B8A4E3 |
| spine sage | #A9C9A4 |
| spine peach | #F6B98A |
| cherry | #B3264B |
| gold foil | #C9A227 |
| line | #E8DCE2 |
| mute | #6E5F66 |

## Type
| Role | Font |
|---|---|
| Display (headings, caps for H1/H2) | Bodoni Moda |
| Reading | Lora |
| Labels, prices, dates | Courier Prime |
| UI (buttons, nav, form labels) | Poppins |

## Shared code contract (all agents)
- Pages use `<base href="../../">`.
- Load `assets/data.js`, then `assets/js/main.js` (Cart, formatAUD, showToast; do not edit), then `designs/d-bookshop/app.js`, then the page JS.
- **Do NOT use `#site-header`/`#site-footer`** (main.js would inject the old header). Use `<div id="d-header"></div>` and `<div id="d-footer"></div>`; `app.js` renders them.
- `app.js` exposes `window.D = { stars(r), card(product) → HTML string, cleanName(name) (strips emoji), money(n), shipDates() → {cutoff, ship} Date objects, esc(s) }`. Other agents call these; agent 1 writes them first.
- CSS:
  - `style.css` holds tokens, base, header, footer, buttons and product card (agent 1).
  - `product.css` (agent 2).
  - `commerce.css` for cart/checkout (agent 2).
  - `pages.css` for account + info pages (agent 3).
- Links stay inside `designs/d-bookshop/…`. Relative URLs only (GitHub Pages subpath).
- Header Sign in reads "Account" when localStorage `cc_demo_user` exists.

## Pages and owners
| Agent | Files |
|---|---|
| 1, base + home + shop | app.js, style.css, index.html (+ home.js), shop.html (+ shop.js) |
| 2, buying | product.html + product.js + product.css (FIX-SPEC structure, 3D sprayed-edge book NOT needed, normal gallery), cart.html + cart.js, checkout.html + checkout.js, commerce.css |
| 3, rest | account.html + account.js, subscriptions.html, how-it-works.html, about.html, faq.html, contact.html, pages.css, pages.js |

Logic to copy and restyle:
- A/C versions in `designs/a-due-date/` and `designs/c-spines/`.
- v2 logic in `demo/assets/js/pages/*.js`.

## Quality
- Responsive to 360px with no horizontal scroll, visible focus, `prefers-reduced-motion`, semantic HTML, labels, alt text.
- Run `node --check`.
- A server is already running at http://localhost:8811; don't start one.
