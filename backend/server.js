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
// Chaque site autorisé, et l'adresse où Stripe renvoie le client après le paiement.
const SITES = {
  'https://plinestudio.ch': 'https://plinestudio.ch',
  'https://www.plinestudio.ch': 'https://plinestudio.ch',
  'https://plinestudio-site.onrender.com': 'https://plinestudio-site.onrender.com', // pour tester avant le domaine
  'https://lootchy.github.io': 'https://lootchy.github.io/PlineStudio', // ancienne adresse
  'http://localhost:3000': 'http://localhost:3000',
};

app.use(cors({
  origin: function (origin, callback) {
    if (!origin) return callback(null, true);
    if (Object.hasOwn(SITES, origin)) {
      callback(null, true);
    } else {
      console.log('🚫 CORS Bloqué pour :', origin);
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true
}));

// ============================================
// ENREGISTRER UNE VENTE
// Appelé par Stripe (webhook) et par la page de confirmation. Ce qui est déjà
// fait est noté sur le paiement Stripe : rien n'est refait si on rappelle.
// ============================================
const EMAILJS = {
  service: 'service_dbld4x9',
  publicKey: 'jfqgj4uQ-XdvWp_JP',
  privateKey: process.env.EMAILJS_PRIVATE_KEY, // sans elle, c'est la page de confirmation qui envoie
  clientTemplate: 'template_f2cbd3y',
  atelierTemplate: 'template_i3869up',
};
const ATELIER_EMAIL = 'plinestudio25@gmail.com';

const sendEmail = async (template, params) => {
  const response = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      service_id: EMAILJS.service,
      template_id: template,
      user_id: EMAILJS.publicKey,
      accessToken: EMAILJS.privateKey,
      template_params: params,
    }),
  });
  if (!response.ok) throw new Error(`EmailJS ${response.status} : ${await response.text()}`);
};

// Les emails partent en HTML : on neutralise ce que le client a saisi chez Stripe.
const escapeHtml = (text) =>
  String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

const orderEmails = (session, items, alreadySold) => {
  const customer = session.customer_details || {};
  const addr = session.shipping_details?.address || customer.address || {};
  const amount = session.amount_total / 100;
  const phone = customer.phone || 'Non renseigné';
  const addressHTML = [
    addr.line1,
    addr.line2,
    [addr.postal_code, addr.city].filter(Boolean).join(' '),
    addr.country,
  ].filter(Boolean).map(escapeHtml).join('<br>');
  const productsHTML = items
    .map(item => `<li><strong>${escapeHtml(item.description)}</strong> (Quantité: ${item.quantity})</li>`)
    .join('');
  const warningHTML = alreadySold.length === 0 ? '' : `
    <p><strong>⚠️ À vérifier : ${alreadySold.map(escapeHtml).join(', ')} n'était déjà plus en vente au moment du paiement. L'œuvre a peut-être été vendue deux fois.</strong></p>`;

  return {
    client: {
      to_name: customer.name || 'Client',
      to_email: customer.email,
      amount,
      shipping_address: addressHTML,
      product_list: productsHTML,
      phone,
    },
    atelier: {
      subject: `💰 Nouvelle commande : ${amount} CHF`,
      title: 'Action requise : Préparation Commande',
      to_email: ATELIER_EMAIL,
      html_content: `${warningHTML}
    <div style="background: #fff3cd; padding: 10px; text-align: center; margin-bottom: 20px;">
      <strong>💰 Montant payé : ${amount} CHF</strong>
    </div>
    <p><strong>Client :</strong> ${escapeHtml(customer.name || 'Non renseigné')} (<a href="mailto:${escapeHtml(customer.email)}">${escapeHtml(customer.email)}</a>)</p>
    <p><strong>Téléphone :</strong> ${escapeHtml(phone)}</p>
    <h3>📍 Adresse de livraison :</h3>
    <div style="background: #fdfbf7; padding: 10px; border: 1px solid #ddd;">${addressHTML}</div>
    <h3>📦 Produits :</h3>
    <ul>${productsHTML}</ul>`,
    },
  };
};

const listItems = async (sessionId) =>
  (await stripe.checkout.sessions.listLineItems(sessionId, { expand: ['data.price.product'] })).data;

const processSale = async (sessionId) => {
  const session = await stripe.checkout.sessions.retrieve(sessionId, { expand: ['payment_intent'] });
  if (session.payment_status !== 'paid') return;
  const items = await listItems(sessionId);
  const payment = session.payment_intent;
  const done = { ...payment.metadata };
  const note = async (metadata) => {
    Object.assign(done, metadata);
    await stripe.paymentIntents.update(payment.id, { metadata });
  };

  // 1. Les œuvres payées quittent la vente.
  if (!done.vente_enregistree) {
    const alreadySold = [];
    for (const item of items) {
      const id = item.price?.product?.metadata?.supabase_id;
      if (!id) continue;
      const { data, error } = await supabase
        .from('products')
        .update({ section: 'portfolio' })
        .eq('id', id)
        .eq('section', 'vente')
        .select('id');
      if (error) throw new Error(`Œuvre ${id} non mise à jour : ${error.message}`);
      if (data.length === 0) alreadySold.push(item.description);
      else console.log(`✅ Œuvre ${id} déplacée en portfolio`);
    }
    if (alreadySold.length) console.error('⚠️ Œuvre payée mais déjà vendue :', alreadySold.join(', '), sessionId);
    // Stripe limite une valeur à 500 caractères.
    await note({ vente_enregistree: 'oui', deja_vendue: alreadySold.join(' | ').slice(0, 500) });
  }

  // 2. Les emails, un par seconde au plus (limite d'EmailJS).
  if (!EMAILJS.privateKey) return;
  const emails = orderEmails(session, items, (done.deja_vendue || '').split(' | ').filter(Boolean));
  if (!done.email_atelier) {
    await sendEmail(EMAILJS.atelierTemplate, emails.atelier);
    await note({ email_atelier: 'oui' });
    await new Promise(resolve => setTimeout(resolve, 1100));
  }
  if (!done.email_client) {
    await sendEmail(EMAILJS.clientTemplate, emails.client);
    await note({ email_client: 'oui' });
  }
};

// Stripe et la page de confirmation arrivent souvent en même temps : une seule passe à la fois.
const salesInProgress = new Map();
const recordSale = (sessionId) => {
  if (!salesInProgress.has(sessionId)) {
    salesInProgress.set(sessionId, processSale(sessionId).finally(() => salesInProgress.delete(sessionId)));
  }
  return salesInProgress.get(sessionId);
};

// ============================================
// ROUTE 0 : STRIPE PRÉVIENT QU'UN PAIEMENT EST PASSÉ
// Même si le client a fermé la page. En cas d'échec (500), Stripe réessaie pendant 3 jours.
// À placer avant express.json() : la signature se vérifie sur le texte brut.
// ============================================
app.post('/stripe-webhook', express.raw({ type: 'application/json' }), async (req, res) => {
  if (!process.env.STRIPE_WEBHOOK_SECRET) {
    console.error('❌ STRIPE_WEBHOOK_SECRET manque dans la configuration du serveur');
    return res.status(503).send('Webhook non configuré');
  }

  let event;
  try {
    event = stripe.webhooks.constructEvent(req.body, req.headers['stripe-signature'], process.env.STRIPE_WEBHOOK_SECRET);
  } catch (error) {
    console.error('❌ Webhook refusé :', error.message);
    return res.status(400).send('Signature invalide');
  }

  try {
    if (['checkout.session.completed', 'checkout.session.async_payment_succeeded'].includes(event.type)) {
      await recordSale(event.data.object.id);
    }
    res.json({ received: true });
  } catch (error) {
    console.error('🔥 Vente non enregistrée, Stripe va réessayer :', error);
    res.status(500).send('Vente non enregistrée');
  }
});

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

    const returnUrl = SITES[req.headers.origin] || 'https://plinestudio.ch';

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card', 'paypal'],
      customer_email: customerEmail,
      line_items: line_items,
      mode: 'payment',
      // Une page de paiement oubliée ne permet pas d'acheter une œuvre vendue entre-temps (30 min, le minimum de Stripe).
      expires_at: Math.floor(Date.now() / 1000) + 31 * 60,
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
//           + Enregistrer la vente, si Stripe ne l'a pas déjà fait faire
// ============================================
app.get('/payment-status/:sessionId', async (req, res) => {
  try {
    const sessionId = req.params.sessionId;
    const session   = await stripe.checkout.sessions.retrieve(sessionId);
    const products  = await listItems(sessionId);

    if (session.payment_status === 'paid') {
      recordSale(sessionId).catch(error => console.error('🔥 Vente non enregistrée :', error));
    }

    res.json({
      status: session.payment_status,
      customerEmail: session.customer_details.email,
      customerName:  session.customer_details.name,
      amount:        session.amount_total / 100,
      address:       session.shipping_details?.address || session.customer_details?.address,
      phone:         session.customer_details?.phone,
      products,
      emailsByServer: Boolean(EMAILJS.privateKey)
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
