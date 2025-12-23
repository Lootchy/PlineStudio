import React, { useState } from 'react';
import './Contact.css';

const Contact = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    message: ''
  });
  
  const [status, setStatus] = useState(''); // 'sending', 'success', 'error'
  const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:4242';

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Petite validation basique
    if (!formData.name || !formData.email || !formData.message) {
      alert("Merci de remplir tous les champs !");
      return;
    }

    setStatus('sending');

    try {
      const response = await fetch(`${API_URL}/send-contact-email`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });

      if (response.ok) {
        setStatus('success');
        setFormData({ name: '', email: '', message: '' }); // On vide le formulaire
        
        // On remet le statut à zéro après 5 secondes
        setTimeout(() => setStatus(''), 5000);
      } else {
        setStatus('error');
      }
    } catch (error) {
      console.error("Erreur:", error);
      setStatus('error');
    }
  };

  return (
    <div className="contact">
      <div className="container">
        <h1 className="section-title">Contactez-nous</h1>
        <p className="section-subtitle">Une question ? Une commande personnalisée ?</p>

        <div className="contact-content">
          {/* Bloc Informations (Gauche) */}
          <div className="contact-info">
            <h3>Informations</h3>
            <div className="info-item">
              <span className="icon">📧</span>
              {/* Ici on met ton vrai mail pour l'affichage, ou une variable si tu préfères */}
              <span>contact@atelierdart.fr</span>
            </div>
            <div className="info-item">
              <span className="icon">📱</span>
              <span>+33 6 12 34 56 78</span>
            </div>
            <div className="info-item">
              <span className="icon">📍</span>
              <span>Lyon, Rhône-Alpes, France</span>
            </div>
            
            <div className="social-links">
              <a href="https://instagram.com" target="_blank" rel="noreferrer" className="social-icon">
                <span>Instagram</span>
              </a>
              <a href="https://pinterest.com" target="_blank" rel="noreferrer" className="social-icon">
                <span>Pinterest</span>
              </a>
            </div>
          </div>

          {/* Bloc Formulaire (Droite) */}
          <div className="contact-form-wrapper">
            <div className="form-group">
              <label htmlFor="name">Nom</label>
              <input 
                type="text"
                id="name"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="Votre nom"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="email">Email</label>
              <input 
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="votre@email.com"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="message">Message</label>
              <textarea 
                id="message"
                name="message"
                rows="6"
                value={formData.message}
                onChange={handleChange}
                placeholder="Votre message..."
                required
              ></textarea>
            </div>

            <button 
              onClick={handleSubmit} 
              className="btn-primary btn-full"
              disabled={status === 'sending'}
              style={{ opacity: status === 'sending' ? 0.7 : 1 }}
            >
              {status === 'sending' ? 'Envoi en cours...' : 'Envoyer'}
            </button>

            {/* Messages de confirmation / erreur */}
            {status === 'success' && (
              <p style={{ color: 'green', marginTop: '10px', fontWeight: 'bold' }}>
                ✅ Message envoyé avec succès !
              </p>
            )}
            {status === 'error' && (
              <p style={{ color: 'red', marginTop: '10px', fontWeight: 'bold' }}>
                ❌ Une erreur est survenue. Réessayez plus tard.
              </p>
            )}

          </div>
        </div>
      </div>
    </div>
  );
};

export default Contact;