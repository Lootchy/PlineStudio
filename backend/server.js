require('dotenv').config();
const express = require('express');
const cors = require('cors');
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);

const app = express();

// Configuration CORS (Autorise ton site à parler au serveur)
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
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true
}));

app.use(express.json());

// ============================================
// ROUTE 1 : CRÉER LA SESSION DE PAIEMENT STRIPE
// ============================================
app.post('/create-checkout-session', async (req, res) => {
  const { cart } = req.body;
  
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

  try {
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: lineItems,
      mode: 'payment',
      shipping_address_collection: {
        allowed_countries: ['FR', 'BE', 'CH', 'LU'], // Pays livrables
      },
      phone_number_collection: {
        enabled: true, // Demande le téléphone
      },
      success_url: `${clientURL}/?page=success&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${clientURL}/?page=galerie`,
    });

    res.json({ id: session.id });
  } catch (error) {
    console.error('Erreur Stripe:', error);
    res.status(500).json({ error: 'Erreur création session' });
  }
});

// ============================================
// ROUTE 2 : RÉCUPÉRER LES DÉTAILS APRÈS PAIEMENT
// ============================================
app.get('/payment-status/:sessionId', async (req, res) => {
  try {
    const sessionId = req.params.sessionId;
    
    // 1. Récupérer la session (infos client, montant)
    const session = await stripe.checkout.sessions.retrieve(sessionId);
    
    // 2. Récupérer les produits achetés (Line Items)
    const lineItems = await stripe.checkout.sessions.listLineItems(sessionId);

    res.json({
      status: session.payment_status,
      customerEmail: session.customer_details.email,
      customerName: session.customer_details.name,
      amount: session.amount_total / 100,
      address: session.shipping_details?.address || session.customer_details?.address,
      phone: session.customer_details?.phone,
      products: lineItems.data // On renvoie la liste des produits au front
    });
  } catch (error) {
    console.error('Erreur récupération session:', error);
    res.status(500).json({ error: 'Erreur récupération session' });
  }
});

// Lancement du serveur
const PORT = process.env.PORT || 4242;
app.listen(PORT, () => {
  console.log(`🚀 Serveur backend (Stripe only) sur le port ${PORT}`);
});