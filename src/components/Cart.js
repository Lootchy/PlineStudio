import React, { useState } from 'react';
import './Cart.css';

const Cart = ({ cartItems, setCartItems, onClose }) => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:4242';

  const total = cartItems.reduce((sum, item) => {
    return sum + parseFloat(String(item.price).replace('€', '').replace(',', '.'));
  }, 0);

  const handleCheckout = async () => {
    if (!email) {
      alert('Veuillez entrer votre email');
      return;
    }

    if (!email.includes('@')) {
      alert('Veuillez entrer un email valide');
      return;
    }

    setLoading(true);

    try {
      // 1. Appel au backend
      const response = await fetch(`${API_URL}/create-checkout-session`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: cartItems,
          customerEmail: email,
        }),
      });

      if (!response.ok) {
        throw new Error('Erreur lors de la création de la session');
      }

      // 2. On récupère l'URL
      const { url } = await response.json();

      // 3. Redirection simple vers Stripe
      if (url) {
        window.location.href = url;
      } else {
        console.error("Pas d'URL reçue");
        alert("Erreur technique lors de la redirection vers le paiement.");
      }

    } catch (error) {
      console.error('Erreur:', error);
      alert('Erreur : ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const removeItem = (id) => {
    setCartItems(cartItems.filter(item => item.id !== id));
  };

  return (
    <div className="cart-overlay" onClick={onClose}>
      <div className="cart-modal" onClick={(e) => e.stopPropagation()}>
        <div className="cart-header">
          <h2>🛒 Panier</h2>
          <button className="close-btn" onClick={onClose}>✕</button>
        </div>

        <div className="cart-content">
          {cartItems.length === 0 ? (
            <p className="empty-cart">Votre panier est vide</p>
          ) : (
            <>
              <div className="cart-items">
                {cartItems.map(item => (
                  <div key={item.id} className="cart-item">
                    <div className={`item-image ${item.category}`}></div>
                    <div className="item-info">
                      <h4>{item.name}</h4>
                      <p className="item-price">{String(item.price).replace('€', '').trim()} CHF</p>
                    </div>
                    <button 
                      className="remove-btn"
                      onClick={() => removeItem(item.id)}
                      title="Retirer du panier"
                    >
                      🗑️
                    </button>
                  </div>
                ))}
              </div>

              <div className="cart-footer">
                <div className="cart-total">
                  <span>Total :</span>
                  <span className="total-price">{total.toFixed(2)} CHF</span>
                </div>

                <div className="form-group">
                  <label htmlFor="email">Email pour la confirmation :</label>
                  <input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="votre@email.com"
                    required
                  />
                </div>

                <button 
                  className="btn-primary btn-checkout"
                  onClick={handleCheckout}
                  disabled={loading || !email}
                >
                  {loading ? '⏳ Redirection...' : '💳 Payer maintenant'}
                </button>

                <p className="secure-payment">
                  🔒 Paiement sécurisé par Stripe
                </p>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default Cart;