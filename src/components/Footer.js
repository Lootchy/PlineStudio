import React, { useState } from 'react';
import './Footer.css';
import { supabase } from './supabaseClient';
import MentionsLegales from './MentionsLegales';
import CGV from './CGV';
import PolitiqueExpedition from './PolitiqueExpedition';

const Footer = ({ setCurrentPage }) => {
  const currentYear = new Date().getFullYear();
  const [activeLegal, setActiveLegal] = useState(null); // 'mentions' | 'cgv' | 'expedition'

  // Newsletter
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterStatus, setNewsletterStatus] = useState(''); // '' | 'sending' | 'ok' | 'error' | 'exists'

  const handleNavClick = (page, e) => {
    e.preventDefault();
    setCurrentPage(page);
    window.scrollTo(0, 0);
  };

  const handleNewsletter = async (e) => {
    e.preventDefault();
    if (!newsletterEmail) return;
    setNewsletterStatus('sending');
    try {
      // Vérifier si l'email existe déjà
      const { data: existing } = await supabase
        .from('newsletter')
        .select('id')
        .eq('email', newsletterEmail)
        .single();

      if (existing) {
        setNewsletterStatus('exists');
        return;
      }

      const { error } = await supabase
        .from('newsletter')
        .insert([{ email: newsletterEmail, created_at: new Date().toISOString() }]);

      if (error) throw error;
      setNewsletterStatus('ok');
      setNewsletterEmail('');
    } catch (err) {
      console.error(err);
      setNewsletterStatus('error');
    }
  };

  return (
    <>
      <footer className="footer">
        <div className="container">
          <div className="footer-content">

            {/* Col 1 : Identité */}
            <div className="footer-section">
              <h4>Pline-studio</h4>
              <p>Créations picturales uniques inspirées de la nature et de la géologie, depuis plus de dix ans.</p>
              <p style={{ marginTop: '10px' }}>
                <a href="mailto:plinestudio25@gmail.com" style={{ color: '#d4af37' }}>
                  plinestudio25@gmail.com
                </a>
              </p>
              <p>Lausanne, Suisse</p>
            </div>

            {/* Col 2 : Navigation */}
            <div className="footer-section">
              <h4>Navigation</h4>
              <ul>
                <li><a href="#accueil"  onClick={(e) => handleNavClick('accueil', e)}>Accueil</a></li>
                <li><a href="#galerie"  onClick={(e) => handleNavClick('galerie', e)}>Galerie</a></li>
                <li><a href="#apropos" onClick={(e) => handleNavClick('apropos', e)}>À Propos</a></li>
                <li><a href="#contact" onClick={(e) => handleNavClick('contact', e)}>Contact</a></li>
              </ul>
            </div>

            {/* Col 3 : Informations légales */}
            <div className="footer-section">
              <h4>Informations légales</h4>
              <ul>
                <li>
                  <button className="footer-link-btn" onClick={() => setActiveLegal('mentions')}>
                    Mentions légales
                  </button>
                </li>
                <li>
                  <button className="footer-link-btn" onClick={() => setActiveLegal('cgv')}>
                    Conditions générales de vente
                  </button>
                </li>
                <li>
                  <button className="footer-link-btn" onClick={() => setActiveLegal('expedition')}>
                    Politique d'expédition
                  </button>
                </li>
              </ul>
            </div>

            {/* Col 4 : Newsletter */}
            <div className="footer-section">
              <h4>Newsletter</h4>
              <p>Recevez une notification lors de la mise en vente de nouvelles œuvres.</p>
              {newsletterStatus === 'ok' ? (
                <p className="newsletter-success">✅ Inscription confirmée !</p>
              ) : (
                <div className="newsletter-form">
                  <input
                    type="email"
                    placeholder="votre@email.com"
                    value={newsletterEmail}
                    onChange={e => { setNewsletterEmail(e.target.value); setNewsletterStatus(''); }}
                  />
                  <button
                    onClick={handleNewsletter}
                    disabled={newsletterStatus === 'sending'}
                  >
                    {newsletterStatus === 'sending' ? '…' : 'S\'inscrire'}
                  </button>
                  {newsletterStatus === 'exists' && (
                    <p className="newsletter-msg">Cet email est déjà inscrit.</p>
                  )}
                  {newsletterStatus === 'error' && (
                    <p className="newsletter-msg error">Une erreur est survenue.</p>
                  )}
                </div>
              )}
            </div>

          </div>

          <div className="footer-bottom">
            <p>
              © {currentYear} Pline-studio. Tous droits réservés.
              <span
                onClick={() => setCurrentPage('admin')}
                style={{ cursor: 'pointer', opacity: 0.25, fontSize: '12px', marginLeft: '14px' }}
                title="Accès Admin"
              >
                🔒
              </span>
            </p>
          </div>
        </div>
      </footer>

      {/* Modales légales */}
      {activeLegal === 'mentions'   && <MentionsLegales     onClose={() => setActiveLegal(null)} />}
      {activeLegal === 'cgv'        && <CGV                 onClose={() => setActiveLegal(null)} />}
      {activeLegal === 'expedition' && <PolitiqueExpedition onClose={() => setActiveLegal(null)} />}
    </>
  );
};

export default Footer;
