import React from 'react';
import './APropos.css';
import monImage from '../assets/accueil.jpeg';
const APropos = () => {
  return (
    <div className="apropos">
      <div className="container">
        <h1 className="section-title">À Propos</h1>
        <p className="section-subtitle">L'histoire de l'atelier</p>

        <div className="apropos-content">
          <div className="apropos-text">
            <div className="text-section">
              <p>
                Bienvenue dans mon atelier d'art, un espace où chaque toile raconte une histoire et une émotion.
              </p>
              <p style={{ marginTop: '16px' }}>
                Je peins depuis plus de dix ans des sujets qui me tiennent profondément à cœur et qui partagent un fil conducteur commun : notre planète, la Terre.
              </p>
              <p style={{ marginTop: '16px' }}>
                Mon travail s'inspire de l'environnement au sens large, avec une attention particulière portée à la biodiversité et à la géologie, véritables sources de formes, de textures et de mouvements. Ces thématiques traversent l'ensemble de mes créations et se déclinent à travers différentes techniques, gestes picturaux et matières.
              </p>
              <p style={{ marginTop: '16px' }}>
                À travers chaque peinture, j'explore les contrastes, la matière et le rythme du geste afin de retranscrire la force, la beauté et la complexité du monde naturel. Chaque œuvre est pensée comme une invitation à la contemplation et à la réflexion sur notre lien à la planète.
              </p>
              <p style={{ marginTop: '16px' }}>
                Chaque création est unique, peinte avec soin et attention aux détails. J'utilise des matériaux de qualité et des techniques traditionnelles pour donner vie à des pièces authentiques et intemporelles.
              </p>
            </div>
          </div>

          <div className="apropos-visuals">
            <img src={monImage} alt="Atelier de peinture" className="main-image" />
            <div className="stats-grid">
              <div className="stat-card">
                <h4>+10</h4>
                <p>Années d'expérience</p>
              </div>
              <div className="stat-card">
                <h4>50+</h4>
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
