import React, { useState } from 'react';
import emailjs from '@emailjs/browser';
import './Contact.css';

const Contact = () => {
  const [formData, setFormData] = useState({ name: '', email: '', message: '' });
  const [status, setStatus] = useState('');

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.message) return;

    setStatus('sending');

    // 👇 TES INFOS
    const serviceID = 'service_kfnavho'; 
    const templateAdminID = 'template_i3869up'; // Ton template Universel
    const publicKey = 'jfqgj4uQ-XdvWp_JP';

    // On construit le HTML du message ici
    const messageHTML = `
      <p><strong>De :</strong> ${formData.name}</p>
      <p><strong>Email :</strong> <a href="mailto:${formData.email}">${formData.email}</a></p>
      <div style="background:#f9f9f9; padding:15px; border-left:4px solid #d4af37; margin-top:10px;">
        ${formData.message.replace(/\n/g, '<br>')}
      </div>
    `;

    const templateParams = {
      subject: `📩 Nouveau message de ${formData.name}`, // Sujet du mail
      title: 'Nouveau Message Contact',                 // Titre dans le mail
      html_content: messageHTML,                        // Le contenu
      to_email: 'plinestudio25@gmail.com'               // Ton email
    };

    emailjs.send(serviceID, templateAdminID, templateParams, publicKey)
      .then(() => {
        setStatus('success');
        setFormData({ name: '', email: '', message: '' });
        setTimeout(() => setStatus(''), 5000);
      })
      .catch((err) => {
        console.error(err);
        setStatus('error');
      });
  };

  return (
    <div className="contact-page">
      <div className="container">
        <div className="contact-wrapper">
          
          {/* Infos de gauche */}
          <div className="contact-info">
            <h2>Contactez-nous</h2>
            <p>Une question sur une œuvre ? Un projet personnalisé ?</p>
            <p>N'hésitez pas à nous écrire.</p>
            <div className="info-item">📧 plinestudio25@gmail.com</div>
            <div className="info-item">📍 Genève, Suisse</div>
          </div>

          {/* Formulaire */}
          <div className="contact-form">
            <div className="form-group">
              <label htmlFor="name">Nom</label>
              <input 
                type="text" id="name" name="name" 
                value={formData.name} onChange={handleChange} required 
              />
            </div>

            <div className="form-group">
              <label htmlFor="email">Email</label>
              <input 
                type="email" id="email" name="email" 
                value={formData.email} onChange={handleChange} required 
              />
            </div>

            <div className="form-group">
              <label htmlFor="message">Message</label>
              <textarea 
                id="message" name="message" rows="5" 
                value={formData.message} onChange={handleChange} required 
              ></textarea>
            </div>

            <button 
              onClick={handleSubmit} 
              className="btn-primary btn-full"
              disabled={status === 'sending'}
            >
              {status === 'sending' ? 'Envoi...' : 'Envoyer'}
            </button>

            {status === 'success' && <p style={{color: 'green', marginTop:'15px', fontWeight:'bold'}}>✅ Message envoyé !</p>}
            {status === 'error' && <p style={{color: 'red', marginTop:'15px', fontWeight:'bold'}}>❌ Une erreur est survenue.</p>}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Contact;