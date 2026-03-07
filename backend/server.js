require('dotenv').config();
const express = require('express');
const cors = require('cors');
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);

const app = express();

// 1. Configuration CORS (Gardée telle quelle)
const clientURL = process.env.CLIENT_URL || 'http://localhost:3000';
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

    // 1. Calcul du poids total du panier
    // On part du principe que item.weight est en grammes
    const totalWeightGrams = items.reduce((sum, item) => {
      const weight = item.weight || 500; // 500g par défaut si non renseigné
      return sum + weight;
    }, 0);

    const totalWeightKg = totalWeightGrams / 1000;

    // 2. Fonction pour calculer les frais selon la zone et le poids
    // Tu peux modifier les prix ici
    const calculateShipping = (zone, method, weight) => {
      if (zone === 'FR') {
        if (method === 'standard') return weight <= 2 ? 600 : 1200; // 6€ si < 2kg, sinon 12€
        if (method === 'express') return weight <= 2 ? 1500 : 2500; // 15€ vs 25€
      }
      if (zone === 'CH') { // Suisse
        if (method === 'standard') return weight <= 2 ? 1800 : 3000; // 18€ vs 30€
        if (method === 'express') return weight <= 2 ? 3500 : 5000; // 35€ vs 50€
      }
      return 2000;
    };

    const line_items = items.map(item => {
      const unitAmount = Math.round(parseFloat(item.price.toString().replace('€', '').replace(',', '.')) * 100);
      return {
        price_data: {
          currency: 'eur',
          product_data: { name: item.name, images: item.image ? [item.image] : [] },
          unit_amount: unitAmount,
        },
        quantity: 1,
      };
    });

    const origin = req.headers.origin;
    const returnUrl = origin.includes('github.io') ? 'https://lootchy.github.io/PlineStudio' : 'http://localhost:3000';

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      customer_email: customerEmail,
      line_items: line_items,
      mode: 'payment',
      
      // On autorise France et Suisse
      shipping_address_collection: {
        allowed_countries: ['FR', 'CH'], 
      },

      // DYNAMIQUE : Les tarifs sont injectés selon le poids calculé au-dessus
      shipping_options: [
        {
          shipping_rate_data: {
            type: 'fixed_amount',
            fixed_amount: {
              amount: calculateShipping('FR', 'standard', totalWeightKg),
              currency: 'eur',
            },
            display_name: 'Standard France (Colissimo)',
            delivery_estimate: { minimum: { unit: 'business_day', value: 3 }, maximum: { unit: 'business_day', value: 5 } },
          },
        },
        {
          shipping_rate_data: {
            type: 'fixed_amount',
            fixed_amount: {
              amount: calculateShipping('FR', 'express', totalWeightKg),
              currency: 'eur',
            },
            display_name: 'Express France (Chronopost)',
            delivery_estimate: { minimum: { unit: 'business_day', value: 1 }, maximum: { unit: 'business_day', value: 2 } },
          },
        },
        {
          shipping_rate_data: {
            type: 'fixed_amount',
            fixed_amount: {
              amount: calculateShipping('CH', 'standard', totalWeightKg),
              currency: 'eur',
            },
            display_name: 'Standard Suisse',
            delivery_estimate: { minimum: { unit: 'business_day', value: 5 }, maximum: { unit: 'business_day', value: 8 } },
          },
        },
      ],

      success_url: `${returnUrl}/?page=success&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${returnUrl}/?page=galerie`,
    });

    res.json({ url: session.url });

  } catch (error) {
    console.error('🔥 Erreur Stripe:', error);
    res.status(500).json({ error: error.message });
  }
});

// ============================================
// ROUTE 2 : RÉCUPÉRER LES DÉTAILS APRÈS PAIEMENT
// ============================================
app.get('/payment-status/:sessionId', async (req, res) => {
  try {
    const sessionId = req.params.sessionId;
    const session = await stripe.checkout.sessions.retrieve(sessionId);
    const lineItems = await stripe.checkout.sessions.listLineItems(sessionId);

    res.json({
      status: session.payment_status,
      customerEmail: session.customer_details.email,
      customerName: session.customer_details.name,
      amount: session.amount_total / 100,
      // Récupération de l'adresse de livraison saisie par le client
      address: session.shipping_details?.address || session.customer_details?.address,
      phone: session.customer_details?.phone,
      products: lineItems.data
    });
  } catch (error) {
    console.error('Erreur lors de la récupération du statut:', error);
    res.status(500).json({ error: error.message });
  }
});

const PORT = process.env.PORT || 4242;
app.listen(PORT, () => console.log(`🚀 Serveur lancé sur le port ${PORT}`));