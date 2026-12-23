import React, { useState } from 'react';
import emailjs from '@emailjs/browser';
import './Contact.css';
import MarblingBath from './MarblingBath';
import Ring from './Ring';
import { EMAIL, EMAIL_PATTERN, escapeHtml } from './studio';

// Réseaux : à remplir avec les adresses des vrais comptes. Vide = rien n'est affiché.
const SOCIALS = [
  // { name: 'Instagram', url: 'https://instagram.com/...' },
  // { name: 'Pinterest', url: 'https://pinterest.com/...' },
];

// EmailJS
const SERVICE_ID = 'service_dbld4x9';
const TEMPLATE_ID = 'template_i3869up'; // template universel
const PUBLIC_KEY = 'jfqgj4uQ-XdvWp_JP';

const EMPTY = { name: '', email: '', message: '' };

const validate = (data) => {
  const errors = {};
  if (!data.name.trim()) errors.name = 'Indiquez votre nom.';
  if (!data.email.trim()) errors.email = 'Indiquez votre adresse email pour que je puisse vous répondre.';
  else if (!EMAIL_PATTERN.test(data.email.trim())) errors.email = 'Cette adresse email semble incomplète.';
  if (!data.message.trim()) errors.message = 'Écrivez votre message.';
  return errors;
};

const MailIcon = () => (
  <svg className="info-icon" viewBox="0 0 24 24" aria-hidden="true">
    <rect x="3" y="5.5" width="18" height="13" rx="2" fill="none" stroke="currentColor" strokeWidth="1.5" />
    <path d="M3.8 7 12 13l8.2-6" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
  </svg>
);

const PinIcon = () => (
  <svg className="info-icon" viewBox="0 0 24 24" aria-hidden="true">
    <path d="M12 21s-6.5-6.2-6.5-11.2a6.5 6.5 0 0 1 13 0C18.5 14.8 12 21 12 21Z" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
    <circle cx="12" cy="9.8" r="2.3" fill="none" stroke="currentColor" strokeWidth="1.5" />
  </svg>
);

const Contact = () => {
  const [formData, setFormData] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState('idle'); // idle | sending | success | error

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((d) => ({ ...d, [name]: value }));
    if (errors[name]) setErrors((err) => ({ ...err, [name]: undefined }));
    if (status === 'success' || status === 'error') setStatus('idle');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (status === 'sending') return;
    const found = validate(formData);
    setErrors(found);
    const first = Object.keys(found)[0];
    if (first) {
      document.getElementById(`contact-${first}`)?.focus();
      return;
    }

    setStatus('sending');

    const name = escapeHtml(formData.name.trim());
    const email = escapeHtml(formData.email.trim());
    const message = escapeHtml(formData.message.trim()).replace(/\n/g, '<br>');

    const messageHTML = `
      <p><strong>De :</strong> ${name}</p>
      <p><strong>Email :</strong> <a href="mailto:${email}">${email}</a></p>
      <div style="background:#f9f9f9; padding:15px; border:1px solid #d4af37; margin-top:10px;">
        ${message}
      </div>
    `;

    const templateParams = {
      subject: `Nouveau message de ${formData.name.trim()}`,
      title: 'Nouveau Message Contact',
      html_content: messageHTML,
      to_email: EMAIL,
    };

    emailjs
      .send(SERVICE_ID, TEMPLATE_ID, templateParams, PUBLIC_KEY)
      .then(() => {
        setStatus('success');
        setFormData(EMPTY);
      })
      .catch((err) => {
        console.error('Envoi du message impossible', err);
        setStatus('error');
      });
  };

  const field = (name) => ({
    id: `contact-${name}`,
    name,
    value: formData[name],
    onChange: handleChange,
    readOnly: status === 'sending',
    'aria-required': 'true',
    'aria-invalid': errors[name] ? 'true' : undefined,
    'aria-describedby': errors[name] ? `contact-${name}-erreur` : undefined,
  });

  const fieldError = (name) =>
    errors[name] && (
      <p className="field-error" id={`contact-${name}-erreur`}>
        {errors[name]}
      </p>
    );

  return (
    <div className="contact">
      <section className="contact-bath" aria-labelledby="contact-titre">
        <MarblingBath
          className="bath-canvas"
          label="Bain de marbrure : cliquez pour déposer une goutte, glissez pour peigner la couleur."
        />
        <div className="contact-copy">
          <h1 id="contact-titre" className="contact-title">Contactez-moi</h1>
          <p className="contact-subtitle">Une question ? Une commande personnalisée ?</p>
        </div>
      </section>

      <section className="contact-desk" aria-label="Écrire à Pauline">
        <form className="contact-letter" onSubmit={handleSubmit} noValidate>
          <div className="field">
            <label htmlFor="contact-name">Nom</label>
            <input type="text" autoComplete="name" placeholder="Votre nom" {...field('name')} />
            {fieldError('name')}
          </div>

          <div className="field">
            <label htmlFor="contact-email">Email</label>
            <input type="email" autoComplete="email" inputMode="email" placeholder="votre@email.com" {...field('email')} />
            {fieldError('email')}
          </div>

          <div className="field">
            <label htmlFor="contact-message">Message</label>
            <textarea rows="7" placeholder="Votre message..." {...field('message')} />
            {fieldError('message')}
          </div>

          <div className="letter-foot">
            <button
              type="submit"
              className={`btn-drop letter-send ${status === 'success' ? 'is-sent' : ''}`}
              aria-disabled={status === 'sending'}
              aria-busy={status === 'sending'}
            >
              <Ring />
              {status === 'sending' ? 'Envoi en cours…' : 'Envoyer'}
            </button>

            <div className="letter-status" role="status" aria-live="polite">
              {status === 'success' && (
                <p className="status-ok">Merci, votre message est bien parti. Je vous répondrai dès que possible.</p>
              )}
              {status === 'error' && (
                <p className="status-error">
                  L'envoi n'a pas abouti. Réessayez dans un instant, ou écrivez-moi directement à{' '}
                  <a href={`mailto:${EMAIL}`}>{EMAIL}</a>.
                </p>
              )}
            </div>
          </div>
        </form>

        <aside className="contact-card" aria-label="Coordonnées">
          <a className="info-line" href={`mailto:${EMAIL}`}>
            <MailIcon />
            <span>{EMAIL}</span>
          </a>
          <p className="info-line">
            <PinIcon />
            <span>Lausanne, Suisse</span>
          </p>
          {SOCIALS.length > 0 && (
            <ul className="social-list">
              {SOCIALS.map((s) => (
                <li key={s.name}>
                  <a className="btn-line" href={s.url} target="_blank" rel="noreferrer">
                    <Ring />
                    {s.name}
                  </a>
                </li>
              ))}
            </ul>
          )}
        </aside>
      </section>
    </div>
  );
};

export default Contact;
