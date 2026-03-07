import React, { useState, useEffect } from 'react';
import './Galerie.css';
import Cart from './Cart';
import { supabase } from './supabaseClient';

// ─── COMPOSANT : Page de détail d'une œuvre ───────────────────────────────────
const OeuvreDetail = ({ item, onClose }) => {
  return (
    <div className="oeuvre-detail-overlay" onClick={onClose}>
      <div className="oeuvre-detail-modal" onClick={e => e.stopPropagation()}>
        <button className="oeuvre-detail-close" onClick={onClose}>✕</button>
        <div className="oeuvre-detail-content">
          <div className="oeuvre-detail-image">
            <img src={item.image} alt={item.name} />
          </div>
          <div className="oeuvre-detail-info">
            <h2>{item.name}</h2>
            {item.year && <p className="oeuvre-detail-year">Réalisé en {item.year}</p>}
            {item.description && (
              <div className="oeuvre-detail-description">
                <h4>Description</h4>
                <p>{item.description}</p>
              </div>
            )}
            {item.forSale && item.price && (
              <p className="oeuvre-detail-price">
                {item.price}{item.price.toString().includes('€') ? '' : ' €'}
              </p>
            )}
            <span className={`oeuvre-detail-badge ${item.forSale ? 'badge-vente' : 'badge-portfolio'}`}>
              {item.forSale ? '🎨 En vente' : '📁 Portfolio'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

// ─── COMPOSANT PRINCIPAL : Galerie ───────────────────────────────────────────
const Galerie = () => {
  const [selectedCollection, setSelectedCollection] = useState('tout');
  const [selectedSection, setSelectedSection] = useState('vente');
  const [cartItems, setCartItems] = useState([]);
  const [showCart, setShowCart] = useState(false);
  const [selectedOeuvre, setSelectedOeuvre] = useState(null);

  // Upload photo portfolio
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [uploadFile, setUploadFile] = useState(null);
  const [uploadData, setUploadData] = useState({ name: '', year: '', description: '' });
  const [uploading, setUploading] = useState(false);

  const [products, setProducts] = useState({
    vente: { argile: [], peinture: [] },
    portfolio: { argile: [], peinture: [] }
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadProducts();
  }, []);

  const loadProducts = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase.from('products').select('*');
      if (error) throw error;

      const structuredData = {
        vente: { argile: [], peinture: [] },
        portfolio: { argile: [], peinture: [] }
      };

      data.forEach(item => {
        if (structuredData[item.section] && structuredData[item.section][item.category]) {
          structuredData[item.section][item.category].push({
            id: item.id,
            name: item.name,
            description: item.description || '',
            category: item.category,
            price: item.price,
            year: item.year,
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

  const getDisplayItems = () => {
    if (!products[selectedSection]) return [];
    const collections = products[selectedSection];
    const allItems = [...(collections.argile || []), ...(collections.peinture || [])];
    if (selectedCollection === 'tout') return allItems;
    return collections[selectedCollection] || [];
  };

  const addToCart = (item) => {
    setCartItems([...cartItems, item]);
    alert('Ajouté au panier');
  };

  // ─── Upload photo portfolio ─────────────────────────────────────────────────
  const handlePortfolioUpload = async () => {
    if (!uploadFile || !uploadData.name) {
      alert('Veuillez renseigner le nom et une image.');
      return;
    }
    setUploading(true);
    try {
      const fileExt = uploadFile.name.split('.').pop();
      const fileName = `${Math.random()}.${fileExt}`;

      const { error: uploadError } = await supabase.storage
        .from('products-images')
        .upload(fileName, uploadFile);
      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from('products-images')
        .getPublicUrl(fileName);

      const { error: insertError } = await supabase.from('products').insert([{
        name: uploadData.name,
        description: uploadData.description,
        year: uploadData.year,
        category: 'peinture',
        section: 'portfolio',
        image_url: publicUrl,
        price: null,
        weight: 0,
        forSale: false
      }]);
      if (insertError) throw insertError;

      alert('✅ Peinture ajoutée au portfolio !');
      setShowUploadModal(false);
      setUploadFile(null);
      setUploadData({ name: '', year: '', description: '' });
      loadProducts();
    } catch (err) {
      alert('Erreur : ' + err.message);
    } finally {
      setUploading(false);
    }
  };

  const displayItems = getDisplayItems();

  if (loading) return (
    <div className="loader-wrapper" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '50vh' }}>
      <div className="loader"></div>
      <p style={{ marginTop: '20px', fontFamily: 'Montserrat' }}>Chargement de la galerie...</p>
    </div>
  );

  return (
    <div className="galerie">
      <div className="container">
        <div className="galerie-header">
          <div className="section-selector">
            <button
              className={`section-btn ${selectedSection === 'vente' ? 'active' : ''}`}
              onClick={() => { setSelectedSection('vente'); setSelectedCollection('tout'); }}
            >
              En Vente
            </button>
            <button
              className={`section-btn ${selectedSection === 'portfolio' ? 'active' : ''}`}
              onClick={() => { setSelectedSection('portfolio'); setSelectedCollection('tout'); }}
            >
              Portfolio
            </button>
          </div>

          <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
            {selectedSection === 'portfolio' && (
              <button className="btn-secondary btn-small" onClick={() => setShowUploadModal(true)}>
                ➕ Ajouter une peinture
              </button>
            )}
            <button className="cart-button" onClick={() => setShowCart(true)}>
              <span className="cart-icon">🛒</span>
              Panier ({cartItems.length})
            </button>
          </div>
        </div>

        <div className="section-description">
          <h2>{selectedSection === 'vente' ? 'Œuvres Disponibles' : 'Archives & Expositions'}</h2>
          <p>{selectedSection === 'vente' ? "Pièces uniques disponibles à l'acquisition" : "Retrospective des créations passées"}</p>
        </div>

        <div className="filters">
          <button
            className={`filter-btn ${selectedCollection === 'tout' ? 'active' : ''}`}
            onClick={() => setSelectedCollection('tout')}
          >
            Tout voir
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
              <div
                key={item.id}
                className="gallery-card"
                style={{ cursor: 'pointer' }}
                onClick={() => setSelectedOeuvre(item)}
              >
                <div className={`card-image ${item.category}`}>
                  <img src={item.image} alt={item.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  <div className="card-hover-overlay">
                    <span>Voir les détails</span>
                  </div>
                  {!item.forSale && <div className="not-for-sale-badge">Portfolio</div>}
                </div>

                <div className="gallery-info">
                  <h3>{item.name}</h3>
                  {item.forSale ? (
                    <>
                      <p className="price">{item.price}{item.price && item.price.toString().includes('€') ? '' : ' €'}</p>
                      <button
                        className="btn-primary btn-small"
                        onClick={e => { e.stopPropagation(); addToCart(item); }}
                      >
                        Ajouter au panier
                      </button>
                    </>
                  ) : (
                    <p className="year">Réalisé en {item.year}</p>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Modal détail œuvre */}
      {selectedOeuvre && (
        <OeuvreDetail item={selectedOeuvre} onClose={() => setSelectedOeuvre(null)} />
      )}

      {/* Modal upload portfolio */}
      {showUploadModal && (
        <div className="oeuvre-detail-overlay" onClick={() => setShowUploadModal(false)}>
          <div className="oeuvre-detail-modal upload-modal" onClick={e => e.stopPropagation()}>
            <button className="oeuvre-detail-close" onClick={() => setShowUploadModal(false)}>✕</button>
            <h2>Ajouter une peinture au portfolio</h2>
            <div className="form-group" style={{ marginTop: '20px' }}>
              <label>Titre de l'œuvre *</label>
              <input
                type="text"
                placeholder="Ex: Forêt boréale"
                value={uploadData.name}
                onChange={e => setUploadData({ ...uploadData, name: e.target.value })}
                style={{ width: '100%', padding: '10px', marginTop: '6px', border: '1px solid #ddd', borderRadius: '8px' }}
              />
            </div>
            <div className="form-group" style={{ marginTop: '14px' }}>
              <label>Année</label>
              <input
                type="text"
                placeholder="Ex: 2024"
                value={uploadData.year}
                onChange={e => setUploadData({ ...uploadData, year: e.target.value })}
                style={{ width: '100%', padding: '10px', marginTop: '6px', border: '1px solid #ddd', borderRadius: '8px' }}
              />
            </div>
            <div className="form-group" style={{ marginTop: '14px' }}>
              <label>Description</label>
              <textarea
                placeholder="Techniques, matières, inspiration..."
                rows="4"
                value={uploadData.description}
                onChange={e => setUploadData({ ...uploadData, description: e.target.value })}
                style={{ width: '100%', padding: '10px', marginTop: '6px', border: '1px solid #ddd', borderRadius: '8px', resize: 'vertical' }}
              ></textarea>
            </div>
            <div className="form-group" style={{ marginTop: '14px' }}>
              <label>Photo *</label>
              <input
                type="file"
                accept="image/*"
                onChange={e => setUploadFile(e.target.files[0])}
                style={{ marginTop: '6px' }}
              />
            </div>
            <div style={{ display: 'flex', gap: '12px', marginTop: '24px' }}>
              <button className="btn-secondary" onClick={() => setShowUploadModal(false)}>Annuler</button>
              <button className="btn-primary" onClick={handlePortfolioUpload} disabled={uploading}>
                {uploading ? '⏳ Envoi...' : '✅ Ajouter au portfolio'}
              </button>
            </div>
          </div>
        </div>
      )}

      {showCart && (
        <Cart cartItems={cartItems} setCartItems={setCartItems} onClose={() => setShowCart(false)} />
      )}
    </div>
  );
};

export default Galerie;
