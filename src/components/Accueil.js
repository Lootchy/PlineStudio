import React from 'react';
import './Accueil.css';

const Accueil = ({ setCurrentPage }) => {
  return (
    <div className="accueil">
      <section className="hero">
        <div className="hero-content">
          <h1 className="hero-title">Créations Artisanales</h1>
          <p className="hero-subtitle">Objets en argile & Peintures uniques</p>
          <div className="hero-buttons">
            <button 
              className="btn-primary"
              onClick={() => {
                setCurrentPage('galerie');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            >
              Découvrir la galerie
            </button>
          </div>
        </div>
      </section>

      <section className="featured">
        <div className="container">
          <h2 className="section-title">Collections Vedettes</h2>
          <p className="section-subtitle">Découvrez nos dernières créations</p>
          
          <div className="featured-grid">
            <div className="featured-card">
              <div className="featured-image argile"></div>
              <div className="featured-content">
                <h3>Objets en Argile</h3>
                <p>Pièces uniques façonnées à la main avec passion et savoir-faire</p>
                <button 
                  className="btn-secondary"
                  onClick={() => {
                    setCurrentPage('galerie');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                >
                  Voir la collection
                </button>
              </div>
            </div>
            
            <div className="featured-card">
              <div className="featured-image peinture"></div>
              <div className="featured-content">
                <h3>Peintures</h3>
                <p>Œuvres originales aux couleurs douces et harmonieuses</p>
                <button 
                  className="btn-secondary"
                  onClick={() => {
                    setCurrentPage('galerie');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                >
                  Voir la collection
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="about-preview">
        <div className="container">
          <div className="about-preview-content">
            <h2>L'Art de Créer</h2>
            <p>
              Chaque pièce est créée avec attention et amour, alliant techniques 
              traditionnelles et inspiration contemporaine. Découvrez l'histoire 
              derrière chaque création.
            </p>
            <button 
              className="btn-secondary"
              onClick={() => {
                setCurrentPage('apropos');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            >
              En savoir plus
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Accueil;