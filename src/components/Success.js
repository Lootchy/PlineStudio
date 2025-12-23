import React, { useEffect, useState, useRef } from 'react'; // Ajout de useRef
import './Success.css';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:4242';
const Success = () => {
  const [status, setStatus] = useState('loading');
  const [orderDetails, setOrderDetails] = useState(null);

  // Cette référence sert à empêcher le double appel en mode développement
  const hasCalledBackend = useRef(false);

  useEffect(() => {
    // Récupérer l'ID de session dans l'URL
    const sessionId = new URLSearchParams(window.location.search).get('session_id');
    
    if (sessionId) {
      // SI on a déjà appelé le backend, on ne fait rien
      if (hasCalledBackend.current) return;

      // SINON, on marque qu'on va le faire, et on lance l'appel
      hasCalledBackend.current = true;

      fetch(`${API_URL}/payment-status/${sessionId}`)
        .then(res => res.json())
        .then(data => {
          setOrderDetails(data);
          setStatus('success');
          
          // Optionnel : Vider le panier localStorage ici si tu en utilises un
          // localStorage.removeItem('cart'); 
        })
        .catch(err => {
          console.error(err);
          setStatus('error');
        });
    }
  }, []); // Le tableau vide [] assure que ça ne se lance qu'au montage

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
            <p>Impossible de récupérer les détails de la commande.</p>
            <p>Si vous avez été débité, contactez-nous.</p>
            {/* ✅ CORRECTION : On renvoie vers l'accueil du projet avec le paramètre */}
            <button className="btn-primary" onClick={() => window.location.href = '?page=accueil'}>
              Retour à l'accueil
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
            Merci pour votre commande. Un email de confirmation a été envoyé à <strong>{orderDetails?.customerEmail}</strong>
          </p>
          
          <div className="order-summary">
            <h3>Récapitulatif</h3>
            <p><strong>Montant payé :</strong> {orderDetails?.amount}€</p>
            <p><strong>Statut :</strong> Payé et validé</p>
          </div>
          
          <p className="shipping-info">
            📦 Votre commande sera expédiée à l'adresse indiquée dans les 2-3 jours ouvrés.<br/>
            Vous recevrez un email avec le numéro de suivi dès l'expédition.
          </p>
          
          {/* ✅ CORRECTION : On renvoie vers la galerie du projet avec le paramètre */}
          <button 
            className="btn-primary"
            onClick={() => window.location.href = '?page=galerie'}
          >
            Retour à la galerie
          </button>
        </div>
      </div>
    </div>
  );
};

export default Success;