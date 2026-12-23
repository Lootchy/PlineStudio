import React, { useEffect, useRef, useState } from 'react';
import { ShoppingBag, Check, Droplet, RotateCcw } from 'lucide-react';
import './Accueil.css';
import monImage from '../assets/accueil_tableau.jpeg';
import atelierImage from '../assets/accueil.jpeg';
import MarblingBath from './MarblingBath';
import Ring from './Ring';
import Cart from './Cart';
import { formatPrice } from './studio';
import useCartFlight from './useCartFlight';
import { supabase } from './supabaseClient';

const Accueil = ({ setCurrentPage, cartItems = [], setCartItems }) => {
  const bathRef = useRef(null);
  const [works, setWorks] = useState([]);
  const [status, setStatus] = useState('loading'); // loading | ready | error
  const [showCart, setShowCart] = useState(false);
  const [loaded, setLoaded] = useState({});
  const { inCart, addToCart, justAdded, flyers, bump, pillRef } = useCartFlight(cartItems, setCartItems);

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const { data, error } = await supabase
          .from('products')
          .select('*')
          .eq('section', 'vente')
          .eq('category', 'peinture');
        if (error) throw error;
        if (!alive) return;
        setWorks(
          (data || []).map((item) => ({
            id: item.id,
            name: item.name,
            description: item.description || '',
            category: item.category,
            price: item.price,
            year: item.year,
            image: item.image_url,
            forSale: true,
          }))
        );
        setStatus('ready');
      } catch (err) {
        console.error('Erreur chargement œuvres:', err);
        if (alive) setStatus('error');
      }
    })();
    return () => { alive = false; };
  }, []);

  const go = (page) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="accueil">
      <section className="bath-hero" aria-labelledby="accueil-titre">
        <MarblingBath
          ref={bathRef}
          className="bath-canvas"
          label="Bain de marbrure aux couleurs des peintures : cliquez pour déposer une goutte, glissez pour peigner la couleur."
        />

        <div className="bath-copy">
          <h1 id="accueil-titre" className="bath-title">
            <span className="title-line"><span className="title-word" style={{ '--d': '120ms' }}>Créations</span></span>{' '}
            <span className="title-line"><span className="title-word" style={{ '--d': '260ms' }}>Artisanales</span></span>
          </h1>
          <p className="bath-subtitle">Peintures uniques</p>
          <button className="btn-drop" onClick={() => go('galerie')}>
            <Ring />
            Découvrir la galerie
          </button>
          <div className="bath-tools">
            <span className="bath-hint">Cliquez pour déposer une goutte, glissez pour peigner.</span>
            <button className="bath-tool" onClick={() => bathRef.current && bathRef.current.randomDrop()}>
              <Droplet size={16} strokeWidth={1.75} aria-hidden="true" />
              Une goutte
            </button>
            <button className="bath-tool" onClick={() => bathRef.current && bathRef.current.reset()}>
              <RotateCcw size={16} strokeWidth={1.75} aria-hidden="true" />
              Recommencer
            </button>
          </div>
        </div>

        <div className="featured-head">
          <h2 className="featured-title">Collections Vedettes</h2>
          <p className="featured-subtitle">Découvrez nos dernières créations</p>
        </div>
      </section>

      <section className="sheets" aria-label="Œuvres en vente">
        {status === 'loading' && (
          <ul className="sheet-row" aria-busy="true">
            {[0, 1, 2, 3].map((i) => (
              <li key={i} className="sheet sheet-ghost" aria-hidden="true">
                <div className="sheet-image" />
                <div className="sheet-line" />
                <div className="sheet-line short" />
              </li>
            ))}
          </ul>
        )}

        {status !== 'loading' && works.length > 0 && (
          <ul className="sheet-row" style={{ '--cols': Math.min(works.length + 1, 4) }}>
            {works.map((work, i) => {
              const added = inCart(work.id);
              return (
                <li key={work.id} className="sheet" style={{ '--i': i }}>
                  <div className="sheet-paper">
                  <div className={`sheet-image ${loaded[work.id] ? 'is-loaded' : ''}`}>
                    <img
                      src={work.image}
                      alt={work.name}
                      width="400"
                      height="500"
                      decoding="async"
                      fetchPriority="high"
                      onLoad={() => setLoaded((m) => ({ ...m, [work.id]: true }))}
                    />
                  </div>
                  <div className="sheet-body">
                    <h3 className="sheet-name">{work.name}</h3>
                    {work.year && <p className="sheet-year">Réalisé en {work.year}</p>}
                    <p className="sheet-price">{formatPrice(work.price)} CHF</p>
                    <button
                      className={`sheet-add ${added ? 'is-added' : ''} ${justAdded === work.id ? 'just-added' : ''}`}
                      onClick={(e) => addToCart(work, e)}
                      disabled={added}
                    >
                      {added ? (
                        <><Check size={16} strokeWidth={2} aria-hidden="true" /> Dans le panier</>
                      ) : (
                        <><ShoppingBag size={16} strokeWidth={1.75} aria-hidden="true" /> Ajouter au panier</>
                      )}
                    </button>
                  </div>
                  </div>
                </li>
              );
            })}
            <li className="sheet sheet-more" style={{ '--i': works.length }}>
              <button className="sheet-paper sheet-more-btn" onClick={() => go('galerie')}>
                <Ring />
                Découvrir la galerie
              </button>
            </li>
          </ul>
        )}

        {status !== 'loading' && works.length === 0 && (
          <p className="sheets-empty">
            Aucune œuvre en vente pour le moment.{' '}
            <button className="link-inline" onClick={() => go('galerie')}>Voir le portfolio dans la galerie</button>
          </p>
        )}

      </section>

      <div className="cart-float-zone" role="status" aria-live="polite">
        {cartItems.length > 0 && (
          <button ref={pillRef} className="cart-float" onClick={() => setShowCart(true)}>
            <span key={bump} className="cart-float-count">{cartItems.length}</span>
            <span>{cartItems.length > 1 ? 'œuvres' : 'œuvre'} dans le panier</span>
            <span className="cart-float-action">
              <ShoppingBag size={16} strokeWidth={1.75} aria-hidden="true" /> Voir le panier
            </span>
          </button>
        )}
      </div>

      {flyers.map((f) => (
        <span
          key={f.id}
          className="cart-flyer"
          aria-hidden="true"
          style={{ left: f.x0, top: f.y0, '--dx': `${f.dx}px`, '--dy': `${f.dy}px` }}
        />
      ))}

      <section className="plate" aria-labelledby="plate-titre">
        <figure className="plate-print">
          <img src={monImage} alt="Peinture" loading="lazy" decoding="async" />
        </figure>
        <div className="plate-text">
          <h2 id="plate-titre" className="plate-title">Peintures</h2>
          <p>Œuvres originales aux couleurs douces et harmonieuses</p>
          <button className="btn-line" onClick={() => go('galerie')}>
            <Ring />
            Voir la collection
          </button>
        </div>
      </section>

      <section className="studio" aria-labelledby="studio-titre">
        <svg className="studio-edge" viewBox="0 0 1440 60" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0 60 L0 34 C 120 10 220 50 360 30 S 600 0 760 26 S 1040 56 1180 24 S 1380 8 1440 22 L1440 60 Z" />
        </svg>
        <div className="studio-inner">
          <figure className="studio-print">
            <img src={atelierImage} alt="Table de travail de l'atelier, tubes d'acrylique et pinceaux" loading="lazy" decoding="async" />
          </figure>
          <div className="studio-text">
            <h2 id="studio-titre" className="studio-title">L'Art de Créer</h2>
            <p>
              Chaque pièce est créée avec attention et amour, alliant techniques
              traditionnelles et inspiration contemporaine. Découvrez l'histoire
              derrière chaque création.
            </p>
            <button className="btn-line" onClick={() => go('apropos')}>
              <Ring />
              En savoir plus
            </button>
          </div>
        </div>
      </section>

      {showCart && (
        <Cart cartItems={cartItems} setCartItems={setCartItems} onClose={() => setShowCart(false)} />
      )}
    </div>
  );
};

export default Accueil;
