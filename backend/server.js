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

    const { items, customerEmail } = req.body;

    // --- SÉCURITÉ ANTI-CRASH ---
    if (!items) {
      console.error("❌ Erreur: 'items' manquant");
      return res.status(400).json({ error: "Panier introuvable" });
    }
    if (!Array.isArray(items) || items.length === 0) {
      console.error("❌ Erreur: Panier vide");
      return res.status(400).json({ error: "Le panier est vide" });
    }
    // ---------------------------

    // ✅ FIX URL DE RETOUR (C'est ici qu'on répare le 404)
    // On récupère l'origine (ex: https://lootchy.github.io)
    let returnUrl = req.headers.origin || clientURL;
    
    // Si on est sur GitHub Pages, on doit ajouter le nom du projet '/PlineStudio'
    // sinon ça renvoie à la racine qui n'existe pas.
    if (returnUrl.includes('github.io') && !returnUrl.includes('PlineStudio')) {
      returnUrl += '/PlineStudio';
    }

    console.log("🔗 URL de retour calculée :", returnUrl);

    const lineItems = items.map((product) => {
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
            name: product.name,
            images: [product.image],
            description: `Artisanat - ${product.category}`,
          },
          unit_amount: Math.round(unitAmount * 100),
        },
        quantity: 1,
      };
    });

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      customer_email: customerEmail,
      line_items: lineItems,
      mode: 'payment',
      shipping_address_collection: {
        allowed_countries: ['FR', 'BE', 'CH', 'LU'],
      },
      phone_number_collection: {
        enabled: true,
      },
      // On utilise notre returnUrl corrigée
      success_url: `${returnUrl}/?page=success&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${returnUrl}/?page=galerie`,
    });

    console.log("✅ Session Stripe créée:", session.id);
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