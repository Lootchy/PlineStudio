import React, { useCallback, useEffect, useState } from 'react';
import { ShoppingBag, Check } from 'lucide-react';
import './Accueil.css';
import './Galerie.css';
import MarblingBath from './MarblingBath';
import Dialog from './Dialog';
import Cart from './Cart';
import { formatPrice } from './studio';
import useCartFlight from './useCartFlight';
import { supabase } from './supabaseClient';

const SECTIONS = {
  vente: { label: 'En Vente', title: 'Œuvres Disponibles', subtitle: "Pièces uniques disponibles à l'acquisition" },
  portfolio: { label: 'Portfolio', title: 'Archives & Expositions', subtitle: 'Retrospective des créations passées' },
};

const CATEGORIES = { peinture: 'Peinture', argile: 'Argile' };

// Bouton d'ajout au panier : même comportement que sur l'accueil.
const AddButton = ({ work, added, pulse, onAdd }) => (
  <button
    className={`sheet-add ${added ? 'is-added' : ''} ${pulse ? 'just-added' : ''}`}
    onClick={(e) => onAdd(work, e)}
    disabled={added}
  >
    {added ? (
      <><Check size={16} strokeWidth={2} aria-hidden="true" /> Dans le panier</>
    ) : (
      <><ShoppingBag size={16} strokeWidth={1.75} aria-hidden="true" /> Ajouter au panier</>
    )}
  </button>
);

// ─── Fiche d'une œuvre ───────────────────────────────────────────────────────
const OeuvreDetail = ({ item, added, pulse, onAdd, onClose }) => {
  return (
    <Dialog className="fiche" titleId="fiche-titre" closeLabel="Fermer la fiche" onClose={onClose}>
      <figure className="fiche-print">
        <img src={item.image} alt={item.name} decoding="async" />
      </figure>
      <div className="fiche-text">
        <p className="fiche-tag">{item.forSale ? 'En vente' : 'Portfolio'}</p>
        <h2 id="fiche-titre" className="fiche-title">{item.name}</h2>
        {item.year && <p className="fiche-year">Réalisé en {item.year}</p>}
        {item.description && <p className="fiche-description">{item.description}</p>}
        {item.forSale && item.price && (
          <>
            <p className="fiche-price">{formatPrice(item.price)} CHF</p>
            <AddButton work={item} added={added} pulse={pulse} onAdd={onAdd} />
          </>
        )}
      </div>
    </Dialog>
  );
};

// ─── Galerie ────────────────────────────────────────────────────────────────
const Galerie = ({ cartItems = [], setCartItems }) => {
  const [section, setSection] = useState('vente');
  const [category, setCategory] = useState('tout');
  const [items, setItems] = useState([]);
  const [status, setStatus] = useState('loading'); // loading | ready | error
  const [loaded, setLoaded] = useState({});
  const [selected, setSelected] = useState(null);
  const [showCart, setShowCart] = useState(false);
  const { inCart, addToCart, justAdded, flyers, bump, pillRef } = useCartFlight(cartItems, setCartItems);
  const closeFiche = useCallback(() => setSelected(null), []);

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const { data, error } = await supabase.from('products').select('*');
        if (error) throw error;
        if (!alive) return;
        setItems(
          (data || [])
            .filter((item) => SECTIONS[item.section] && CATEGORIES[item.category])
            .map((item) => ({
              id: item.id,
              name: item.name,
              description: item.description || '',
              category: item.category,
              section: item.section,
              price: item.price,
              year: item.year,
              image: item.image_url,
              forSale: item.section === 'vente',
            }))
        );
        setStatus('ready');
      } catch (err) {
        console.error('Erreur chargement produits:', err);
        if (alive) setStatus('error');
      }
    })();
    return () => { alive = false; };
  }, []);

  const inSection = items.filter((item) => item.section === section);
  // Les filtres n'apparaissent que s'il y a vraiment plusieurs matières à trier.
  const present = Object.keys(CATEGORIES).filter((c) => inSection.some((item) => item.category === c));
  const shown = category === 'tout' ? inSection : inSection.filter((item) => item.category === category);
  const copy = SECTIONS[section];

  const pickSection = (key) => {
    setSection(key);
    setCategory('tout');
  };

  return (
    <div className="galerie">
      <section className="galerie-bath" aria-labelledby="galerie-titre">
        <MarblingBath
          className="bath-canvas"
          label="Bain de marbrure : cliquez pour déposer une goutte, glissez pour peigner la couleur."
        />
        <div className="galerie-copy">
          <h1 id="galerie-titre" className="galerie-title" key={section}>{copy.title}</h1>
          <p className="galerie-subtitle">{copy.subtitle}</p>
          <div className="galerie-switch" role="group" aria-label="Choisir les œuvres affichées">
            {Object.entries(SECTIONS).map(([key, s]) => (
              <button
                key={key}
                className={`switch-btn ${section === key ? 'is-on' : ''}`}
                aria-pressed={section === key}
                onClick={() => pickSection(key)}
              >
                {s.label}
              </button>
            ))}
          </div>
          {present.length > 1 && (
            <div className="galerie-filters" role="group" aria-label="Filtrer par matière">
              {['tout', ...present].map((c) => (
                <button
                  key={c}
                  className={`filter-chip ${category === c ? 'is-on' : ''}`}
                  aria-pressed={category === c}
                  onClick={() => setCategory(c)}
                >
                  {c === 'tout' ? 'Tout voir' : CATEGORIES[c]}
                </button>
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="galerie-sheets" aria-label={copy.title}>
        {status === 'loading' && (
          <ul className="galerie-grid" aria-busy="true">
            {[0, 1, 2].map((i) => (
              <li key={i} className="sheet sheet-ghost" aria-hidden="true">
                <div className="sheet-paper">
                  <div className="sheet-image" />
                  <div className="sheet-line" />
                  <div className="sheet-line short" />
                </div>
              </li>
            ))}
          </ul>
        )}

        {status === 'error' && (
          <p className="galerie-empty">
            La galerie n'a pas pu être chargée. Vérifiez votre connexion puis rechargez la page.
          </p>
        )}

        {status === 'ready' && shown.length === 0 && (
          <p className="galerie-empty">Aucune œuvre dans cette catégorie pour le moment.</p>
        )}

        {status === 'ready' && shown.length > 0 && (
          <ul className="galerie-grid" key={`${section}-${category}`}>
            {shown.map((work, i) => (
              <li key={work.id} className="sheet" style={{ '--i': Math.min(i, 8) }}>
                <div className="sheet-paper">
                  <button
                    className={`sheet-image sheet-open ${loaded[work.id] ? 'is-loaded' : ''}`}
                    onClick={() => setSelected(work)}
                    aria-label={`Voir la fiche de « ${work.name} »`}
                  >
                    <img
                      src={work.image}
                      alt=""
                      width="400"
                      height="500"
                      loading={i < 3 ? 'eager' : 'lazy'}
                      decoding="async"
                      onLoad={() => setLoaded((m) => ({ ...m, [work.id]: true }))}
                    />
                  </button>
                  <div className="sheet-body">
                    <h3 className="sheet-name">{work.name}</h3>
                    {work.year && <p className="sheet-year">Réalisé en {work.year}</p>}
                    {work.forSale && (
                      <>
                        <p className="sheet-price">{formatPrice(work.price)} CHF</p>
                        <AddButton
                          work={work}
                          added={inCart(work.id)}
                          pulse={justAdded === work.id}
                          onAdd={addToCart}
                        />
                      </>
                    )}
                  </div>
                </div>
              </li>
            ))}
          </ul>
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

      {selected && (
        <OeuvreDetail
          item={selected}
          added={inCart(selected.id)}
          pulse={justAdded === selected.id}
          onAdd={addToCart}
          onClose={closeFiche}
        />
      )}

      {showCart && (
        <Cart cartItems={cartItems} setCartItems={setCartItems} onClose={() => setShowCart(false)} />
      )}
    </div>
  );
};

export default Galerie;
