import React, { useState } from 'react';
import './Contact.css';

const Contact = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    message: ''
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    alert('Merci pour votre message ! Nous vous répondrons bientôt.');
    setFormData({ name: '', email: '', message: '' });
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  return (
    <div className="contact">
      <div className="container">
        <h1 className="section-title">Contactez-nous</h1>
        <p className="section-subtitle">Une question ? Une commande personnalisée ?</p>

        <div className="contact-content">
          <div className="contact-info">
            <h3>Informations</h3>
            <div className="info-item">
              <span className="icon">📧</span>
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
              <h4>Suivez-nous</h4>
              <div className="social-icons">
                <a href="#" className="social-icon">
                  <span>Instagram</span>
                </a>
                <a href="#" className="social-icon">
                  <span>Facebook</span>
                </a>
                <a href="#" className="social-icon">
                  <span>Pinterest</span>
                </a>
              </div>
            </div>
          </div>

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
              ></textarea>
            </div>

            <button onClick={handleSubmit} className="btn-primary btn-full">
              Envoyer
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Contact;