import React, { useEffect, useRef, useState } from 'react';
import { Lock, Trash2 } from 'lucide-react';
import './Cart.css';
import Dialog from './Dialog';
import Ring from './Ring';
import { EMAIL, EMAIL_PATTERN, formatChf, formatPrice, priceValue } from './studio';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:4242';

const Cart = ({ cartItems, setCartItems, onClose }) => {
  const [email, setEmail] = useState('');
  const [emailError, setEmailError] = useState('');
  const [loading, setLoading] = useState(false);
  const [payError, setPayError] = useState('');
  const [removed, setRemoved] = useState(null); // dernière œuvre retirée : { item, index }
  const emailRef = useRef(null);
  const titleRef = useRef(null);

  const total = cartItems.reduce((sum, item) => sum + priceValue(item.price), 0);

  // Retour depuis Stripe avec le bouton « précédent » : la page revient telle quelle, on libère le bouton.
  useEffect(() => {
    const onShow = (e) => e.persisted && setLoading(false);
    window.addEventListener('pageshow', onShow);
    return () => window.removeEventListener('pageshow', onShow);
  }, []);

  const handleCheckout = async (e) => {
    e.preventDefault();
    if (loading) return;
    const address = email.trim();
    if (!EMAIL_PATTERN.test(address)) {
      setEmailError(address ? 'Cette adresse email semble incomplète.' : 'Indiquez votre adresse email pour recevoir la confirmation.');
      emailRef.current?.focus();
      return;
    }

    setPayError('');
    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/create-checkout-session`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ items: cartItems, customerEmail: address }),
      });
      const data = await response.json().catch(() => ({}));

      if (response.ok && data.url) {
        window.location.href = data.url; // le bouton reste occupé jusqu'à l'arrivée sur Stripe
        return;
      }

      console.error('Paiement refusé par le serveur :', response.status, data.error);
      // 400 : le serveur explique en français ce qui ne va pas (œuvre déjà vendue, panier vide).
      setPayError(response.status === 400 && data.error ? data.error : 'technique');
    } catch (error) {
      console.error('Erreur:', error);
      setPayError('technique');
    }
    setLoading(false);
  };

  const removeItem = (item) => {
    setRemoved({ item, index: cartItems.indexOf(item) });
    setPayError('');
    setCartItems(cartItems.filter((i) => i.id !== item.id));
    titleRef.current?.focus();
  };

  const undoRemove = () => {
    const next = [...cartItems];
    next.splice(removed.index, 0, removed.item);
    setCartItems(next);
    setRemoved(null);
    titleRef.current?.focus();
  };

  return (
    <Dialog className="cart" titleId="cart-titre" closeLabel="Fermer le panier" onClose={onClose}>
      <h2 id="cart-titre" ref={titleRef} tabIndex={-1} className="cart-title">Panier</h2>

      <div role="status" className="cart-removed-zone">
        {removed && (
          <p key={removed.item.id} className="cart-removed">
            <span>« {removed.item.name} » n'est plus dans le panier.</span>
            <button type="button" className="cart-undo" onClick={undoRemove} disabled={loading}>Annuler</button>
          </p>
        )}
      </div>

      {cartItems.length === 0 ? (
        <div className="cart-empty">
          <p>Votre panier est vide</p>
          <button type="button" className="btn-line" onClick={onClose}>
            <Ring />
            Revenir aux œuvres
          </button>
        </div>
      ) : (
        <>
          <ul className="cart-items">
            {cartItems.map((item) => (
              <li key={item.id} className="cart-item">
                <div className="cart-thumb">
                  {item.image && <img src={item.image} alt="" decoding="async" />}
                </div>
                <div className="cart-work">
                  <h3>{item.name}</h3>
                  <p className="cart-price">{formatPrice(item.price)} CHF</p>
                </div>
                <button
                  type="button"
                  className="cart-remove"
                  onClick={() => removeItem(item)}
                  disabled={loading}
                  aria-label={`Retirer « ${item.name} » du panier`}
                  title="Retirer du panier"
                >
                  <Trash2 size={18} strokeWidth={1.75} aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>

          <div className="cart-total">
            <span>Total</span>
            <span key={total} className="cart-sum">{formatChf(total)}</span>
          </div>
          <p className="cart-shipping">Hors frais de livraison, ajoutés au moment du paiement.</p>

          <form className="cart-pay" onSubmit={handleCheckout} noValidate>
            <div className="field">
              <label htmlFor="cart-email">Email pour la confirmation</label>
              <input
                ref={emailRef}
                id="cart-email"
                type="email"
                autoComplete="email"
                placeholder="votre@email.com"
                value={email}
                readOnly={loading}
                onChange={(e) => { setEmail(e.target.value); setEmailError(''); }}
                aria-required="true"
                aria-invalid={emailError ? 'true' : undefined}
                aria-describedby={emailError ? 'cart-email-erreur' : undefined}
              />
              {emailError && <p className="field-error" id="cart-email-erreur">{emailError}</p>}
            </div>

            <button type="submit" className="btn-drop cart-checkout" aria-disabled={loading} aria-busy={loading}>
              <Ring />
              {loading ? 'Redirection…' : 'Payer maintenant'}
            </button>

            <div role="alert">
              {payError && (
                <p className="cart-pay-error">
                  {payError === 'technique' ? (
                    <>
                      Le paiement n'a pas pu s'ouvrir. Réessayez dans un instant, ou écrivez-moi à{' '}
                      <a href={`mailto:${EMAIL}`}>{EMAIL}</a>.
                    </>
                  ) : payError}
                </p>
              )}
            </div>

            <p className="cart-secure">
              <Lock size={14} strokeWidth={1.75} aria-hidden="true" />
              Paiement sécurisé par Stripe
            </p>
          </form>
        </>
      )}
    </Dialog>
  );
};

export default Cart;
