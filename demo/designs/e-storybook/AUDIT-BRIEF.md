# E Storybook audit brief (read-only review)

Site: `/home/vjranga/Documents/pasan ecom/demo/designs/e-storybook/` (static HTML + Bootstrap 5 + plain JS).
Local URL: http://localhost:8811/designs/e-storybook/
VJ says it is "70% perfect" and wants the last details right.
Design rules: `DESIGN-SYSTEM.md` (same folder). Main CSS: `assets/css/girly.css`, `assets/css/chrome.css` (header/footer), `assets/css/pages/home.css`, `assets/css/pages/product-e.css`, `assets/css/pages/inner.css`, `assets/css/pages/shop-flow.css`; older `assets/css/style.css` is still loaded first.

## Pages
| Page | URL |
|---|---|
| Home | index.html |
| Shop | shop.html |
| Categories | shop.html?season=christmas, ?season=summer, ?season=everyday |
| Product | product.html?id=romance-era |
| How it works | how-it-works.html |
| About | about.html |
| FAQ | faq.html |
| Contact | contact.html |
| Cart | cart.html |
| Checkout | checkout.html |
| Account | account.html |

## Current page-hero decisions
- **Home:** full-screen photo slider.
- **Information pages** (How it works, About, FAQ, Contact): `.pg-hero.pg-hero--img`. Breadcrumb + pink script + plum title + lead on the left over a cream fade, photo on the right, compact, divider line.
- **Shop + categories, Cart, Checkout, Account:** `.pg-hero` plain (same text block, no image, divider line).
- **Product page:** no hero, just breadcrumb + gallery. Nothing should be added there.

## Questions to answer
1. **Page heroes**
   - Are they consistent and correct on every page and device?
   - Do the heights, paddings, alignment, and left edge line up with the header/logo, the content below, and the footer?
   - For pages without an image (shop/categories/cart/checkout/account), give 1–2 concrete non-image options that would make them feel designed while staying in the theme (60-30-10: white base, blush + plum ink, hot-pink accent only for actions/prices; square corners; Archivo Black headings; Assistant body).
2. **Before the footer**
   - The footer starts with a white trust strip (4 items), then the blush footer, then a plum bottom bar.
   - On each page, what colour is the last section before the footer?
   - Is the transition clear, or do neighbouring areas share the same colour and blend together? Propose a consistent rule.
3. **Spacing and alignment on every page**
   - Section vertical padding rhythm.
   - Left/right gutters (do all sections share the same side padding?).
   - Container widths, grid gaps, heading-to-content spacing.
   - Any inconsistent margins.
   - Elements touching the edges.
   - Double borders or lines.
   - Leftover styles from older themes: spine strips, yellow underlines, rounded pills where the design is square, Playfair/Fredoka/Courier fonts.
4. **Devices:** 390px (phone), 768px (tablet), 1024px (small laptop), 1440px (desktop).
   - Overflow.
   - Wrapping.
   - Tap targets.
   - Sticky header/bars.
   - The cart drawer.
   - The mobile menu.
5. **Anything else** that looks unfinished or off-theme.

## Report format
- A prioritised list, highest impact first.
- Each item gives: page(s) + device, the problem, and the concrete fix (file + selector + CSS/markup change).
- Keep it under 700 words.
- Do NOT edit any files.
