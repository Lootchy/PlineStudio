# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Primary: private art buyers.** People in Switzerland and the EU looking for an original painting for their home, who want to know the artist behind it before buying. Sales come first.
- **Secondary: art professionals.** Gallerists, exhibition curators and interior designers who look at the full body of work (portfolio and archives) to decide on a show, a collaboration or a recommendation.

## Product Purpose

Pline-studio is the website of Pauline, a painter based in Lausanne. It exists to sell her original works directly and to present her body of work. Success means a visitor buys a piece online, or a professional comes away convinced enough to get in touch.

## Positioning

A real, local artist selling one-of-a-kind pieces directly. Every work is unique, there is no reseller between buyer and painter, and visitors deal with Pauline herself, in Lausanne. The Earth runs through the work (biodiversity, geology, material, the rhythm of the brushstroke), but what the site must convey first is that this is a specific person and her studio, not an anonymous shop.

## Operating Context

- Visitors arrive at the home page, then browse the gallery in two sections: **En vente** (available works, price in CHF, add to cart) and **Portfolio** (past works and exhibitions, with year, not for sale).
- Each work opens a detail view: image, title, year, description, price if for sale.
- Purchase: cart, then Stripe Checkout in CHF (Express backend `backend/server.js`), then a success page.
- Shipping to Switzerland (La Poste Suisse, tracked or registered) and EU countries; customs duties outside Switzerland are paid by the buyer.
- Contact form (EmailJS) to plinestudio25@gmail.com; newsletter sign-up in the footer (Supabase).
- A private admin area (`?page=admin`, Supabase Auth) where Pauline manages works and the newsletter.

## Capabilities and Constraints

- Stack in place: React 19 (Create React App), state-based routing (no router), Supabase (products table, image storage, auth, newsletter), Stripe, EmailJS. Site deployed as a Render static site at https://plinestudio.ch, payment server on Render (`plinestudio.onrender.com`).
- Site language: French only.
- Prices in CHF, no VAT (seller is not registered for VAT, art. 10 LTVA). Swiss law applies; legal pages (mentions légales, CGV, shipping policy) live in the footer.
- Terminology: "œuvre", "peinture", "En vente", "Portfolio", "Panier".
- **Undecided:** the data model has an `argile` (clay/ceramics) category, but it is not confirmed for sale; it stays hidden until Pauline decides. Custom commissions are mentioned on the Contact page ("commande personnalisée") but not confirmed as an offer.

## Brand Commitments

- Name: **Pline-studio** (spelled this way in the copy; `Pline Studio` in the HTML title).
- Voice: **first person, as Pauline ("je")**, warm and direct.
- Location: Lausanne, Switzerland.
- **Palette: gold, white and pastels (binding).** Confirmed by the user on 2026-12-21 after rejecting a dark teal / vermilion home page: "on est censé être sur du gold/blanc/pastel". No dark or saturated grounds; the house gold is #d4af37.
- **Interactions must give visible feedback and motion** (user, 2026-12-21: the page "manque d'animation, de feedback").

## Evidence on Hand

- Real works and their photos: Supabase `products` table and `products-images` bucket.
- Studio and painting photos: `src/assets/accueil.jpeg`, `src/assets/accueil_tableau.jpeg`.
- Confirmed figures: **more than 10 years of painting, 50+ unique works.**
- Artist statement: the text on the About page (`src/components/APropos.js`).
- Do not invent: testimonials, press coverage, exhibitions, collectors, awards. None are on hand. The Instagram/Pinterest links currently point to the platforms' home pages, not to real accounts.

## Product Principles

1. **Pauline first.** The visitor should feel they are buying from a person and a studio, not from a catalogue.
2. **The work leads.** The paintings carry the site; interface and text stay in the background.
3. **Uniqueness is literal.** Each piece exists once; availability, price and what happens after purchase must be clear and honest.
4. **Trust on a small scale.** Clear terms, prices in CHF, shipping and legal pages visible: a buyer must not hesitate because the site looks amateur or vague.
5. **The portfolio must convince professionals** without getting in the way of buyers.
