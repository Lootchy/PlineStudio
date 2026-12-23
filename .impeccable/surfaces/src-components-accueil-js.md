---
version: 1
slug: "src-components-accueil-js"
primary_target: "src/components/Accueil.js"
related_targets: ["src/components/Accueil.css"]
---

# Accueil (home page)

Scope: home page body only (`src/components/Accueil.js` + `Accueil.css`). Navbar and footer stay untouched. Cart state lifts to `App.js` so works can be added from home.
Mode: Persuade. Audience: private buyers first (CH/EU), professionals second.
Job: see the works for sale immediately and add one to the cart, or go to the gallery.
Proof: live works for sale from Supabase (`products`, section `vente`), `src/assets/accueil_tableau.jpeg`, studio photo `src/assets/accueil.jpeg`.
Constraints: existing home copy kept word for word; studio photo kept; must not feel cold or minimal. French only.
Open: microcopy for the bath hint ("Cliquez pour déposer une goutte…") is UI help, not a claim.

## Direction contract

THESIS: The home page is a marbling bath in Pauline's own colours: the visitor drops and combs pigment that never repeats, the way every canvas exists once. It refuses the cream-and-gold "boutique artisanale" page and the white-cube gallery.

OWN-WORLD: Deep bath-water teal (#0b3a3c) as the drenched ground; pigments taken from her canvases: emerald, turquoise, white, ochre gold, one vermilion drop (her red acrylic tube) reserved for the primary action and prices. Lifted sheets on pale sea-glass paper carry content. Gloock display, Schibsted Grotesk text, ring-and-comb SVG marks.

STORY: The visitor sees living pigment and real paintings at once, understands these are unique originals from one painter, adds a work to the cart from the home page or opens the gallery, then meets the studio.

FIRST VIEWPORT: Full-bleed canvas bath under the navbar; "Créations Artisanales" in very large pale Gloock at left over the bath, "Peintures uniques" beneath, vermilion "Découvrir la galerie" button. Pigment seeded right of the text. The top edges of live works for sale rest on the bath's bottom edge as lifted sheets, visible above the fold.

FORM: Challenger "Floating pigment" (catalog medium-native-ebru-floated-pigment), chosen by the user over the assigned stall direction (grounded list position 7). seed:51d99b56e83ac595

FINISH: "unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance"
