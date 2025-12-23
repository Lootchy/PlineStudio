require('dotenv').config();
const express = require('express');
const cors = require('cors');
const clientURL = process.env.CLIENT_URL || 'http://localhost:3000';
// Initialisation de Stripe et Nodemailer
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
const nodemailer = require('nodemailer');

const app = express();

const allowedOrigins = [
  'http://localhost:3000',               // Ton ordinateur
  'https://lootchy.github.io',           // Ton site GitHub Pages
  'https://lootchy.github.io/PlineStudio' // Variante avec le dossier (par sécurité)
];

// Middleware
app.use(cors({
  origin: function (origin, callback) {
    if (!origin) return callback(null, true);
    
    if (allowedOrigins.some(url => origin.includes(url) || url.includes(origin))) {
      callback(null, true);
    } else {
      console.log("🚫 CORS Bloqué pour :", origin);
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true
}));

app.use(express.json());

// Configuration email
const transporter = nodemailer.createTransport({
  host: 'smtp.gmail.com',
  port: 465,
  secure: true,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  },
  connectionTimeout: 10000, 
  greetingTimeout: 10000,
  socketTimeout: 10000
});

transporter.verify(function (error, success) {
  if (error) {
    console.log('❌ Erreur de connexion SMTP :', error);
  } else {
    console.log('✅ Serveur prêt à envoyer des emails');
  }
});

app.get('/', (req, res) => {
  res.json({ message: 'Backend Atelier d\'Art - OK ✅' });
});

// ============================================
// ROUTE 1 : CRÉATION DE LA SESSION DE PAIEMENT
// ============================================
app.post('/create-checkout-session', async (req, res) => {
  const { items, customerEmail } = req.body;

  try {
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      customer_email: customerEmail,
      
      shipping_address_collection: {
        allowed_countries: ['FR', 'CH'], // Ajoute tes pays ici
      },
      phone_number_collection: {
        enabled: true,
      },

      line_items: items.map(item => ({
        price_data: {
          currency: 'eur',
          product_data: {
            name: item.name,
            description: `Artisanat - ${item.category}`, 
          },
          unit_amount: Math.round(parseFloat(String(item.price).replace('€', '').replace(',', '.')) * 100),
        },
        quantity: 1,
      })),
      mode: 'payment',
      success_url: `${clientURL}/?page=success&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${clientURL}/?page=galerie`,
    });

    res.json({ url: session.url });

  } catch (error) {
    console.error('Erreur Stripe:', error);
    res.status(500).json({ error: error.message });
  }
});

// ============================================
// ROUTE 2 : CONFIRMATION & ENVOI DES EMAILS
// ============================================
app.get('/payment-status/:sessionId', async (req, res) => {
  try {
    // On récupère la session et on demande à Stripe de nous donner les produits (line_items)
    const session = await stripe.checkout.sessions.retrieve(req.params.sessionId, {
      expand: ['line_items']
    });
    
    // Si le paiement est validé, on envoie les mails
    if (session.payment_status === 'paid') {
      
      // --- 1. RECUPERATION DES DONNÉES ---
      const details = session.customer_details; // Contient nom, adresse, email, tel
      const amount = session.amount_total / 100;
      const address = details.address;
      
      // Formatage de l'adresse en HTML
      const fullAddressHTML = `
        ${details.name}<br>
        ${address.line1}<br>
        ${address.line2 ? address.line2 + '<br>' : ''}
        ${address.postal_code} ${address.city}<br>
        ${address.country}<br>
        Tél: ${details.phone || 'Non renseigné'}
      `;

      // Création de la liste des produits pour le mail gérant
      const productListHTML = session.line_items.data.map(item => 
        `<li style="margin-bottom: 5px;">
           <strong>${item.description}</strong> (x${item.quantity}) - ${(item.amount_total / 100).toFixed(2)}€
         </li>`
      ).join('');

      // --- 2. EMAIL POUR LE CLIENT ---
      const mailOptionsClient = {
        from: process.env.EMAIL_USER,
        to: details.email,
        subject: '✨ Confirmation de votre commande - Atelier d\'Art',
        html: `
          <div style="font-family: 'Helvetica', sans-serif; color: #333; max-width: 600px; margin: 0 auto; border: 1px solid #eee; padding: 20px;">
            <h1 style="color: #d4af37; text-align: center;">Merci pour votre commande !</h1>
            <p>Bonjour ${details.name},</p>
            <p>Nous avons bien reçu votre paiement de <strong>${amount}€</strong>.</p>
            <p>Votre commande est en cours de préparation et sera expédiée à l'adresse suivante :</p>
            
            <div style="background: #f9f9f9; padding: 15px; border-left: 4px solid #d4af37; margin: 20px 0;">
              ${fullAddressHTML}
            </div>

            <p>Si vous avez la moindre question, vous pouvez contacter le gérant directement :</p>
            <p style="text-align: center;">
              <a href="mailto:${process.env.EMAIL_USER}" style="background-color: #d4af37; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px; font-weight: bold;">Contacter l'Atelier</a>
            </p>
            
            <p style="margin-top: 30px; font-size: 12px; color: #999; text-align: center;">Atelier d'Art - Créations Uniques</p>
          </div>
        `
      };

      // --- 3. EMAIL POUR LE GÉRANT (TOI) ---
      const mailOptionsManager = {
        from: process.env.EMAIL_USER,
        to: process.env.EMAIL_USER, // Tu te l'envoies à toi-même
        subject: `📦 NOUVELLE COMMANDE À EXPÉDIER - ${details.name}`,
        html: `
          <div style="font-family: Arial, sans-serif; padding: 20px; border: 2px solid #d4af37;">
            <h2 style="color: #d4af37; margin-top: 0; text-align: center;">ACTION REQUISE : PRÉPARATION COMMANDE</h2>
            
            <div style="background: #fff3cd; padding: 15px; margin-bottom: 20px; border-radius: 5px; text-align: center;">
              <strong>Montant total payé : ${amount}€</strong>
            </div>

            <table style="width: 100%; border-collapse: collapse; margin-bottom: 20px;">
              <tr>
                <td style="padding: 10px; border-bottom: 1px solid #eee; font-weight: bold;">Nom du client :</td>
                <td style="padding: 10px; border-bottom: 1px solid #eee;">${details.name}</td>
              </tr>
              <tr>
                <td style="padding: 10px; border-bottom: 1px solid #eee; font-weight: bold;">Email :</td>
                <td style="padding: 10px; border-bottom: 1px solid #eee;"><a href="mailto:${details.email}">${details.email}</a></td>
              </tr>
              <tr>
                <td style="padding: 10px; border-bottom: 1px solid #eee; font-weight: bold;">Téléphone :</td>
                <td style="padding: 10px; border-bottom: 1px solid #eee;">${details.phone || 'Non renseigné'}</td>
              </tr>
              <tr>
                <td style="padding: 10px; border-bottom: 1px solid #eee; font-weight: bold; vertical-align: top;">Adresse de livraison :</td>
                <td style="padding: 10px; border-bottom: 1px solid #eee; background: #fdfbf7;">${fullAddressHTML}</td>
              </tr>
            </table>

            <h3>📋 Liste des articles à emballer :</h3>
            <ul style="background: #f5f5f5; padding: 20px; border-radius: 10px;">
              ${productListHTML}
            </ul>

            <p style="text-align: center; margin-top: 30px; font-style: italic;">Bon courage pour la préparation ! 🎨</p>
          </div>
        `
      };

      // Envoi des deux emails en parallèle
      await Promise.all([
        transporter.sendMail(mailOptionsClient),
        transporter.sendMail(mailOptionsManager)
      ]);
      
      console.log('✅ Emails envoyés avec succès (Client + Gérant)');
    }

    res.json({ 
      status: session.payment_status,
      customerEmail: session.customer_details?.email,
      amount: session.amount_total / 100
    });

  } catch (error) {
    console.error('Erreur Backend:', error);
    res.status(500).json({ error: error.message });
  }
});

// ============================================
// ROUTE 3 : FORMULAIRE DE CONTACT
// ============================================
app.post('/send-contact-email', async (req, res) => {
  const { name, email, message } = req.body;

  try {
    // 1. Email pour TOI (L'admin)
    const mailToAdmin = {
      from: process.env.EMAIL_USER,
      to: process.env.EMAIL_USER, // Tu reçois le message sur ta propre boîte
      replyTo: email, // Pour répondre directement au client en cliquant sur "Répondre"
      subject: `📩 Nouveau message de ${name}`,
      html: `
        <div style="font-family: Arial, sans-serif; border: 1px solid #ddd; padding: 20px;">
          <h2 style="color: #d4af37;">Nouveau message du site</h2>
          <p><strong>De :</strong> ${name} (<a href="mailto:${email}">${email}</a>)</p>
          <hr>
          <p><strong>Message :</strong></p>
          <p style="background: #f9f9f9; padding: 15px; border-left: 3px solid #d4af37; white-space: pre-wrap;">${message}</p>
        </div>
      `
    };

    // 2. Email de confirmation pour le CLIENT (Optionnel mais pro)
    const mailToClient = {
      from: process.env.EMAIL_USER,
      to: email,
      subject: 'Nous avons bien reçu votre message - Atelier d\'Art',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px;">
          <h2 style="color: #d4af37;">Bonjour ${name},</h2>
          <p>Merci de nous avoir contactés. Nous avons bien reçu votre message et nous reviendrons vers vous dans les plus brefs délais.</p>
          <p>À très bientôt,<br>L'équipe de l'Atelier</p>
          <hr>
          <p style="color: #888; font-size: 12px;">Ceci est un message automatique, merci de ne pas y répondre directement.</p>
        </div>
      `
    };

    // Envoi des deux mails
    await Promise.all([
      transporter.sendMail(mailToAdmin),
      transporter.sendMail(mailToClient)
    ]);

    res.json({ success: true, message: 'Emails envoyés' });

  } catch (error) {
    console.error('Erreur Contact:', error);
    res.status(500).json({ error: 'Erreur lors de l\'envoi du message' });
  }
});

const PORT = process.env.PORT || 4242;
app.listen(PORT, () => {
  console.log(`🚀 Serveur backend sécurisé sur le port ${PORT}`);
});