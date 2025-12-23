require('dotenv').config();
const express = require('express');
const cors = require('cors');
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);

const app = express();

// 1. Configuration CORS plus robuste
const clientURL = process.env.CLIENT_URL || 'http://localhost:3000';
const allowedOrigins = [
  'http://localhost:3000',
  'https://lootchy.github.io',
  'https://lootchy.github.io/PlineStudio'
];

app.use(cors({
  origin: function (origin, callback) {
    // Autoriser les requêtes sans origine (comme Postman ou applications mobiles)
    if (!origin) return callback(null, true);
    
    // Vérifier si l'origine est autorisée
    const isAllowed = allowedOrigins.some(url => origin.includes(url) || url.includes(origin));
    
    if (isAllowed) {
      callback(null, true);
    } else {
      console.log('🚫 CORS Bloqué pour :', origin);
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true
}));

// 2. Parser JSON (Vital pour lire le body)
app.use(express.json());

// ============================================
// ROUTE DE DEBUG (Pour tester si le serveur est en vie)
// ============================================
app.get('/', (req, res) => {
  res.send('Serveur Stripe Pline Studio est EN LIGNE 🟢');
});

// ============================================
// ROUTE 1 : CRÉER LA SESSION DE PAIEMENT STRIPE
// ============================================
app.post('/create-checkout-session', async (req, res) => {
  try {
    console.log("🛒 Réception demande paiement. Body:", req.body); // LOG IMPORTANT

    const { cart } = req.body;

    // --- SÉCURITÉ ANTI-CRASH ---
    if (!cart) {
      console.error("❌ Erreur: Panier manquant dans la requête");
      return res.status(400).json({ error: "Panier introuvable (cart is undefined)" });
    }

    if (!Array.isArray(cart) || cart.length === 0) {
      console.error("❌ Erreur: Panier vide ou format incorrect");
      return res.status(400).json({ error: "Le panier est vide" });
    }
    // ---------------------------
  
    const lineItems = cart.map((product) => ({
      price_data: {
        currency: 'eur',
        product_data: {
          name: product.title,
          images: [product.image],
        },
        unit_amount: Math.round(product.price * 100),
      },
      quantity: 1,
    }));

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: lineItems,
      mode: 'payment',
      shipping_address_collection: {
        allowed_countries: ['FR', 'BE', 'CH', 'LU'],
      },
      phone_number_collection: {
        enabled: true,
      },
      // On utilise clientURL défini plus haut ou l'origine de la requête
      success_url: `${req.headers.origin || clientURL}/?page=success&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${req.headers.origin || clientURL}/?page=galerie`,
    });

    console.log("✅ Session Stripe créée:", session.id);
    res.json({ id: session.id });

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