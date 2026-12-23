// Coordonnées et règles partagées par les pages, le panier et le pied de page.
export const EMAIL = 'plinestudio25@gmail.com';
export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Les prix viennent de Supabase en texte ou en nombre : « 80 », « 1 200 € », 1200.
export const formatPrice = (price) => String(price).replace('€', '').trim();
// Même lecture que le serveur (backend/server.js) pour que le total affiché soit celui payé.
export const priceValue = (price) =>
  parseFloat(String(price ?? '').replace(/[^\d.,]/g, '').replace(',', '.')) || 0;
export const formatChf = (amount) => `${Number.isInteger(amount) ? amount : amount.toFixed(2)} CHF`;

// Les emails partent en HTML : on neutralise tout ce que la personne a tapé.
export const escapeHtml = (text) =>
  String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
