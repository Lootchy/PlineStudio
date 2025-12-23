import React, { useState, useEffect } from 'react';
import './Galerie.css';
import Cart from './Cart';
import { supabase } from './supabaseClient'; // N'oublie pas d'importer ta config Supabase

const Galerie = () => {
  const [selectedCollection, setSelectedCollection] = useState('tout');
  const [selectedSection, setSelectedSection] = useState('vente');
  const [cartItems, setCartItems] = useState([]);
  const [showCart, setShowCart] = useState(false);
  
  // Structure initiale vide respectant ton format original
  const [products, setProducts] = useState({
    vente: { argile: [], peinture: [] },
    portfolio: { argile: [], peinture: [] }
  });
  const [loading, setLoading] = useState(true);

  // Charger les produits depuis Supabase au démarrage
  useEffect(() => {
    loadProducts();
  }, []);

  const loadProducts = async () => {
    setLoading(true);
    try {
      // 1. Appel à Supabase pour récupérer TOUS les produits
      const { data, error } = await supabase
        .from('products')
        .select('*');

      if (error) throw error;

      // 2. Transformation des données : De "Liste Plate" vers "Structure Imbriquée"
      const structuredData = {
        vente: { argile: [], peinture: [] },
        portfolio: { argile: [], peinture: [] }
      };

      data.forEach(item => {
        // On vérifie que la section et la catégorie existent bien dans notre structure
        // item.section doit valoir 'vente' ou 'portfolio'
        // item.category doit valoir 'argile' ou 'peinture'
        if (structuredData[item.section] && structuredData[item.section][item.category]) {
          
          structuredData[item.section][item.category].push({
            id: item.id,
            name: item.name,
            category: item.category,
            price: item.price,
            year: item.year,
            // Important : on mappe l'URL de Supabase vers la propriété 'image' attendue par ton code
            image: item.image_url, 
            forSale: item.section === 'vente'
          });
        }
      });

      setProducts(structuredData);

    } catch (error) {
      console.error('Erreur chargement produits:', error);
    } finally {
      setLoading(false);
    }
  };

  // Obtenir les items à afficher selon la section et le filtre
  const getDisplayItems = () => {
    // Sécurité : si les produits ne sont pas encore chargés
    if (!products[selectedSection]) return [];

    const collections = products[selectedSection];
    
    // Si on veut "tout", on combine argile et peinture
    const allItems = [
      ...(collections.argile || []),
      ...(collections.peinture || [])
    ];
    
    if (selectedCollection === 'tout') return allItems;
    
    // Sinon on renvoie la catégorie spécifique
    return collections[selectedCollection] || [];
  };

  const addToCart = (item) => {
    setCartItems([...cartItems, item]);
    // Petit feedback visuel optionnel ou alert
    alert('Ajouté au panier'); 
  };

  const displayItems = getDisplayItems();

  if (loading) return (
    <div className="loader-wrapper" style={{
      display: 'flex', 
      flexDirection: 'column', 
      alignItems: 'center', 
      justifyContent: 'center', 
      minHeight: '50vh'
    }}>
      <div className="loader"></div> {/* Juste le rond qui tourne */}
      <p style={{marginTop: '20px', fontFamily: 'Montserrat'}}>Chargement de la galerie...</p>
    </div>
  );

  return (
    <div className="galerie">
      <div className="container">
        <div className="galerie-header">
          <div className="section-selector">
            <button 
              className={`section-btn ${selectedSection === 'vente' ? 'active' : ''}`}
              onClick={() => {
                setSelectedSection('vente');
                setSelectedCollection('tout'); // Reset filtre quand on change de section
              }}
            >
              En Vente
            </button>
            <button 
              className={`section-btn ${selectedSection === 'portfolio' ? 'active' : ''}`}
              onClick={() => {
                setSelectedSection('portfolio');
                setSelectedCollection('tout');
              }}
            >
              Portfolio
            </button>
          </div>

          <button className="cart-button" onClick={() => setShowCart(true)}>
            <span className="cart-icon">🛒</span>
            Panier ({cartItems.length})
          </button>
        </div>

        <div className="section-description">
          <h2>{selectedSection === 'vente' ? 'Œuvres Disponibles' : 'Archives & Expositions'}</h2>
          <p>
            {selectedSection === 'vente' 
              ? "Pièces uniques disponibles à l'acquisition" 
              : "Retrospective des créations passées"}
          </p>
        </div>

        <div className="filters">
          <button 
            className={`filter-btn ${selectedCollection === 'tout' ? 'active' : ''}`}
            onClick={() => setSelectedCollection('tout')}
          >
            Tout voir
          </button>
          <button 
            className={`filter-btn ${selectedCollection === 'argile' ? 'active' : ''}`}
            onClick={() => setSelectedCollection('argile')}
          >
            Argile
          </button>
          <button 
            className={`filter-btn ${selectedCollection === 'peinture' ? 'active' : ''}`}
            onClick={() => setSelectedCollection('peinture')}
          >
            Peinture
          </button>
        </div>

        {displayItems.length === 0 ? (
          <p className="no-items">Aucune œuvre dans cette catégorie pour le moment.</p>
        ) : (
          <div className="gallery-grid">
            {displayItems.map(item => (
              <div key={item.id} className="gallery-card">
                <div className={`card-image ${item.category}`}>
                  <img 
                    src={item.image} 
                    alt={item.name} 
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                  {/* Badges */}
                  {item.category && (
                    <div className="category-badge-corner">
                      {item.category === 'argile' ? '🏺' : '🎨'}
                    </div>
                  )}
                  {!item.forSale && (
                    <div className="not-for-sale-badge">Portfolio</div>
                  )}
                </div>
                
                <div className="gallery-info">
                  <h3>{item.name}</h3>
                  {item.forSale ? (
                    <>
                      <p className="price">
                        {item.price} {item.price && item.price.toString().includes('€') ? '' : '€'}
                      </p>
                      <button 
                        className="btn-primary btn-small"
                        onClick={() => addToCart(item)}
                      >
                        Ajouter au panier
                      </button>
                    </>
                  ) : (
                    <>
                      <p className="year">Réalisé en {item.year}</p>
                      <button className="btn-secondary btn-small" disabled>
                        Non disponible
                      </button>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {showCart && (
        <Cart 
          cartItems={cartItems}
          setCartItems={setCartItems}
          onClose={() => setShowCart(false)}
        />
      )}
    </div>
  );
};

export default Galerie;