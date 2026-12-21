require('dotenv').config();
const express = require('express');
const cors = require('cors');
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
const { createClient } = require('@supabase/supabase-js');

// Supabase admin client (service role pour écrire depuis le backend)
const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

const app = express();

// 1. Configuration CORS
const allowedOrigins = [
  'http://localhost:3000',
  'https://lootchy.github.io',
  'https://lootchy.github.io/PlineStudio'
];

app.use(cors({
  origin: function (origin, callback) {
    if (!origin) return callback(null, true);
    if (allowedOrigins.some(url => origin.includes(url) || url.includes(origin))) {
      callback(null, true);
    } else {
      console.log('🚫 CORS Bloqué pour :', origin);
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true
}));

app.use(express.json());

// ROUTE DE DEBUG
app.get('/', (req, res) => {
  res.send('Serveur Stripe Pline Studio est EN LIGNE 🟢');
});

// ============================================
// ROUTE 1 : CRÉER LA SESSION DE PAIEMENT STRIPE
// ============================================
app.post('/create-checkout-session', async (req, res) => {
  try {
    const { items, customerEmail } = req.body;

    // Le navigateur n'envoie que les ids : prix, nom, image et poids sont relus dans Supabase.
    const ids = [...new Set((Array.isArray(items) ? items : [])
      .map(item => item && item.id)
      .filter(id => id !== undefined && id !== null && id !== '')
      .map(String))];
    if (ids.length === 0) {
      return res.status(400).json({ error: 'Panier vide.' });
    }

    const { data: products, error: productsError } = await supabase
      .from('products')
      .select('id, name, price, weight, image_url, section')
      .in('id', ids);
    if (productsError) throw productsError;

    const parsePriceCents = (price) =>
      Math.round(parseFloat(String(price ?? '').replace(/[^\d.,]/g, '').replace(',', '.')) * 100);

    if (products.length !== ids.length ||
        products.some(p => p.section !== 'vente' || !(parsePriceCents(p.price) > 0))) {
      return res.status(400).json({ error: "Une des œuvres du panier n'est plus disponible." });
    }

    const totalWeightGrams = products.reduce((sum, p) => sum + (p.weight || 500), 0);
    const totalWeightKg = totalWeightGrams / 1000;

    const calculateShipping = (zone, method, weight) => {
      if (zone === 'FR') {
        if (method === 'standard') return weight <= 2 ? 600 : 1200;
        if (method === 'express')  return weight <= 2 ? 1500 : 2500;
      }
      if (zone === 'CH') {
        if (method === 'standard') return weight <= 2 ? 1800 : 3000;
        if (method === 'express')  return weight <= 2 ? 3500 : 5000;
      }
      return 2000;
    };

    const line_items = products.map(p => ({
      price_data: {
        currency: 'chf',
        product_data: {
          name: p.name,
          images: p.image_url ? [p.image_url] : [],
          metadata: { supabase_id: String(p.id) }
        },
        unit_amount: parsePriceCents(p.price),
      },
      quantity: 1,
    }));

    const origin = req.headers.origin;
    const returnUrl = origin && origin.includes('github.io')
      ? 'https://lootchy.github.io/PlineStudio'
      : 'http://localhost:3000';

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card', 'paypal'],
      customer_email: customerEmail,
      line_items: line_items,
      mode: 'payment',
      shipping_address_collection: { allowed_countries: ['FR', 'CH', 'BE', 'DE', 'IT', 'ES', 'NL', 'AT', 'LU'] },
      shipping_options: [
        {
          shipping_rate_data: {
            type: 'fixed_amount',
            fixed_amount: { amount: calculateShipping('FR', 'standard', totalWeightKg), currency: 'chf' },
            display_name: 'Standard France (Colissimo)',
            delivery_estimate: { minimum: { unit: 'business_day', value: 3 }, maximum: { unit: 'business_day', value: 5 } },
          },
        },
        {
          shipping_rate_data: {
            type: 'fixed_amount',
            fixed_amount: { amount: calculateShipping('FR', 'express', totalWeightKg), currency: 'chf' },
            display_name: 'Express France (Chronopost)',
            delivery_estimate: { minimum: { unit: 'business_day', value: 1 }, maximum: { unit: 'business_day', value: 2 } },
          },
        },
        {
          shipping_rate_data: {
            type: 'fixed_amount',
            fixed_amount: { amount: calculateShipping('CH', 'standard', totalWeightKg), currency: 'chf' },
            display_name: 'Suisse (La Poste Suisse)',
            delivery_estimate: { minimum: { unit: 'business_day', value: 2 }, maximum: { unit: 'business_day', value: 4 } },
          },
        },
        {
          shipping_rate_data: {
            type: 'fixed_amount',
            fixed_amount: { amount: calculateShipping('FR', 'standard', totalWeightKg), currency: 'chf' },
            display_name: 'Union Européenne (Mondial Relay)',
            delivery_estimate: { minimum: { unit: 'business_day', value: 5 }, maximum: { unit: 'business_day', value: 8 } },
          },
        },
      ],
      success_url: `${returnUrl}/?page=success&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url:  `${returnUrl}/?page=galerie`,
    });

    res.json({ url: session.url });

  } catch (error) {
    console.error('🔥 Erreur Stripe:', error);
    res.status(500).json({ error: error.message });
  }
});

// ============================================
// ROUTE 2 : RÉCUPÉRER LES DÉTAILS APRÈS PAIEMENT
//           + Déplacer automatiquement l'œuvre en portfolio
//           + Envoyer la newsletter
// ============================================
app.get('/payment-status/:sessionId', async (req, res) => {
  try {
    const sessionId = req.params.sessionId;
    const session   = await stripe.checkout.sessions.retrieve(sessionId);
    const lineItems = await stripe.checkout.sessions.listLineItems(sessionId, {
      expand: ['data.price.product']
    });

    // ─── Déplacer les œuvres vendues en portfolio (seulement si vraiment payé) ──
    for (const item of (session.payment_status === 'paid' ? lineItems.data : [])) {
      const product = item.price?.product;
      const supabaseId = product?.metadata?.supabase_id;
      if (supabaseId) {
        const { error } = await supabase
          .from('products')
          .update({ section: 'portfolio' })
          .eq('id', supabaseId);
        if (error) {
          console.error(`❌ Erreur mise à jour produit ${supabaseId}:`, error.message);
        } else {
          console.log(`✅ Produit ${supabaseId} déplacé en portfolio`);
        }
      }
    }

    res.json({
      status: session.payment_status,
      customerEmail: session.customer_details.email,
      customerName:  session.customer_details.name,
      amount:        session.amount_total / 100,
      address:       session.shipping_details?.address || session.customer_details?.address,
      phone:         session.customer_details?.phone,
      products:      lineItems.data
    });

  } catch (error) {
    console.error('Erreur lors de la récupération du statut:', error);
    res.status(500).json({ error: error.message });
  }
});

// ============================================
// ROUTE 3 : ENVOYER LA NEWSLETTER (appelée depuis AdminPanel)
// ============================================
app.post('/send-newsletter', async (req, res) => {
  try {
    // Réservé à l'admin connecté : sinon n'importe qui récupère la liste des emails.
    const token = (req.headers.authorization || '').replace(/^Bearer\s+/i, '');
    const { data: authData, error: authError } = token
      ? await supabase.auth.getUser(token)
      : { data: null, error: true };
    if (authError || !authData?.user) {
      return res.status(401).json({ success: false, error: 'Non autorisé' });
    }

    // Récupérer tous les abonnés
    const { data: subscribers, error } = await supabase
      .from('newsletter')
      .select('email');

    if (error) throw error;

    // Liste renvoyée uniquement à l'admin connecté ; l'envoi se fait via EmailJS dans l'AdminPanel
    res.json({
      success: true,
      count: subscribers.length,
      emails: subscribers.map(s => s.email)
    });

  } catch (error) {
    console.error('Erreur newsletter:', error);
    res.status(500).json({ error: error.message });
  }
});

const PORT = process.env.PORT || 4242;
app.listen(PORT, () => console.log(`🚀 Serveur lancé sur le port ${PORT}`));
