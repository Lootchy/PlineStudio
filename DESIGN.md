---
name: Pline-studio
description: Original paintings by Pauline, Lausanne, presented in a white marbling bath of pastel pigment and gold veins.
colors:
  white: "#ffffff"
  blush: "#fbf0ee"
  sage: "#edf4ef"
  lavender: "#f1ecf8"
  gold: "#d4af37"
  gold-hover: "#c49b25"
  gold-soft: "#f5ead0"
  gold-text: "#8a6d12"
  on-gold: "#2b2418"
  ink: "#3a3a3a"
  ink-soft: "#6b6560"
  alert: "#a5402d"
  pigment-rose: "#f3d2cc"
  pigment-mint: "#d5e8dc"
  pigment-sky: "#d6e4f3"
  pigment-lilac: "#e4dbf2"
  pigment-apricot: "#f8e1c8"
  pigment-straw: "#ecd58a"
  pigment-petal: "#f6e9f0"
typography:
  display:
    fontFamily: "Gloock, Georgia, serif"
    fontSize: "clamp(3rem, 7.4vw, 6rem)"
    fontWeight: 400
    lineHeight: 0.98
    letterSpacing: "-0.02em"
  headline:
    fontFamily: "Gloock, Georgia, serif"
    fontSize: "clamp(2.5rem, 5vw, 4.25rem)"
    fontWeight: 400
    lineHeight: 1
  title:
    fontFamily: "Gloock, Georgia, serif"
    fontSize: "clamp(1.75rem, 2.8vw, 2.5rem)"
    fontWeight: 400
    lineHeight: 1.05
  title-sheet:
    fontFamily: "Gloock, Georgia, serif"
    fontSize: "1.3rem"
    fontWeight: 400
    lineHeight: 1.15
  subtitle:
    fontFamily: "Schibsted Grotesk, Helvetica Neue, Arial, sans-serif"
    fontSize: "clamp(1.05rem, 1.6vw, 1.35rem)"
    fontWeight: 500
    letterSpacing: "0.01em"
  body-lg:
    fontFamily: "Schibsted Grotesk, Helvetica Neue, Arial, sans-serif"
    fontSize: "1.15rem"
    fontWeight: 400
    lineHeight: 1.55
  label:
    fontFamily: "Schibsted Grotesk, Helvetica Neue, Arial, sans-serif"
    fontSize: "1rem"
    fontWeight: 600
    letterSpacing: "0.01em"
  price:
    fontFamily: "Schibsted Grotesk, Helvetica Neue, Arial, sans-serif"
    fontSize: "1.05rem"
    fontWeight: 650
    fontFeature: "tnum"
  small:
    fontFamily: "Schibsted Grotesk, Helvetica Neue, Arial, sans-serif"
    fontSize: "0.85rem"
    fontWeight: 400
rounded:
  sheet: "3px"
  skeleton: "7px"
  pill: "999px"
spacing:
  edge: "clamp(20px, 5vw, 88px)"
  xs: "8px"
  sm: "12px"
  md: "18px"
  lg: "30px"
  xl: "40px"
  sheet-gap: "clamp(20px, 3vw, 40px)"
  section-end: "140px"
components:
  button-drop:
    backgroundColor: "{colors.gold}"
    textColor: "{colors.on-gold}"
    typography: "{typography.label}"
    rounded: "{rounded.pill}"
    padding: "0 30px 0 22px"
    height: "52px"
  button-drop-hover:
    backgroundColor: "{colors.gold-hover}"
  button-line:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
    padding: "0 24px 0 16px"
    height: "48px"
  button-line-hover:
    backgroundColor: "{colors.gold-soft}"
  bath-tool:
    backgroundColor: "rgba(255, 255, 255, 0.85)"
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
    padding: "0 16px"
    height: "44px"
  bath-tool-hover:
    backgroundColor: "{colors.gold-soft}"
  sheet:
    backgroundColor: "{colors.white}"
    rounded: "{rounded.sheet}"
    padding: "12px 12px 18px"
  sheet-add:
    backgroundColor: "{colors.gold}"
    textColor: "{colors.on-gold}"
    rounded: "{rounded.pill}"
    padding: "0 14px"
    height: "44px"
  sheet-add-hover:
    backgroundColor: "{colors.gold-hover}"
  sheet-add-added:
    backgroundColor: "{colors.white}"
    textColor: "{colors.gold-text}"
  sheet-more:
    backgroundColor: "{colors.lavender}"
    textColor: "{colors.ink}"
    rounded: "{rounded.sheet}"
  cart-float:
    backgroundColor: "{colors.white}"
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
    padding: "6px 8px"
    height: "52px"
  cart-float-count:
    backgroundColor: "{colors.gold}"
    textColor: "{colors.on-gold}"
    rounded: "{rounded.pill}"
    size: "36px"
  cart-float-action:
    backgroundColor: "{colors.gold-soft}"
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
    padding: "0 16px"
    height: "40px"
  cart-float-action-hover:
    backgroundColor: "{colors.gold}"
---

# Design System: Pline-studio

<!-- Recorded from the shipped site: Accueil.css (shared tokens in :root, base rules, buttons, fields, bath), Galerie.css, APropos.css, Contact.css, Navbar.css, Footer.css, Cart.css, PageLegale.css, Success.css, MarblingBath.js (drawing, clock, gestures), marbling.js (geometry), Ring.js, Dialog.js. See "Migration drift" under Do's and Don'ts for what is not in this world yet. -->

## Overview

**Creative North Star: "Floating pigment"**

The site is a marbling bath. The water is white; pastel pigment (rose, mint, sky, lilac, apricot, straw, petal) floats on it, every drop edged with a fine gold vein, and the visitor can drop and comb it into patterns that never repeat, the way each canvas exists once. Content is lifted out of the bath as white paper sheets, slightly tilted, casting soft warm shadows onto pastel grounds below.

Gold is the house colour (#d4af37). It fills the primary action and the add-to-cart button, rings each drop as it lands, follows the stylus, counts the cart, and flies to the cart when a work is added. Gold set as text darkens to Gold Text (#8a6d12) so it stays legible on light grounds. Display type is Gloock, a high-contrast serif with the weight of a printed plate title; text is Schibsted Grotesk, plain and warm. Marks are drawn rings (a drop seen from above) and a combed wave edge, never decorative glyphs.

Every gesture answers visibly: a drop spreads with a gold ripple, a button confirms with a pop and a ring, the cart count bumps. Grounds stay light (white and pastel); the world never goes dark or saturated.

**Key Characteristics:**
- White marbling bath, full-bleed, with pastel pigment and gold veins the visitor drops and combs.
- Content lifted out on tilted white paper sheets with long, soft, gold-tinted shadows.
- Gold filled actions with dark text; gold text darkened to #8a6d12.
- Pastel section grounds: blush under the works, sage for the studio, lavender for the gallery sheet.
- Gloock display over Schibsted Grotesk text; pill-shaped controls; ring mark leading navigation buttons.
- Every interaction gives a visible, gold-accented response, kept under reduced motion.

## Colors

A light palette of white water, pastel grounds and one warm gold.

### Primary
- **House Gold** (#d4af37): fill of the drop button, add-to-cart button and cart count; stylus ring, drop ripple, flyer dot, line-button stroke, sheet-added border, ring mark on paper.
- **Gold Hover** (#c49b25): hover fill of gold buttons.
- **Gold Text** (#8a6d12): gold as text on light grounds (second title word, prices, added state, inline links), bath-tool icons, and the focus outline.
- **Gold Soft** (#f5ead0): hover wash of line buttons and bath tools, the cart pill's action, text selection.
- **On Gold** (#2b2418): text on every gold fill.

### Pastel grounds
- **Blush** (#fbf0ee): page ground below the bath (sheets row and painting plate), image wells under loaded works, shimmer base.
- **Sage** (#edf4ef): the studio section and its wave edge.
- **Lavender** (#f1ecf8): the gallery sheet and the shimmer highlight.

### Neutral
- **White** (#ffffff): the bath water, every sheet and print mount, the cart pill, the added button.
- **Ink** (#3a3a3a): headings and primary text.
- **Ink Soft** (#6b6560): subtitles, year lines, prose, hints, field placeholders.
- **Alert** (#a5402d): form errors only, as text and as the field line.

### Pigments (bath canvas only)
- **Rose** (#f3d2cc), **Mint** (#d5e8dc), **Sky** (#d6e4f3), **Lilac** (#e4dbf2), **Apricot** (#f8e1c8), **White** (#ffffff), **Straw** (#ecd58a), **Petal** (#f6e9f0): grouped in `MarblingBath.js` into six three-pigment chords (outer, ring, heart). White never floats as a mass on the white water: it only lands as a small drop between two rings, which the next drop squeezes into a thin filet. House Gold fills two accent drops in the opening composition and the heart of two click chords, painted with a fixed metallic gradient (#f1dc98 to #c39d2a) so it shimmers as it is combed. Every drop edge carries a gold vein: a 0.75px stroke of a deeper metallic gradient at 0.55 opacity. Edges are smoothed with quadratic curves through segment midpoints. Wide strokes per drop are refused: they drop the animation to 20fps.

### Named Rules
**The Gold Fill Rule.** Gold fills carry On Gold (#2b2418) text, never white. Gold used as text is always Gold Text (#8a6d12), never #d4af37.

**The Light Ground Rule.** Every ground is white or a pastel (blush, sage, lavender). No dark or saturated surface anywhere in the world.

## Typography

**Display Font:** Gloock (Georgia, serif fallback), self-hosted woff2, weight 400 only, `text-wrap: balance` on all headings. It carries the plate-title gravity of a printed catalogue.
**Text Font:** Schibsted Grotesk (Helvetica Neue, Arial fallback), variable 400 to 900, self-hosted. Warm, plain, used for everything that is not a heading.

### Hierarchy
- **Display** (Gloock 400, clamp(3rem, 7.4vw, 6rem), line-height 0.98, -0.02em): the hero title over the bath, one per page; its second line is set in Gold Text.
- **Headline** (Gloock 400, clamp(2.5rem, 5vw, 4.25rem), line-height 1): section titles ("Peintures", "L'Art de Créer").
- **Title** (Gloock 400, clamp(1.75rem, 2.8vw, 2.5rem), line-height 1.05): the featured-works heading at the bath's lower edge.
- **Sheet Title** (Gloock 400, 1.3rem, line-height 1.15; 1.05rem under 760px): the name of a work on its sheet.
- **Subtitle** (Schibsted 500, clamp(1.05rem, 1.6vw, 1.35rem), +0.01em): the line under the display title.
- **Body Large** (Schibsted 400, 1.15rem, line-height 1.55 in the plate and 1.65 in the studio, measure 28ch to 44ch): section prose.
- **Label** (Schibsted 600, 0.92rem to 1rem, +0.01em): button text.
- **Price** (Schibsted 650, 1.05rem, tabular numerals, Gold Text): "1200 CHF".
- **Small** (Schibsted 400 to 500, 0.85rem to 0.88rem): year line, bath hint, bath tools.

## Layout

- **Edge:** one horizontal gutter for every section, `clamp(20px, 5vw, 88px)`.
- **Axis:** `--axis`, the edge or a centred 1200px column, whichever is larger. The menu, the footer, À propos and Contact share it, so titles and content start on the same line on wide screens.
- **Menu height:** `--nav-h`, 80px (70px up to 768px). The bar and the page offset both read it.
- **Hero bath:** full-bleed, `max(640px, 100svh - 80px)` tall (600px and `100svh - 70px` under 760px). Copy sits top-left (max `min(46rem, 52vw)`); pigment is seeded to the right of it on desktop and in a band below it on narrow screens.
- **Sheets row:** a grid of up to 4 columns (`--cols`, capped at 400px each), gap `clamp(20px, 3vw, 40px)`, pulled up 150px (112px on mobile) so the works rest on the bath's bottom edge above the fold, on a blush ground. Under 760px it becomes 2 columns, gap 16px.
- **Plate and studio:** two-column grids (340px plus 30rem; 4fr/6fr, max 1200px) with gaps `clamp(32px, 6vw, 96px)` and `clamp(32px, 7vw, 120px)`, collapsing to one column under 760px.
- **Cart pill:** fixed 24px from the bottom-right corner; centred 12px from the bottom on mobile.
- **Vertical rhythm:** sections close generously (96px under sheets, 140px under the plate, 120px top and 180px bottom in the studio). Inner steps run 4, 8, 12, 18, 30, 40px.
- **Breakpoints:** 760px (layout collapse) and 420px (sheet buttons drop their icon, the cart pill drops its label).

## Elevation & Depth

Depth is physical: white paper lifted off pastel grounds. Sheets and prints cast long, soft, gold-brown shadows with a negative spread, plus a tight contact shadow. There are no hard offset shadows.

**Shadow Vocabulary:**
- **Lift** (`0 22px 36px -24px rgba(120, 92, 30, 0.45), 0 2px 8px rgba(120, 92, 30, 0.08)`): every sheet, the plate print and the studio print at rest.
- **Lift, high** (`0 32px 46px -26px rgba(120, 92, 30, 0.55), 0 3px 10px rgba(120, 92, 30, 0.1)`): their hover.
- **Drop button** (`0 14px 26px -14px rgba(140, 105, 20, 0.7)`, hover `0 18px 32px -14px rgba(140, 105, 20, 0.8)`).
- **Cart pill** (`0 18px 36px -18px rgba(120, 92, 30, 0.55)`, hover `0 22px 40px -18px rgba(120, 92, 30, 0.7)`).
- **White halo** (text-shadow, `0 0 18px #fff, 0 0 4px #fff, 0 0 2px #fff` on the display title; `0 0 8px` to `0 0 16px` white at 0.95 on smaller text): every text block set on the live bath, so it stays legible over pigment.

### Named Rules
**The Lifted Sheet Rule.** Anything that carries content on paper is a white sheet: 3px corners, a paper margin around the image, a small rotation (-1.2deg to 2deg), and the Lift shadow. Hover rises 8px, mirrors its tilt, and takes Lift, high.

**The Halo Rule.** Text set on the live canvas always carries the white halo; text on flat grounds never does.

## Shapes

Two shapes only. Paper is nearly square-cornered (3px); every control is a full pill (999px). Images inside sheets are clipped to the paper margin at 4:5 (works, studio) or 5:4 (plate). The transition from blush into the sage studio uses a hand-drawn wave edge (an SVG path, 60px tall, filled sage), never a straight rule. Skeleton lines use a 7px radius.

## Components

Every component below answers its gesture; the shared motion grammar comes first.

### Motion & Feedback
One curve for almost everything: ease-out `cubic-bezier(0.16, 1, 0.3, 1)`. Motion is a feedback system: every gesture on the page has a visible, gold-accented answer.

- **Entrance:** the title words rise out of a mask (0.8s, delays 120ms and 260ms); subtitle, drop button and bath tools rise together (18px, 0.6s) at 0.5s; the featured heading fades at 0.5s. The bath composition seeds itself over 2.4s, fast then slowing.
- **Sheets:** lift in with stagger (46px and three times their tilt, 0.8s, 150ms plus 90ms per sheet).
- **Bath:** each drop spreads over 520ms (ease-out cubic) with a gold ripple (scale 0.4 to 9, 0.65s). The gold stylus ring follows the pointer and scales to 0.55 with a gold wash while combing.
- **Add to cart:** the button pops (0.5s), a gold ring escapes it (0.8s), the check icon spins in; a gold dot flies in an arc to the cart pill (0.65s), then the count bumps (0.45s). The pill itself floats in (0.5s).
- **Loading:** shimmer placeholders (blush to lavender, 1.6s linear); the image then fades and settles from scale 1.05 (0.7s fade, 1.2s scale).
- **Hover:** gold glint sweeps across the drop button (0.7s); ring marks rotate 90deg (180deg on the gallery sheet); sheets and prints lift.
- **Press:** buttons scale to 0.96 or 0.97.

#### Named Rules
**The Answer Rule.** Every interactive gesture produces a visible response within the gesture. A control that changes state silently is a defect.

**The Reduced Motion Rule.** Under `prefers-reduced-motion`, nothing travels or slides: entrances become a 0.5s fade, the glint, the flyer dot and hover lifts are removed. Responses that stay in place remain: the drop spread, the ripple, the bath seed, the add-to-cart pop and ring, and the count bump.

### Drop Button (primary)
The gold drop that leads to the gallery. Pill, 52px tall, House Gold fill, On Gold Schibsted 600 label, a white ring mark before the label, drop-button shadow. Hover: Gold Hover, deeper shadow, a white glint sweeps across, the ring turns 90deg and scales 1.1. Active: scale 0.97. Focus: 2px Gold Text outline, 3px offset. Busy (`aria-busy`, while a message is sent or the payment opens): Gold Hover fill, the ring turns continuously, still under reduced motion.

### Line Button with Ring Mark (secondary)
Transparent pill, 48px tall, 1.5px House Gold stroke, Ink text, gold ring mark (padding 0 24px 0 16px). Hover: Gold Soft wash, ring turns 90deg. Active: scale 0.97.

### Ring Mark
Three concentric SVG circles (r 10.5 and 6 stroked at 1.5, r 2.4 filled), `currentColor`, 1.15em. It is a drop seen from above and leads every navigation button. At 2.4rem it heads the gallery sheet.

### Lifted Sheet (work card)
White sheet (padding 12px 12px 18px; 8px 8px 14px on mobile), a 4:5 image, Gloock work name, small year line ("Réalisé en …"), Gold Text price in CHF, and a full-width add-to-cart pill. Tilts cycle -1.2deg, 0.8deg, -0.5deg, 1.4deg with staggered top offsets (0, 18, 6, 24px). Loading state: a shadowless sheet with shimmer blocks and lines.

### Add-to-cart Button
Full-width gold pill, 44px tall, shopping-bag icon and "Ajouter au panier" (0.92rem, 600, On Gold). Hover: Gold Hover. Active: scale 0.96. Confirmation: pop, escaping gold ring, check icon. Added state: white with a 1px gold border, Gold Text, check icon, "Dans le panier", disabled.

### Gallery Sheet
The last sheet in the row: Lavender, no image, a large gold ring and a Gloock 1.35rem "Découvrir la galerie". Spans the full row on mobile and lays out horizontally.

### Bath Tools
Pills on the bath, 44px tall, white at 0.85 with a gold border at 0.6, Ink text, Gold Text line icon: "Une goutte", "Recommencer". Hover: full gold border, Gold Soft fill, icon dips 2px. Active: scale 0.96.

### Floating Cart Pill
Appears bottom-right once the cart holds a work: white pill, 52px tall, gold border at 0.5, a 36px House Gold count circle, the label, and a Gold Soft "Voir le panier" pill that turns House Gold when the whole pill is hovered. Announced politely (`role="status"`). The count re-mounts to bump on each addition.

### Menu
A fixed bar of white water, `--nav-h` tall, with a soft gold-brown shadow and no blur. The name is set in Gloock 1.6rem, Gold Text, and is a button to the home page. Links are Schibsted 500 1rem, Ink. A comb stroke (a small gold wave, 6px tall) draws itself under a link from the left on hover and stays under the current page. Up to 768px, a 44px button opens a white panel that settles under the bar, with links in Gloock 1.6rem on 56px rows; Escape closes it and returns focus to the button.

### Footer
The page goes back into the white bath: White ground, topped by a 60px wave edge carrying a 1.25px House Gold vein. The studio name, pages, legal pages and newsletter sit in four columns (4/2/3/4), two under 1000px; on phones the pages and legal lists stay side by side. Links are Ink Soft and gain a gold underline on hover. The newsletter uses the shared field and a line button.

### Field
Writing lines on letter paper, shared by Contact, the newsletter and the cart (`.field` in Accueil.css). Schibsted 600 label above, a pale blush well, 3px top corners and a gold-brown line beneath (3:1 or more on white). Hover fills the well with Blush; focus turns it White with the Gold Text outline. Errors use Alert, with the message under the field.

### Dialog
One shell for everything that opens over a page (`Dialog.js`, with `.veil` and `.sheet-close` in Accueil.css): the work sheet, the cart, the legal pages. The veil is Blush at 0.9, never dark, and scrolls when the sheet is taller than the screen. The sheet rises 28px and fades in (0.6s). The close button is a 48px white pill with a gold border; hover washes it Gold Soft and turns the cross 90deg. Escape or a click on the veil closes it; focus stays inside, then returns to the control that opened it.

### Cart
A white sheet, 460px wide, anchored bottom-right where the cart pill floats; full width on phones. Each work shows its 4:5 thumbnail, Gloock name, Gold Text price and a 44px round remove button. Removing a work answers with a Gold Soft strip and an "Annuler" button, and the total bumps. The email uses the shared field, the payment the Drop Button. Errors appear in Alert under the control they concern, never in a browser alert.

### Legal Page
A straight white reading sheet, 780px wide, no tilt: Gloock title and section heads, Ink Soft text at 68ch or less, links in Ink with a gold underline. The close button follows the reading in its own gutter; under 760px the title stays pinned at the top beside it, so the button never covers the text.

### Order Page
Where Stripe sends the buyer back (`Success.js`). Same frame as Contact: the title on the bath, a straight white letter (38rem) below it. The letter holds one state at a time: checking (turning ring), paid, error, or no order. Once paid, it lists the works, the delivery and the total in Gold Text, and the bought works sit beside it as tilted prints (360px alone, 220px when several) while a drop falls in the bath. The error state always says what to do about the money, then offers "Réessayer" (Drop Button) and "Me contacter" (Line Button).

### Marbling Bath (signature)
A full-bleed canvas filled with white. Drops are polygons displaced by the ink-drop marbling equations; a click drops an eye (outer pigment, a small white drop, ring pigment, heart pigment at radii 1, 0.28, 0.62, 0.3, 110ms apart), echoing the ring mark; a drag combs it. Drops spread from a point over 520ms (radius eased out, not area) on one animation loop whose clock advances in capped steps, so a slow frame or a background tab slows a spread instead of skipping it. A spreading drop pushes only the drops that were already in the bath, never the ones that land after it. Opening composition is a fixed seed (mulberry32 seed 51): 11 ring clusters (8 on narrow screens) right of the copy, each cycling one chord with a white filet every other ring, two gold accent drops, then a back-and-forth comb (6 tines, 4 narrow) and one wave pass for feathering, laid in over 2.4s. Drops pushed fully out of the bath are removed, with a hard cap of 160 drops; device pixel ratio capped at 2; `cursor: none` with the gold stylus on pointer devices; `touch-action: pan-y` so scrolling still works on touch.

What keeps it fluid, and must stay: one animation loop only, however many drops fall; contour points kept dense near the gesture and sparse on straight runs (thinned as it moves, 40,000 at most); drops that have not moved keep their drawn path; far drops wait until their shift reaches 0.25px; pointer moves are grouped into at most a few strokes per frame; the bath pauses off screen. Photos of works are reduced to 1600px JPEG when uploaded in the admin (`Admin/lightPhoto.js`): camera originals freeze the opening animation.

## Do's and Don'ts

### Do:
- **Do** open a surface on the white bath, full-bleed, and lift content out of it onto pastel grounds below.
- **Do** carry content on white lifted sheets: 3px corners, slight tilt, the Lift shadow.
- **Do** fill primary actions with House Gold (#d4af37) and On Gold (#2b2418) text; set gold text in Gold Text (#8a6d12).
- **Do** use blush (#fbf0ee), sage (#edf4ef) and lavender (#f1ecf8) as section grounds.
- **Do** lead navigation buttons with the ring mark in gold.
- **Do** use Gloock 400 for headings and Schibsted Grotesk for everything else.
- **Do** use a 2px Gold Text focus outline, 3px offset.
- **Do** give every gesture a visible answer, and keep in-place answers under reduced motion.
- **Do** use the 0.16, 1, 0.3, 1 ease-out curve for lifts, fills and confirmations.

### Don't:
- **Don't** use dark or saturated grounds (the rejected teal bath and vermilion accent).
- **Don't** set white text on gold, or #d4af37 as text on a light ground.
- **Don't** put pigment colours in UI chrome; they belong to the canvas.
- **Don't** use hard offset shadows or square-cornered buttons.
- **Don't** set text over the live canvas without the white halo.
- **Don't** let anything travel across the screen under reduced motion.
- **Don't** add small uppercase labels above headings, or emoji and glyph characters as icons.

### Migration drift (known, not part of the system)
The admin still carries the previous look (cream grounds, Cormorant Garamond and Montserrat, #d4af37 as text, emoji icons), and `index.css` and `App.css` still set those fonts and the cream ground as page defaults. Tokens now live in `:root` in `Accueil.css`.
