import React from 'react';
import './APropos.css';

const APropos = () => {
  return (
    <div className="apropos">
      <div className="container">
        <h1 className="section-title">À Propos</h1>
        <p className="section-subtitle">L'histoire de notre atelier</p>

        <div className="apropos-content">
          <div className="apropos-text">
            <div className="text-section">
              <h3>Ma Passion</h3>
              <p>
                Bienvenue dans mon atelier d'art où chaque pièce raconte une histoire. 
                Depuis plus de 10 ans, nous créons des objets en argile et des peintures 
                qui célèbrent la beauté de l'artisanat fait main.
              </p>
            </div>
            
            <div className="text-section">
              <h3>Ma Démarche</h3>
              <p>
                Chaque création est unique, façonnée avec soin et attention aux détails. 
                J'utilise des matériaux de qualité et des techniques traditionnelles 
                pour donner vie à des pièces authentiques et intemporelles.
              </p>
            </div>

            <div className="text-section">
              <h3>Mes Valeurs</h3>
              <ul className="values-list">
                <li>
                  <span className="value-icon">✨</span>
                  <div>
                    <strong>Authenticité</strong>
                    <p>Chaque pièce est unique</p>
                  </div>
                </li>
                <li>
                  <span className="value-icon">🌿</span>
                  <div>
                    <strong>Durabilité</strong>
                    <p>Matériaux respectueux</p>
                  </div>
                </li>
                <li>
                  <span className="value-icon">💚</span>
                  <div>
                    <strong>Passion</strong>
                    <p>Créé avec amour</p>
                  </div>
                </li>
                <li>
                  <span className="value-icon">🎨</span>
                  <div>
                    <strong>Créativité</strong>
                    <p>Innovation et tradition</p>
                  </div>
                </li>
              </ul>
            </div>
          </div>

          <div className="apropos-visuals">
            <div className="image-placeholder main-image"></div>
            <div className="stats-grid">
              <div className="stat-card">
                <h4>3+</h4>
                <p>Années d'expérience</p>
              </div>
              <div className="stat-card">
                <h4>500+</h4>
                <p>Créations uniques</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default APropos;