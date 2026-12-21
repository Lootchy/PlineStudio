import React, { useState } from 'react';
import emailjs from '@emailjs/browser';
import './Contact.css';

const Contact = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    message: ''
  });
  
  const [status, setStatus] = useState('');

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    // Validation simple
    if (!formData.name || !formData.email || !formData.message) {
      alert("Merci de remplir tous les champs !");
      return;
    }

    setStatus('sending');

    // 👇 TES CLÉS EMAILJS
    const serviceID = 'service_dbld4x9'; 
    const templateAdminID = 'template_i3869up'; // Ton template Universel
    const publicKey = 'jfqgj4uQ-XdvWp_JP';

    // On prépare le contenu HTML pour ton template universel
    const messageHTML = `
      <p><strong>De :</strong> ${formData.name}</p>
      <p><strong>Email :</strong> <a href="mailto:${formData.email}">${formData.email}</a></p>
      <div style="background:#f9f9f9; padding:15px; border-left:4px solid #d4af37; margin-top:10px;">
        ${formData.message.replace(/\n/g, '<br>')}
      </div>
    `;

    const templateParams = {
      subject: `📩 Nouveau message de ${formData.name}`,
      title: 'Nouveau Message Contact',
      html_content: messageHTML,
      to_email: 'plinestudio25@gmail.com'
    };

    emailjs.send(serviceID, templateAdminID, templateParams, publicKey)
      .then((response) => {
        console.log('SUCCESS!', response.status, response.text);
        setStatus('success');
        setFormData({ name: '', email: '', message: '' }); // Reset form
        setTimeout(() => setStatus(''), 5000);
      })
      .catch((err) => {
        console.error('FAILED...', err);
        setStatus('error');
      });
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
              <span>plinestudio25@gmail.com</span>
            </div>
            
            <div className="info-item">
              <span className="icon">📍</span>
              <span>Lausanne, Suisse</span>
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