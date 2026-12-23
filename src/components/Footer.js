import React, { useRef, useState } from 'react';
import { Lock } from 'lucide-react';
import './Footer.css';
import { supabase } from './supabaseClient';
import { EMAIL, EMAIL_PATTERN } from './studio';
import Ring from './Ring';
import MentionsLegales from './MentionsLegales';
import CGV from './CGV';
import PolitiqueExpedition from './PolitiqueExpedition';

const PAGES = [
  { id: 'accueil', label: 'Accueil' },
  { id: 'galerie', label: 'Galerie' },
  { id: 'apropos', label: 'À propos' },
  { id: 'contact', label: 'Contact' },
];

const LEGAL = [
  { id: 'mentions', label: 'Mentions légales', Page: MentionsLegales },
  { id: 'cgv', label: 'Conditions générales de vente', Page: CGV },
  { id: 'expedition', label: "Politique d'expédition", Page: PolitiqueExpedition },
];

const NEWSLETTER_MESSAGES = {
  ok: 'Inscription confirmée !',
  exists: 'Cet email est déjà inscrit.',
  invalid: 'Indiquez une adresse email complète.',
  error: "L'inscription n'a pas abouti. Réessayez dans un instant.",
};

const Footer = ({ setCurrentPage }) => {
  const [activeLegal, setActiveLegal] = useState(null); // 'mentions' | 'cgv' | 'expedition'
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState(''); // '' | 'sending' | 'ok' | 'exists' | 'invalid' | 'error'
  const emailRef = useRef(null);

  const go = (page) => {
    setCurrentPage(page);
    window.scrollTo(0, 0);
  };

  const handleNewsletter = async (e) => {
    e.preventDefault();
    if (status === 'sending') return;
    const address = email.trim();
    if (!EMAIL_PATTERN.test(address)) {
      setStatus('invalid');
      emailRef.current?.focus();
      return;
    }

    setStatus('sending');
    try {
      // Vérifier si l'email existe déjà
      const { data: existing } = await supabase
        .from('newsletter')
        .select('id')
        .eq('email', address)
        .single();

      if (existing) {
        setStatus('exists');
        return;
      }

      const { error } = await supabase
        .from('newsletter')
        .insert([{ email: address, created_at: new Date().toISOString() }]);

      if (error) throw error;
      setStatus('ok');
      setEmail('');
    } catch (err) {
      console.error(err);
      setStatus('error');
    }
  };

  const legal = LEGAL.find((l) => l.id === activeLegal);
  const isProblem = status === 'invalid' || status === 'error';

  return (
    <>
      <footer className="footer">
        {/* Le bas de page replonge dans le bain blanc, bordé d'une veine d'or. */}
        <svg className="footer-edge" viewBox="0 0 1440 60" preserveAspectRatio="none" aria-hidden="true">
          <path className="edge-water" d="M0 61 L0 26 C 140 52 280 8 440 24 S 720 56 880 34 S 1160 4 1300 26 S 1390 42 1440 42 L1440 61 Z" />
          <path className="edge-vein" d="M0 26 C 140 52 280 8 440 24 S 720 56 880 34 S 1160 4 1300 26 S 1390 42 1440 42" />
        </svg>

        <div className="footer-content">
          <div className="footer-studio">
            <p className="footer-name">Pline-studio</p>
            <p>Créations picturales uniques inspirées de la nature et de la géologie, depuis plus de dix ans.</p>
            <p>
              <a className="footer-mail" href={`mailto:${EMAIL}`}>{EMAIL}</a>
              <br />
              Lausanne, Suisse
            </p>
          </div>

          <nav className="footer-pages" aria-labelledby="footer-pages-titre">
            <h2 id="footer-pages-titre">Navigation</h2>
            <ul>
              {PAGES.map((p) => (
                <li key={p.id}>
                  <button type="button" className="footer-link" onClick={() => go(p.id)}>{p.label}</button>
                </li>
              ))}
            </ul>
          </nav>

          <div className="footer-legal">
            <h2>Informations légales</h2>
            <ul>
              {LEGAL.map((l) => (
                <li key={l.id}>
                  <button type="button" className="footer-link" onClick={() => setActiveLegal(l.id)}>{l.label}</button>
                </li>
              ))}
            </ul>
          </div>

          <form className="footer-news" onSubmit={handleNewsletter} noValidate>
            <h2>Newsletter</h2>
            <p>Recevez une notification lors de la mise en vente de nouvelles œuvres.</p>
            <div className="field">
              <label htmlFor="newsletter-email">Email</label>
              <input
                ref={emailRef}
                id="newsletter-email"
                type="email"
                autoComplete="email"
                placeholder="votre@email.com"
                value={email}
                readOnly={status === 'sending'}
                onChange={(e) => { setEmail(e.target.value); setStatus(''); }}
                aria-invalid={status === 'invalid' ? 'true' : undefined}
                aria-describedby="newsletter-statut"
              />
            </div>
            <div className="news-foot">
              <button type="submit" className="btn-line" aria-disabled={status === 'sending'}>
                <Ring />
                {status === 'sending' ? 'Inscription…' : "S'inscrire"}
              </button>
              <p id="newsletter-statut" className={`news-status ${isProblem ? 'is-problem' : ''}`} role="status">
                {NEWSLETTER_MESSAGES[status] && <span key={status}>{NEWSLETTER_MESSAGES[status]}</span>}
              </p>
            </div>
          </form>
        </div>

        <div className="footer-bottom">
          <p>© {new Date().getFullYear()} Pline-studio. Tous droits réservés.</p>
          <button type="button" className="footer-admin" aria-label="Accès admin" title="Accès admin" onClick={() => go('admin')}>
            <Lock size={15} strokeWidth={1.75} aria-hidden="true" />
          </button>
        </div>
      </footer>

      {legal && <legal.Page onClose={() => setActiveLegal(null)} />}
    </>
  );
};

export default Footer;
