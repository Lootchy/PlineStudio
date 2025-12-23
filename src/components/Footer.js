import React from 'react';
import './Footer.css';

// ✅ On récupère setCurrentPage pour faire fonctionner les liens et le bouton admin
const Footer = ({ setCurrentPage }) => {
  const currentYear = new Date().getFullYear();

  // Petite fonction pour gérer le clic sur les liens (évite le rechargement de page)
  const handleNavClick = (page, e) => {
    e.preventDefault(); // Empêche le # dans l'URL
    setCurrentPage(page);
    window.scrollTo(0, 0); // Remonte en haut de la page
  };

  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-content">
          <div className="footer-section">
            <h4>Atelier d'Art</h4>
            <p>Créations artisanales uniques faites avec passion depuis 2014</p>
          </div>
          
          <div className="footer-section">
            <h4>Navigation</h4>
            <ul>
              <li><a href="#accueil" onClick={(e) => handleNavClick('accueil', e)}>Accueil</a></li>
              <li><a href="#galerie" onClick={(e) => handleNavClick('galerie', e)}>Galerie</a></li>
              <li><a href="#apropos" onClick={(e) => handleNavClick('apropos', e)}>À Propos</a></li>
              <li><a href="#contact" onClick={(e) => handleNavClick('contact', e)}>Contact</a></li>
            </ul>
          </div>
          
          <div className="footer-section">
            <h4>Contact</h4>
            <p>plinestudio25@gmail.com</p>
            <p>+33 6 12 34 56 78</p>
            <p>Genève, Suisse</p>
          </div>
        </div>
        
        <div className="footer-bottom">
          <p>
            © {currentYear} Atelier d'Art. Tous droits réservés.
            
            {/* 👇 LE BOUTON SECRET ADMIN 👇 */}
            <span 
              onClick={() => setCurrentPage('admin')} 
              style={{ cursor: 'pointer', opacity: 0.3, fontSize: '12px', marginLeft: '10px' }}
              title="Accès Admin"
            >
              🔒
            </span>
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;