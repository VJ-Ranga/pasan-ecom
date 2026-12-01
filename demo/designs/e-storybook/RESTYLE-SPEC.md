# E "Storybook": restyle of the v2 store (STYLE ONLY, layout locked)

Folder: `/home/vjranga/Documents/pasan ecom/demo/designs/e-storybook/`. This is an exact copy of the v2 shop (Bootstrap 5, Font Awesome, plain JS).
VJ likes how this site is organised: the sections, headings, slider, alignment, spacing, order of everything. **Do not change the layout.**
Change only the **look**: colours, fonts, icon style, button style, menu font, product card style, single-card style, borders and corners, shadows, backgrounds, small decorative details. The result should feel like a **book**: book-cover cards, paper pages, bookish details. Girly and soft. Not a library slip.

## Locked (must not change)
- The HTML structure, the order of sections, which sections exist, grid columns, element positions and alignment.
- The slider and its behaviour, header layout (logo/menu/icons positions), and footer layout.
- All JS behaviour (cart, options, filters, checkout logic) and all text copy. You may only swap icon classes, add decorative classes or wrappers that don't move anything, and edit CSS.
- Spacing scale and container widths. Keep them, or change by at most ±4px for polish.

## Allowed and wanted (the book theme)
- **Fonts:** headings in **Young Serif** (Google Fonts). Labels, prices, small meta (eyebrows, badges, ratings counts) in **Courier Prime**. Body and UI stay **Poppins**. Remove the Playfair italic accent look: style `em.accent` as Young Serif upright in the primary colour, with a soft pencil-yellow underline.
- **Palette:**

  | Token | Hex | Use |
  |---|---|---|
  | page | #FFF9F7 | page background |
  | paper | #FFFDFB | cards |
  | rose cover | #E9A5B5 | |
  | deep rose | #B84A6E | primary, keep |
  | plum ink | #3B1F2B | text, dark bands, keep |
  | lilac endpaper | #D9CCF2 | |
  | sage | #BFD5BA | |
  | pencil yellow | #EBC76A | highlights |
  | line | #EADBE0 | |
  | muted | #6E5F66 | |

- **Book cards** (product cards, plan cards, option cards, review cards, info cards):
  - Like a small hardback book.
  - A coloured **spine strip** on the left edge (6–8px, colours cycle rose / lilac / sage / yellow by index or `nth-child`).
  - Corners: square on the spine side, slightly rounded (6px) on the open side.
  - **Page edges:** 2–3 thin stacked lines on the right and bottom edges (box-shadow layers in paper and line colours), so it reads as pages.
  - Remove the generic soft blurred shadows.
  - On hover the card lifts 2px and the spine gets 2px wider.
  - Product images sit inside the cover with a thin paper border.
- **Badges:** look like small book-shop stickers or a ribbon bookmark (a thin ribbon hanging from the card top with a notched end) instead of rounded pills.
- **Buttons:**
  - Primary: deep rose, 6px radius, Poppins 500, a subtle inner "bookbinding" line (inset 0 0 0 2px rgba(255,255,255,.25)).
  - Secondary: paper with a plum outline.
  - The pill shapes become 6px-radius book-label shapes. Keep the sizes.
- **Header/menu:**
  - Same layout.
  - Menu font Poppins 500 with letter-spacing .02em.
  - The active/hover state is a pencil-yellow underline swipe.
  - Logo wordmark in Young Serif.
  - Dropdowns look like a paper card with a spine strip.
  - Announcement bar in plum with a thin dashed "stitch" line on its bottom edge.
- **Icons:**
  - Replace Font Awesome with **Phosphor Icons**, "light" weight: `<script src="https://unpkg.com/@phosphor-icons/web@2.1.1"></script>`, then `<i class="ph-light ph-book-open"></i>`.
  - Map every FA icon used to the closest Phosphor icon (cart → `ph-tote-simple`, user → `ph-user`, search → `ph-magnifying-glass`, menu → `ph-list`, truck → `ph-truck`, heart → `ph-heart`, gift → `ph-gift`, star → `ph-star-fill` for ratings, check → `ph-check`, arrows → `ph-arrow-right`, `ph-caret-down`, close → `ph-x`, coffee → `ph-coffee`, book → `ph-book-open`, whatsapp → `ph-whatsapp-logo`, instagram → `ph-instagram-logo`, and so on).
  - Keep each icon's size and position. Icons inside round circles become small square "bookplate" frames.
- **Section backgrounds:**
  - Keep which sections are coloured.
  - Use soft paper/endpaper tints with a very faint paper texture (CSS only, e.g. a subtle repeating-linear-gradient). No images.
- **Slider:** same slides and timing. Give its caption box a book-page style: a paper card with a spine strip instead of the dark gradient overlay. Keep the text readable.
- **Inputs:** paper background, plum 1.5px bottom border feel, 6px radius, a visible focus ring in deep rose.
- **WhatsApp float:** keep it, styled as a round green button with a thin paper ring.

## Quality
- Do not break responsive behaviour. Check 360px and 1280px: no horizontal scroll, same stacking as before.
- Focus states visible; respect reduced motion.
- No new emoji. No AI-slop gradients or glows.
- Run `node --check` on any JS you touch.
- A local server is already running: `http://localhost:8811/designs/e-storybook/index.html` (do not start another).
