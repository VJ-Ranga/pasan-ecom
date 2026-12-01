> **Rule (VJ, 2026-12-01): NO free postage anywhere.** Postage is charged on one-time orders and on every subscription box (rate × boxes).

# Header spec: traditional e-commerce header (all 3 designs)

VJ wants a traditional header: the normal menu order, a Sign in link and a cart. Replace each design's unusual header (A's library pocket, B's annotation tabs, C's spine shelf) with this standard layout. Restyle it in the design's own fonts, colours and small details, so it still belongs to that design.

## Desktop (≥992px), sticky, white or the design's background, one bottom border
`[Logo]` · · · `Shop ▾  Book & Brew Box  Subscriptions  Gifts  About  FAQ` · · · `[search icon]  [person icon] Sign in  [bag icon] Cart (2)`
- **Logo** on the left: "Chapter & Cup" wordmark in the design's display font. It links to the design's own `index.html`.
- **Nav** in the centre, in this order:
  - **Shop** opens a dropdown listing all `SITE.collections` (each item links to that design's shop grid on its homepage, or to the root `shop.html?c=<id>`) and "Shop all".
  - **Book & Brew Box** links to the design's own `product.html?id=book-brew-box`.
  - **Subscriptions** links to the root `subscriptions.html`.
  - **Gifts** links to the gift section anchor on the design's homepage.
  - **About** links to the root `about.html`.
  - **FAQ** links to the FAQ anchor on the design's homepage.
  - The current page is marked active.
- **Right side:**
  - Search icon: opens a simple search box that filters `SITE.products` by name and links to the design's product page.
  - "Sign in" (person icon + text): links to the root `account.html`.
  - "Cart" (bag icon + text + count badge from `Cart.count()`): links to the root `cart.html`. It updates on the `cart:change` event.
- The dropdown opens on hover and on click/keyboard (`aria-expanded`), and closes with Esc or a click outside.
- An optional thin announcement bar above it: one plain line, e.g. " · Order by the 20th for this month's box".

## Mobile (<992px)
`[☰]   [Logo centred]   [person] [bag(2)]`
- The hamburger opens a full-height slide-in menu with the same links. Shop is an expandable group. "Sign in" and "Search" sit at the bottom.
- Tap targets are at least 44px. No horizontal scroll at 360px.

## The old signature header
- Remove it from the header.
- If it's worth keeping, move it into the homepage as a section, so the design keeps its character:
  - **A:** the check-out card hero already carries it. The pocket can go.
  - **B:** the coloured tabs can become a small "jump to" strip under the hero.
  - **C:** the spine shelf can become a "Shop by collection" shelf section on the homepage.
- The product page uses the same new header.

## Quality
- The header is a semantic `<header><nav aria-label="Main">`.
- Visible focus states.
- Respect reduced motion.
- Run `node --check`.
- A server is already running at http://localhost:8811 (don't start one).
