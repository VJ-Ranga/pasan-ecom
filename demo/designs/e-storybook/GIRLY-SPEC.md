> **Rule (VJ, 2026-12-01): NO free postage anywhere.** Postage is charged on one-time orders and on every subscription box (rate × boxes).

# E Storybook, round 2: girly, reference-style, full-screen hero

Read with `../MODEL-SPEC.md` (the business model fix, which applies here too). `RESTYLE-SPEC.md` was round 1; where it conflicts, this file wins.

VJ: "Give e-storybook a girly vibe, more like the reference site's (https://gigiandco.co.uk) single product card and homepage. I like the fashion e-commerce hero: a full-screen image slider and full-width products. Change the single product page a bit too."

## Look (girly, like gigiandco)
- **Palette:**

  | Role | Hex |
  |---|---|
  | page | #FFFFFF |
  | soft pink sections | #FDEEF3 |
  | blush | #F9D3E0 |
  | candy pink, primary buttons and active states | #E8578F (hover #D2427A) |
  | rose text accent | #C0396F |
  | lilac accent | #CDB8F0 |
  | ink | #3A2230 |
  | muted | #7A6470 |

- **Fonts:**
  - Headings: **"Fredoka"** (rounded, playful, Google Fonts) at 600.
  - Body: Poppins.
  - Optional small script accents (one or two words only) in **"Pacifico"**, used at most 3 times on the homepage.
  - Remove the Young Serif / Courier Prime book look.
- **Shapes:** soft rounded corners (14px cards, 999px pill buttons and option pills), as on gigiandco. Light shadows only.
- **Emoji** are welcome in product names and section titles in the gigiandco way (e.g. "📚☕ Just One More Chapter Bundle 💕"), sparingly: one or two per title. Data names stay without emoji; add them in the display layer only.
- **Icons:** keep Phosphor light (already loaded), coloured ink or pink.

## Homepage (keep the section order, change hero and widths)
1. **Announcement bar:** pink (#F9D3E0) with ink text, rotating messages.
2. **Header:** gigiandco style.
   - Search icon left, **logo centred**, account and cart right.
   - Below that, a centred menu row: Home, Shop ▾ (Christmas, Summer Reads, Everyday Favourites, All bundles), How it works, About, FAQ, Contact.
   - Sticky, white.
3. **Hero: a FULL-SCREEN image slider**, like fashion e-commerce sites.
   - Height `100svh` minus the header; full width, edge to edge; 3 slides with large cosy photos (`object-fit: cover`).
   - Text overlaid bottom-left or centred: big Fredoka headline, one short line, a white pill button "Shop bundles".
   - Dots and arrows, autoplay 6s, pause on hover, swipe on mobile, reduced-motion respected.
   - A soft bottom gradient only behind the text, for readability.
4. **Promo strip:** "Every bundle can be a one-off gift or a 3, 6 or 12 month subscription."
5. **Product rows are FULL WIDTH:** a container-fluid with 16–24px side padding, 4 columns on desktop (5 at ≥1600px), 2 on mobile, 12–16px gaps.
   - Rows: "🎄 Christmas Bundles", "☀️ Summer Reads", "📚 Everyday Favourites", each with a pink pill "View all".
6. **Product card,** like gigiandco:
   - Image square (1:1), rounded 14px, second image on hover.
   - Sale/New badge as a small pink pill top-left.
   - Below: title (2 lines max, Poppins 500), stars + count, price ("A$89.00", sale price in pink with compare-at struck through).
   - A "Choose options" pink pill button appears on hover (desktop) or is always visible (mobile).
   - No book-spine strips.
7. A full-width image-with-text band: "Subscribe to any bundle" with three small facts (3/6/12 months · save up to 15% · skip anytime) and a button to the shop.
8. Reviews: cards that name the bundle.
9. About/founder strip, then an Instagram-style photo grid (full width).
10. Newsletter, then the footer.
- Remove "Book & Brew Box", "Build your box" and any Subscriptions links.

## Single product page (gigiandco layout, a bit nicer)
- **Desktop:** 2 columns, gallery 55% left (main image with thumbnails below, swipeable), info 45% right, sticky.
- **Right column:**
  - Title with emoji, stars, price.
  - "Shipping calculated at checkout."
  - An Afterpay line (one-time only).
  - Then options exactly as MODEL-SPEC: Book genre pills → Your cosy drink pills → Spice (conditional) → Size (if apparel) → add-ons → **How would you like it?** (One-time / Subscribe & save + dropdown 3/6/12) → live total → qty (one-time only) → big pink "Add to cart" pill + outlined "Buy it now".
- Pills look like gigiandco's: rounded outline pills; selected = filled pink with white text.
- **Below:** the description, "🎀 This bundle includes:" list from `includes[]`, an accordion (Shipping in Australia, Subscriptions, Returns), reviews, and a "You may also like" row of 4 product cards.
- Sticky mobile add-to-cart bar.

## Rules
- Keep using shared Cart / main.js behaviour.
- Responsive with no horizontal scroll at 360px.
- Focus visible, reduced motion respected.
- Run `node --check` on JS.
- Server already running: http://localhost:8811/designs/e-storybook/index.html
