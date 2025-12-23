import React from 'react';
import './Footer.css';

const Footer = () => {
  const currentYear = new Date().getFullYear();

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
              <li><a href="#accueil">Accueil</a></li>
              <li><a href="#galerie">Galerie</a></li>
              <li><a href="#apropos">À Propos</a></li>
              <li><a href="#contact">Contact</a></li>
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
          <p>© {currentYear} Atelier d'Art. Tous droits réservés.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;