import React, { useEffect, useState, useRef } from 'react';
import emailjs from '@emailjs/browser';
import './Success.css';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:4242';

const Success = () => {
  const [status, setStatus] = useState('loading');
  const hasCalledBackend = useRef(false);

  useEffect(() => {
    // On récupère l'ID de session Stripe dans l'URL
    const sessionId = new URLSearchParams(window.location.search).get('session_id');
    
    if (sessionId && !hasCalledBackend.current) {
      hasCalledBackend.current = true;

      fetch(`${API_URL}/payment-status/${sessionId}`)
        .then(res => res.json())
        .then(data => {
          // Pas de mail ni de message de succès si Stripe ne confirme pas le paiement
          if (data.status !== 'paid') {
            setStatus('error');
            return;
          }
          setStatus('success');

          // --- PRÉPARATION DES DONNÉES HTML ---
          
          // A. On formate l'adresse proprement (sauts de ligne HTML <br>)
          const addr = data.address || {};
          const addressHTML = [
            addr.line1,
            addr.line2,
            `${addr.postal_code} ${addr.city}`,
            addr.country
          ].filter(Boolean).join('<br>'); 

          // B. On formate la liste des produits en HTML (<li>...</li>)
          const productsHTML = data.products.map(item => 
            `<li><strong>${item.description}</strong> (Quantité: ${item.quantity})</li>`
          ).join('');

          // --- CONFIGURATION EMAILJS ---
          const SERVICE_ID = 'service_dbld4x9';       // Ton Service ID
          const PUBLIC_KEY = 'jfqgj4uQ-XdvWp_JP';    // Ta Clé Publique
          
          const TEMPLATE_CLIENT_ID = 'template_f2cbd3y'; // ID du template pour le CLIENT
          const TEMPLATE_ADMIN_ID = 'template_i3869up';  // ID du template pour TOI (Universel)

          // --- ENVOI DES MAILS ---

          // 1. Envoi au CLIENT (Template Spécifique "Joli")
          const paramsClient = {
            to_name: data.customerName || 'Client',
            to_email: data.customerEmail, // L'adresse du client
            amount: data.amount,
            shipping_address: addressHTML,
            product_list: productsHTML,
            phone: data.phone || 'Non renseigné'
          };

          emailjs.send(SERVICE_ID, TEMPLATE_CLIENT_ID, paramsClient, PUBLIC_KEY)
            .then(() => console.log('✅ Mail Client envoyé'))
            .catch(err => console.error('❌ Erreur mail Client:', err));


          // 2. Envoi à l'ADMIN (Template Universel "Contenu HTML")
          // On construit le HTML ici pour qu'il rentre dans le template générique
          const adminContentHTML = `
            <div style="background: #fff3cd; padding: 10px; text-align: center; margin-bottom: 20px;">
                <strong>💰 Montant payé : ${data.amount} CHF</strong>
            </div>
            <p><strong>Client :</strong> ${data.customerName} (<a href="mailto:${data.customerEmail}">${data.customerEmail}</a>)</p>
            <p><strong>Téléphone :</strong> ${data.phone || 'Non renseigné'}</p>
            
            <h3>📍 Adresse de livraison :</h3>
            <div style="background: #fdfbf7; padding: 10px; border: 1px solid #ddd;">${addressHTML}</div>

            <h3>📦 Produits :</h3>
            <ul>${productsHTML}</ul>
          `;

          const paramsAdmin = {
            subject: `💰 Nouvelle commande : ${data.amount} CHF`, // Sujet du mail
            title: 'Action requise : Préparation Commande',     // Titre dans le mail
            html_content: adminContentHTML,                     // Tout le détail ci-dessus
            to_email: 'plinestudio25@gmail.com'                 // Ton email
          };

          emailjs.send(SERVICE_ID, TEMPLATE_ADMIN_ID, paramsAdmin, PUBLIC_KEY)
            .then(() => console.log('✅ Mail Admin envoyé'))
            .catch(err => console.error('❌ Erreur mail Admin:', err));

        })
        .catch(err => {
          console.error("Erreur Backend:", err);
          setStatus('error');
        });
    }
  }, []);

  // --- AFFICHAGE ---
  
  if (status === 'loading') {
    return (
      <div className="success-page">
        <div className="container">
          <div className="success-card">
            <div className="loader"></div>
            <p>Validation de votre commande...</p>
          </div>
        </div>
      </div>
    );
  }

  if (status === 'error') {
    return (
      <div className="success-page">
        <div className="container">
          <div className="success-card">
            <h1 style={{color: 'red'}}>Oups !</h1>
            <p>Une petite erreur est survenue lors de la récupération de la commande.</p>
            <p>Si vous avez été débité, contactez-nous : plinestudio25@gmail.com</p>
            <button className="btn-primary" onClick={() => window.location.href = '?page=contact'}>
              Nous contacter
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="success-page">
      <div className="container">
        <div className="success-card">
          <div className="success-icon">✅</div>
          <h1>Paiement réussi !</h1>
          <p className="success-message">
            Merci pour votre commande. Un email de confirmation vient de vous être envoyé.
          </p>
          
          <button className="btn-primary" onClick={() => window.location.href = '?page=galerie'}>
            Retour à la galerie
          </button>
        </div>
      </div>
    </div>
  );
};

export default Success;