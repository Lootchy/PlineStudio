import React, { useCallback, useEffect, useRef, useState } from 'react';
import emailjs from '@emailjs/browser';
import './Success.css';
import MarblingBath from './MarblingBath';
import Ring from './Ring';
import { EMAIL, escapeHtml, formatChf } from './studio';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:4242';

// EmailJS
const SERVICE_ID = 'service_dbld4x9';
const PUBLIC_KEY = 'jfqgj4uQ-XdvWp_JP';
const TEMPLATE_CLIENT_ID = 'template_f2cbd3y'; // email au client
const TEMPLATE_ADMIN_ID = 'template_i3869up'; // email à l'atelier (template universel)

const TITLES = {
  loading: 'Votre commande',
  success: 'Paiement réussi !',
  error: 'Oups !',
  missing: 'Votre commande', // page ouverte sans numéro de commande
};

// Recharger la page ne renvoie pas un email déjà parti.
const sendOnce = async (key, template, params) => {
  try {
    if (localStorage.getItem(key)) return;
  } catch { /* stockage bloqué : on envoie quand même */ }
  await emailjs.send(SERVICE_ID, template, params, PUBLIC_KEY);
  try {
    localStorage.setItem(key, '1');
  } catch { /* idem */ }
};

// Les deux emails partent en HTML : on neutralise ce que le client a saisi chez Stripe.
const sendEmails = (sessionId, data) => {
  const addr = data.address || {};
  const addressHTML = [
    addr.line1,
    addr.line2,
    [addr.postal_code, addr.city].filter(Boolean).join(' '),
    addr.country,
  ].filter(Boolean).map(escapeHtml).join('<br>');

  const productsHTML = (data.products || []).map((item) =>
    `<li><strong>${escapeHtml(item.description)}</strong> (Quantité: ${item.quantity})</li>`
  ).join('');

  const adminContentHTML = `
            <div style="background: #fff3cd; padding: 10px; text-align: center; margin-bottom: 20px;">
                <strong>💰 Montant payé : ${data.amount} CHF</strong>
            </div>
            <p><strong>Client :</strong> ${escapeHtml(data.customerName || 'Non renseigné')} (<a href="mailto:${escapeHtml(data.customerEmail)}">${escapeHtml(data.customerEmail)}</a>)</p>
            <p><strong>Téléphone :</strong> ${escapeHtml(data.phone || 'Non renseigné')}</p>
            
            <h3>📍 Adresse de livraison :</h3>
            <div style="background: #fdfbf7; padding: 10px; border: 1px solid #ddd;">${addressHTML}</div>

            <h3>📦 Produits :</h3>
            <ul>${productsHTML}</ul>
          `;

  const client = sendOnce(`pline-email-client-${sessionId}`, TEMPLATE_CLIENT_ID, {
    to_name: data.customerName || 'Client',
    to_email: data.customerEmail,
    amount: data.amount,
    shipping_address: addressHTML,
    product_list: productsHTML,
    phone: data.phone || 'Non renseigné',
  });

  sendOnce(`pline-email-atelier-${sessionId}`, TEMPLATE_ADMIN_ID, {
    subject: `💰 Nouvelle commande : ${data.amount} CHF`,
    title: 'Action requise : Préparation Commande',
    html_content: adminContentHTML,
    to_email: EMAIL,
  }).catch((err) => console.error("Email à l'atelier impossible :", err));

  return client;
};

const Success = ({ setCurrentPage }) => {
  const [sessionId] = useState(() => new URLSearchParams(window.location.search).get('session_id'));
  const [status, setStatus] = useState(sessionId ? 'loading' : 'missing'); // loading | success | error | missing
  const [slow, setSlow] = useState(false);
  const [order, setOrder] = useState(null);
  const [mail, setMail] = useState('sending'); // sending | sent | failed | server
  const hasCalledBackend = useRef(false);
  const bathRef = useRef(null);
  const titleRef = useRef(null);

  const checkPayment = useCallback(async () => {
    setStatus('loading');
    try {
      const response = await fetch(`${API_URL}/payment-status/${encodeURIComponent(sessionId)}`);
      const data = await response.json();
      // Ni email ni message de succès si Stripe ne confirme pas le paiement.
      if (data.status !== 'paid') {
        console.error('Paiement non confirmé :', data.status || data.error);
        setStatus('error');
        return;
      }
      setOrder(data);
      setStatus('success');
      // Le serveur s'en charge dès que sa clé EmailJS est configurée (backend/server.js).
      if (data.emailsByServer) {
        setMail('server');
        return;
      }
      sendEmails(sessionId, data)
        .then(() => setMail('sent'))
        .catch((err) => {
          console.error('Email au client impossible :', err);
          setMail('failed');
        });
    } catch (err) {
      console.error('Erreur Backend:', err);
      setStatus('error');
    }
  }, [sessionId]);

  useEffect(() => {
    if (!sessionId || hasCalledBackend.current) return;
    hasCalledBackend.current = true;
    checkPayment();
  }, [sessionId, checkPayment]);

  useEffect(() => {
    document.title = `${status === 'error' ? 'Commande à vérifier' : TITLES[status].replace(' !', '')} - Pline-studio`;
    if (status === 'loading') {
      const timer = setTimeout(() => setSlow(true), 6000);
      return () => { clearTimeout(timer); setSlow(false); };
    }
    if (status === 'success') {
      // Une goutte tombe dans le bain pour fêter la commande.
      const timer = setTimeout(() => bathRef.current?.randomDrop(), 700);
      return () => clearTimeout(timer);
    }
    return undefined;
  }, [status]);

  const go = (page) => {
    setCurrentPage(page);
    window.scrollTo(0, 0);
  };

  const retry = () => {
    titleRef.current?.focus();
    checkPayment();
  };

  const works = (status === 'success' && order.products) || [];
  const prints = works
    .map((item) => ({ id: item.id, name: item.description, image: item.price?.product?.images?.[0] }))
    .filter((work) => work.image);
  // Stripe compte en centimes ; ce qui dépasse le prix des œuvres est la livraison.
  const shipping = works.length
    ? Math.round(order.amount * 100) - works.reduce((sum, item) => sum + item.amount_total, 0)
    : 0;

  return (
    <div className="commande">
      <section className="commande-bath" aria-labelledby="commande-titre">
        <MarblingBath
          ref={bathRef}
          className="bath-canvas"
          label="Bain de marbrure : cliquez pour déposer une goutte, glissez pour peigner la couleur."
        />
        <div className="commande-copy">
          <h1 id="commande-titre" ref={titleRef} tabIndex={-1} className="commande-title">{TITLES[status]}</h1>
        </div>
      </section>

      <div className="commande-desk">
        <div className="commande-letter">
          <div role="status" className="commande-message">
            {status === 'loading' && (
              <>
                <p className="commande-wait"><Ring /> Validation de votre commande…</p>
                {slow && <p>C'est un peu plus long que d'habitude. Gardez cette page ouverte, la vérification continue.</p>}
              </>
            )}

            {status === 'success' && (
              <>
                <p className="commande-merci">Merci pour votre commande.</p>
                {mail === 'sending' && <p>L'email de confirmation est en cours d'envoi…</p>}
                {mail === 'sent' && (
                  <p>Un email de confirmation vient de vous être envoyé à <strong>{order.customerEmail}</strong>.</p>
                )}
                {mail === 'server' && (
                  <p>Vous allez recevoir un email de confirmation à <strong>{order.customerEmail}</strong>.</p>
                )}
                {mail === 'failed' && (
                  <p>
                    Votre paiement est bien enregistré, mais l'email de confirmation n'a pas pu partir.
                    Écrivez-moi à <a href={`mailto:${EMAIL}`}>{EMAIL}</a> pour le recevoir.
                  </p>
                )}
              </>
            )}

            {status === 'error' && (
              <>
                <p>Une petite erreur est survenue lors de la récupération de la commande.</p>
                <p>
                  Si vous avez été débité, ne payez pas une deuxième fois : écrivez-moi
                  à <a href={`mailto:${EMAIL}`}>{EMAIL}</a>.
                </p>
              </>
            )}

            {status === 'missing' && (
              <p>
                Aucune commande à afficher ici. Si vous venez de payer, écrivez-moi
                à <a href={`mailto:${EMAIL}`}>{EMAIL}</a>.
              </p>
            )}
          </div>

          {works.length > 0 && (
            <>
              <dl className="commande-recap">
                {works.map((item) => (
                  <div key={item.id}>
                    <dt className="commande-work">{item.description}</dt>
                    <dd>{formatChf(item.amount_total / 100)}</dd>
                  </div>
                ))}
                {shipping > 0 && (
                  <div>
                    <dt>Livraison</dt>
                    <dd>{formatChf(shipping / 100)}</dd>
                  </div>
                )}
                <div className="commande-total">
                  <dt>Total payé</dt>
                  <dd>{formatChf(order.amount)}</dd>
                </div>
              </dl>
              <p className="commande-suite">
                Envoi sous 3 à 7 jours ouvrables. Vous recevrez le numéro de suivi par email.
              </p>
            </>
          )}

          {status !== 'loading' && (
            <div className="commande-actions">
              {status === 'error' ? (
                <>
                  <button type="button" className="btn-drop" onClick={retry}><Ring /> Réessayer</button>
                  <button type="button" className="btn-line" onClick={() => go('contact')}><Ring /> Me contacter</button>
                </>
              ) : (
                <button type="button" className="btn-drop" onClick={() => go('galerie')}><Ring /> Retour à la galerie</button>
              )}
            </div>
          )}
        </div>

        {prints.length > 0 && (
          <div className="commande-prints">
            {prints.map((work) => (
              <figure key={work.id} className="commande-print">
                <img
                  src={work.image}
                  alt={work.name}
                  decoding="async"
                  onError={(e) => { e.currentTarget.parentElement.hidden = true; }}
                />
              </figure>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Success;
