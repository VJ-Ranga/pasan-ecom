> **Rule (VJ, 2026-12-01): NO free postage anywhere.** Postage is charged on one-time orders and on every subscription box (rate × boxes).

# E Storybook design system (from the approved homepage)

VJ approved the homepage (index.html): the hero slider, category tiles and product cards are "perfect". Every other page must look like it belongs to that homepage. Study `index.html`, `assets/js/pages/home.js`, `assets/css/pages/home.css` and `assets/css/girly.css` before building anything.

## Colour, 60-30-10 (tokens in girly.css :root)

| Share | Tokens | Use |
|---|---|---|
| 60% base | `--c60` #FFFFFF, `--c60b` #FFFAF7 | page and cards |
| 30% secondary | `--c30` #FCE4EE, `--c30b` #FFF2F7 (soft bands), `--c30line` #F3CFDF (borders), `--ink` #4A2338 (headings, titles, strong text), `--ink-soft` #6E4A5E (body text) | bands, borders, text |
| 10% accent | `--c10` #E8458F, hover `--c10-dark` #C9307A | only buttons, prices, stars, badges, active/selected states, the small Pacifico script line above headings, link hover |

- Never use hot pink for large areas or body text.
- Never use dark overlays on photos.

## Type
- Headings: **Archivo Black** (`var(--g-head)`), colour `--ink`.
- Body/UI: **Assistant** (`var(--g-body)`), 16px, letter-spacing .6px.
- Section intro pattern, centred:
  - `<p class="gh-script">lowercase words</p>` (Pacifico, pink)
  - `<h2>Title</h2>`
  - optional one-line lead in `--ink-soft`

## Shape
- **Square corners everywhere** (0 radius): cards, images, buttons, inputs, bands.
- Only product option pills (`.choice-pill`) and the round back-to-top button are rounded.
- No drop shadows except very soft ones on floating panels.

## Layout
- **Full-width sections:** wrap content in `.gh-wide` (side padding clamp(16px,3vw,48px)) and give each section `.gh-sec` (vertical padding clamp(40px,6vw,72px)).
- Alternate white and soft bands (`.gh-soft`, background `--c30b`).
- Use a centred `.container` only for long reading text (max ~760px for paragraphs).
- Grids: 4 columns on desktop and tablet (≥768px), 2 on phones. Gaps clamp(12px,1.6vw,24px).

## Reusable components (already styled in home.css / girly.css)
- **Section head:** `.gh-head.gh-head-center > p.gh-script + h2`.
- **Buttons:**
  - `.gh-btn` is the primary: square, pink fill, white text.
  - `.gh-btn.gh-btn-ghost` is the outline: ink border.
  - `.gh-pill` is a small "View all →" button.
- **Product card:** `.gh-card` (copy the `card()` function from home.js) inside `.gh-grid`.
- **Image + text band:** `.gh-sub`, made of `.gh-sub-img` + `.gh-sub-copy` (2 columns, soft band).
- **Steps:** `.gh-steps`, an ordered list with `.gh-num` squares.
- **Review card:** `.gh-review`: white, 1px `--c30line` border, stars in pink, quote in ink, name + bundle link.
- **Tiles:** `.gh-tile`: photo, then title below.
- **Plan chips:** `.gh-plans li`: white box with ink title and small text.

## Images (local, AI generated, bright pink style)
- `../../assets/img/products/<bundle-id>.jpg`: square, one per bundle.
- `../../assets/img/products/tile-christmas|summer|everyday|all.jpg`: portrait 4:5.
- `../../assets/img/hero/hero-christmas|summer|subscribe.jpg`: 16:9 landscape.
- **Do not use** `assets/img/stock/*` (old, dark stock photos).

## Copy
- Plain, warm, Australian.
- The business is "Bookish Bundles". Each bundle is a gift box: a wrapped blind-date book, a drink, and cosy merch.
- Any bundle can be one-off or a 3/6/12 month subscription (save 5/10/15%, skip or cancel before the 20th).
- **No** "Book & Brew Box", **no** "build your box", **no** separate subscription plans.
- Emoji only sparingly in headings (max 1, optional).
