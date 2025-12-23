require('dotenv').config();
const express = require('express');
const cors = require('cors');
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);

const app = express();

// 1. Configuration CORS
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

// ============================================
// ROUTE DE DEBUG
// ============================================
app.get('/', (req, res) => {
  res.send('Serveur Stripe Pline Studio est EN LIGNE 🟢');
});

// ============================================
// ROUTE 1 : CRÉER LA SESSION DE PAIEMENT STRIPE
// ============================================
app.post('/create-checkout-session', async (req, res) => {
  try {
    console.log("🛒 Réception demande paiement. Body:", req.body);

    // ✅ FIX : On récupère 'items' (comme envoyé par Cart.js) et non 'cart'
    const { items, customerEmail } = req.body;

    // --- SÉCURITÉ ANTI-CRASH ---
    if (!items) {
      console.error("❌ Erreur: 'items' manquant dans la requête");
      return res.status(400).json({ error: "Panier introuvable (items missing)" });
    }
    if (!Array.isArray(items) || items.length === 0) {
      console.error("❌ Erreur: Panier vide");
      return res.status(400).json({ error: "Le panier est vide" });
    }
    // ---------------------------

    const lineItems = items.map((product) => {
      // Nettoyage du prix (si c'est "25€" ou "25,00", on veut le nombre)
      let unitAmount = 0;
      if (typeof product.price === 'string') {
          unitAmount = parseFloat(product.price.replace('€', '').replace(',', '.'));
      } else {
          unitAmount = product.price;
      }

      return {
        price_data: {
          currency: 'eur',
          product_data: {
            name: product.name, // Cart.js envoie 'name', pas 'title'
            images: [product.image],
            description: `Artisanat - ${product.category}`,
          },
          unit_amount: Math.round(unitAmount * 100), // Conversion en centimes
        },
        quantity: 1,
      };
    });

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      customer_email: customerEmail, // On passe l'email du client à Stripe
      line_items: lineItems,
      mode: 'payment',
      shipping_address_collection: {
        allowed_countries: ['FR', 'BE', 'CH', 'LU'],
      },
      phone_number_collection: {
        enabled: true,
      },
      // Url de redirection dynamique
      success_url: `${req.headers.origin || clientURL}/?page=success&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${req.headers.origin || clientURL}/?page=galerie`,
    });

    console.log("✅ Session Stripe créée:", session.id);
    
    // ✅ FIX : Cart.js attend une propriété { url: ... } pour faire la redirection
    res.json({ url: session.url });

  } catch (error) {
    console.error('🔥 Erreur CRITIQUE Stripe:', error);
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
      address: session.shipping_details?.address || session.customer_details?.address,
      phone: session.customer_details?.phone,
      products: lineItems.data
    });
  } catch (error) {
    console.error('Erreur récupération session:', error);
    res.status(500).json({ error: 'Erreur récupération session' });
  }
});

const PORT = process.env.PORT || 4242;
app.listen(PORT, () => {
  console.log(`🚀 Serveur backend (Stripe only) sur le port ${PORT}`);
});