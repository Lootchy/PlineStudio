import React from 'react';
import './APropos.css';
import MarblingBath from './MarblingBath';
import Ring from './Ring';
import atelierImage from '../assets/accueil.jpeg';
import tableauImage from '../assets/accueil_tableau.jpeg';

const APropos = ({ setCurrentPage }) => {
  const go = (page) => {
    if (setCurrentPage) setCurrentPage(page);
    window.scrollTo(0, 0);
  };

  return (
    <div className="apropos">
      <section className="apropos-bath" aria-labelledby="apropos-titre">
        <MarblingBath
          className="bath-canvas"
          label="Bain de marbrure : cliquez pour déposer une goutte, glissez pour peigner la couleur."
        />
        <div className="apropos-copy">
          <h1 id="apropos-titre" className="apropos-title">À propos</h1>
          <p className="apropos-subtitle">L'histoire de l'atelier</p>
          <p className="apropos-welcome">
            Bienvenue dans mon atelier d'art, un espace où chaque toile raconte une histoire et une émotion.
          </p>
        </div>
      </section>

      <section className="apropos-story" aria-label="Mon travail">
        <figure className="apropos-print">
          <img
            src={atelierImage}
            alt="Ma table de travail à l'atelier : tubes d'acrylique, pinceaux et une toile en cours"
            width="899"
            height="1599"
          />
          <figcaption>
            <span className="print-place">L'atelier, Lausanne</span>
            <span className="print-facts">
              <span><strong>+10</strong> ans de peinture</span>
              <span><strong>50+</strong> créations uniques</span>
            </span>
          </figcaption>
        </figure>

        <div className="apropos-text">
          <p className="apropos-lead">
            Je peins depuis plus de dix ans des sujets qui me tiennent profondément à cœur et qui partagent
            un fil conducteur commun : <em>notre planète, la Terre.</em>
          </p>
          <p>
            Mon travail s'inspire de l'environnement au sens large, avec une attention particulière portée à la
            biodiversité et à la géologie, véritables sources de formes, de textures et de mouvements. Ces
            thématiques traversent l'ensemble de mes créations et se déclinent à travers différentes techniques,
            gestes picturaux et matières.
          </p>
        </div>
      </section>

      <section className="apropos-gesture" aria-labelledby="apropos-geste">
        <svg className="apropos-edge" viewBox="0 0 1440 60" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0 60 L0 30 C 160 6 300 48 460 28 S 720 2 900 24 S 1180 54 1320 26 S 1410 14 1440 20 L1440 60 Z" />
        </svg>
        <div className="gesture-inner">
          <div className="gesture-text">
            <h2 id="apropos-geste" className="gesture-title">Le geste et la matière</h2>
            <p>
              À travers chaque peinture, j'explore les contrastes, la matière et le rythme du geste afin de
              retranscrire la force, la beauté et la complexité du monde naturel. Chaque œuvre est pensée comme
              une invitation à la contemplation et à la réflexion sur notre lien à la planète.
            </p>
            <p>
              Chaque création est unique, peinte avec soin et attention aux détails. J'utilise des matériaux de
              qualité et des techniques traditionnelles pour donner vie à des pièces authentiques et intemporelles.
            </p>
            <div className="gesture-actions">
              <button className="btn-drop" onClick={() => go('galerie')}>
                <Ring />
                Découvrir la galerie
              </button>
              <button className="btn-line" onClick={() => go('contact')}>
                <Ring />
                M'écrire
              </button>
            </div>
          </div>
          <figure className="gesture-print">
            <img src={tableauImage} alt="Une de mes peintures" loading="lazy" width="1600" height="1600" />
          </figure>
        </div>
      </section>
    </div>
  );
};

export default APropos;
