import React, { useState, useEffect } from 'react';
import { supabase } from '../supabaseClient';
import emailjs from '@emailjs/browser';
import lightPhoto from './lightPhoto';
import './AdminPanel.css';

const AdminPanel = ({ onLogout }) => {
  const [allProducts, setAllProducts] = useState([]);
  const [filterSection, setFilterSection] = useState('vente');
  const [filterCategory, setFilterCategory] = useState('argile');
  const [editingProduct, setEditingProduct] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const [imageFile, setImageFile] = useState(null);

  // Newsletter
  const [showNewsletter, setShowNewsletter] = useState(false);
  const [newsletterSubject, setNewsletterSubject] = useState('');
  const [newsletterBody, setNewsletterBody] = useState('');
  const [newsletterStatus, setNewsletterStatus] = useState('');
  const [subscriberCount, setSubscriberCount] = useState(0);

  // Formulaire avec le champ WEIGHT
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    weight: '',
    year: new Date().getFullYear().toString(),
    category: 'argile',
    section: 'vente',
    image_url: ''
  });

  useEffect(() => {
    loadProducts();
    loadSubscriberCount();
  }, []);

  const loadSubscriberCount = async () => {
    try {
      const { count } = await supabase
        .from('newsletter')
        .select('*', { count: 'exact', head: true });
      setSubscriberCount(count || 0);
    } catch (e) { console.error(e); }
  };

  const handleSendNewsletter = async () => {
    if (!newsletterSubject || !newsletterBody) {
      alert('Merci de remplir le sujet et le message.');
      return;
    }
    setNewsletterStatus('sending');
    try {
      const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:4242';
      const { data: { session } } = await supabase.auth.getSession();
      const res = await fetch(`${API_URL}/send-newsletter`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${session?.access_token || ''}`
        },
        body: JSON.stringify({ subject: newsletterSubject, html_content: newsletterBody })
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.error || 'Erreur serveur');

      // Envoyer via EmailJS à chaque abonné
      const SERVICE_ID = 'service_dbld4x9';
      const TEMPLATE_ID = 'template_i3869up';
      const PUBLIC_KEY  = 'jfqgj4uQ-XdvWp_JP';

      let sent = 0;
      for (const email of data.emails) {
        await emailjs.send(SERVICE_ID, TEMPLATE_ID, {
          subject: newsletterSubject,
          title: 'Nouvelle œuvre disponible - Pline-studio',
          html_content: newsletterBody,
          to_email: email
        }, PUBLIC_KEY);
        sent++;
      }

      alert(`✅ Newsletter envoyée à ${sent} abonné(s) !`);
      setNewsletterStatus('ok');
      setNewsletterSubject('');
      setNewsletterBody('');
      setShowNewsletter(false);
    } catch (err) {
      console.error(err);
      setNewsletterStatus('error');
      alert('Erreur lors de l\'envoi : ' + err.message);
    } finally {
      setNewsletterStatus('');
    }
  };

  const loadProducts = async () => {
    setLoading(true);
    try {
      console.log('🔄 Chargement des produits...');
      
      const { data, error } = await supabase
        .from('products')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        console.error('❌ Erreur Supabase:', error);
        throw error;
      }

      console.log('✅ Produits chargés:', data);
      console.log('📊 Nombre de produits:', data?.length || 0);
      
      setAllProducts(data || []);
    } catch (error) {
      console.error('❌ Erreur chargement:', error.message);
      alert('Erreur lors du chargement des produits: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (product) => {
    console.log('✏️ Édition du produit:', product);
    setEditingProduct(product);
    setFormData({
      name: product.name || '',
      description: product.description || '',
      price: product.price || '',
      weight: product.weight || '',
      year: product.year || '',
      category: product.category || 'argile',
      section: product.section || 'vente',
      image_url: product.image_url || ''
    });
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Supprimer ce produit définitivement ?')) {
      try {
        const { error } = await supabase.from('products').delete().eq('id', id);
        if (error) throw error;
        console.log('🗑️ Produit supprimé');
        loadProducts();
      } catch (error) {
        alert('Erreur suppression: ' + error.message);
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);

    try {
      let finalImageUrl = formData.image_url;

      // Gestion de l'upload d'image
      if (imageFile) {
        const photo = await lightPhoto(imageFile);
        const fileExt = photo.name.split('.').pop();
        const fileName = `${Math.random()}.${fileExt}`;
        
        console.log('📤 Upload image:', fileName);
        
        const { error: uploadError, data } = await supabase.storage
          .from('products-images')
          .upload(fileName, photo, { cacheControl: '31536000' }); // nom unique : gardée un an en cache

        if (uploadError) {
          console.error('❌ Erreur upload:', uploadError);
          throw uploadError;
        }

        const { data: { publicUrl } } = supabase.storage
          .from('products-images')
          .getPublicUrl(fileName);
        
        finalImageUrl = publicUrl;
        console.log('✅ Image uploadée:', publicUrl);
      }

      const productData = {
        name: formData.name,
        description: formData.description,
        price: formData.price,
        weight: parseInt(formData.weight) || 0,
        year: formData.year,
        category: formData.category,
        section: formData.section,
        image_url: finalImageUrl,
        forSale: formData.section === 'vente'
      };

      console.log('💾 Données à enregistrer:', productData);

      if (editingProduct) {
        const { error } = await supabase
          .from('products')
          .update(productData)
          .eq('id', editingProduct.id);
        if (error) throw error;
        console.log('✅ Produit mis à jour');
      } else {
        const { error } = await supabase
          .from('products')
          .insert([productData]);
        if (error) throw error;
        console.log('✅ Produit créé');
      }

      setShowForm(false);
      setEditingProduct(null);
      setImageFile(null);
      setFormData({ 
        name: '', 
        description: '', 
        price: '', 
        weight: '', 
        year: new Date().getFullYear().toString(), 
        category: 'argile', 
        section: 'vente', 
        image_url: '' 
      });
      loadProducts();
      alert('Produit enregistré avec succès !');
    } catch (error) {
      console.error('❌ Erreur enregistrement:', error);
      alert('Erreur: ' + error.message);
    } finally {
      setSaving(false);
    }
  };

  const currentProducts = allProducts.filter(p => {
    const matchSection = p.section === filterSection;
    const matchCategory = p.category === filterCategory;
    return matchSection && matchCategory;
  });

  console.log('🎯 Filtres actifs - Section:', filterSection, '| Catégorie:', filterCategory);
  console.log('📦 Produits filtrés:', currentProducts.length);

  return (
    <div className="admin-panel">
      <header className="admin-header">
        <h1>Pline Studio - Admin</h1>
        <div className="admin-controls">
          <button 
            onClick={() => { 
              setShowForm(true); 
              setEditingProduct(null);
              setFormData({
                name: '', 
                description: '', 
                price: '', 
                weight: '', 
                year: new Date().getFullYear().toString(), 
                category: 'argile', 
                section: 'vente', 
                image_url: '' 
              });
            }} 
            className="btn-primary"
          >
            ➕ Ajouter un produit
          </button>
          <button onClick={onLogout} className="btn-secondary">Déconnexion</button>
          <button onClick={() => setShowNewsletter(true)} className="btn-newsletter">
            📧 Newsletter ({subscriberCount} abonnés)
          </button>
        </div>
      </header>

      {showForm && (
        <div className="modal-overlay">
          <div className="admin-modal">
            <h2>{editingProduct ? 'Modifier le produit' : 'Nouveau produit'}</h2>
            <form onSubmit={handleSubmit}>
              <div className="form-grid">
                <div className="form-group">
                  <label>Nom de l'œuvre *</label>
                  <input 
                    type="text" 
                    value={formData.name} 
                    onChange={(e) => setFormData({...formData, name: e.target.value})} 
                    required 
                    placeholder="Ex: Vase Bleu"
                  />
                </div>
                
                <div className="form-group">
                  <label>Prix (CHF)</label>
                  <input 
                    type="number" 
                    value={formData.price} 
                    onChange={(e) => setFormData({...formData, price: e.target.value})} 
                    placeholder="Ex: 45" 
                  />
                </div>
                
                <div className="form-group">
                  <label>Poids (grammes) *</label>
                  <input 
                    type="number" 
                    value={formData.weight} 
                    onChange={(e) => setFormData({...formData, weight: e.target.value})} 
                    placeholder="Ex: 800" 
                    required 
                  />
                  <small style={{color: '#666'}}>Indispensable pour calculer les frais de port.</small>
                </div>
                
                <div className="form-group">
                  <label>Année</label>
                  <input 
                    type="text" 
                    value={formData.year} 
                    onChange={(e) => setFormData({...formData, year: e.target.value})} 
                    placeholder="2024"
                  />
                </div>
                
                <div className="form-group">
                  <label>Section *</label>
                  <select 
                    value={formData.section} 
                    onChange={(e) => setFormData({...formData, section: e.target.value})}
                  >
                    <option value="vente">En vente</option>
                    <option value="portfolio">Portfolio (Pas à vendre)</option>
                  </select>
                </div>
                
                <div className="form-group">
                  <label>Catégorie *</label>
                  <select 
                    value={formData.category} 
                    onChange={(e) => setFormData({...formData, category: e.target.value})}
                  >
                    <option value="argile">Argile</option>
                    <option value="peinture">Peinture</option>
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label>Description</label>
                <textarea 
                  value={formData.description} 
                  onChange={(e) => setFormData({...formData, description: e.target.value})} 
                  rows="3"
                  placeholder="Description de l'œuvre..."
                ></textarea>
              </div>

              <div className="form-group">
                <label>Image</label>
                <input 
                  type="file" 
                  accept="image/*" 
                  onChange={(e) => setImageFile(e.target.files[0])} 
                />
                {formData.image_url && !imageFile && (
                  <p className="img-preview-text">✅ Image actuelle enregistrée</p>
                )}
                {imageFile && (
                  <p className="img-preview-text">📁 Nouvelle image sélectionnée: {imageFile.name}</p>
                )}
              </div>

              <div className="form-actions">
                <button 
                  type="button" 
                  onClick={() => {
                    setShowForm(false);
                    setImageFile(null);
                  }} 
                  className="btn-secondary" 
                  disabled={saving}
                >
                  Annuler
                </button>
                <button type="submit" className="btn-primary" disabled={saving}>
                  {saving ? '⏳ Enregistrement...' : '💾 Enregistrer le produit'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="admin-content">
        <div className="filters-bar">
          <div className="filter-group">
            <button 
              onClick={() => setFilterSection('vente')} 
              className={filterSection === 'vente' ? 'active' : ''}
            >
              🛍️ Boutique
            </button>
            <button 
              onClick={() => setFilterSection('portfolio')} 
              className={filterSection === 'portfolio' ? 'active' : ''}
            >
              🎨 Portfolio
            </button>
          </div>
          <div className="filter-group">
            <button 
              onClick={() => setFilterCategory('argile')} 
              className={filterCategory === 'argile' ? 'active' : ''}
            >
              🏺 Argile
            </button>
            <button 
              onClick={() => setFilterCategory('peinture')} 
              className={filterCategory === 'peinture' ? 'active' : ''}
            >
              🎨 Peinture
            </button>
          </div>
        </div>

        {loading ? (
          <div className="empty-msg">⏳ Chargement des produits...</div>
        ) : (
          <>
            {currentProducts.length === 0 ? (
              <div className="empty-msg">
                Aucun produit dans cette catégorie.<br/>
                <small>Section: {filterSection} | Catégorie: {filterCategory}</small><br/>
                <small>Total produits en base: {allProducts.length}</small>
              </div>
            ) : (
              <div className="products-grid">
                {currentProducts.map(p => (
                  <div key={p.id} className="product-card">
                    <div className="product-image">
                      {p.image_url ? (
                        <img src={p.image_url} alt={p.name} />
                      ) : (
                        <div style={{color: '#999'}}>Pas d'image</div>
                      )}
                    </div>
                    <div className="product-info">
                      <h4>{p.name}</h4>
                      <p className="description-preview">
                        {p.description ? p.description.substring(0, 80) + '...' : 'Pas de description'}
                      </p>
                      <div className="product-details-row">
                        <span>{p.year || 'Année non définie'}</span>
                        <span>{p.price ? p.price + ' CHF' : 'Prix non défini'}</span>
                      </div>
                      <div className="weight-badge">
                        ⚖️ {p.weight ? `${p.weight}g` : 'Poids non saisi'}
                      </div>
                    </div>
                    <div className="product-actions">
                      <button onClick={() => handleEdit(p)} className="btn-edit">
                        ✏️ Modifier
                      </button>
                      <button onClick={() => handleDelete(p.id)} className="btn-delete">
                        🗑️ Supprimer
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>

      {/* ─── Modal Newsletter ────────────────────────────────────────── */}
      {showNewsletter && (
        <div className="modal-overlay">
          <div className="admin-modal">
            <h2>📧 Envoyer une newsletter</h2>
            <p style={{ color: '#888', fontSize: '13px', marginBottom: '20px' }}>
              {subscriberCount} abonné(s) recevront ce message.
            </p>
            <div className="form-group">
              <label>Sujet *</label>
              <input
                type="text"
                value={newsletterSubject}
                onChange={e => setNewsletterSubject(e.target.value)}
                placeholder="Ex: 🎨 Nouvelle peinture disponible !"
              />
            </div>
            <div className="form-group" style={{ marginTop: '14px' }}>
              <label>Message (HTML autorisé) *</label>
              <textarea
                rows="8"
                value={newsletterBody}
                onChange={e => setNewsletterBody(e.target.value)}
                placeholder="Bonjour,&#10;&#10;Une nouvelle œuvre vient d'être mise en vente sur Pline-studio...&#10;&#10;[Ajoutez un lien vers votre site]"
              ></textarea>
            </div>
            <div className="form-actions" style={{ marginTop: '20px' }}>
              <button
                type="button"
                onClick={() => setShowNewsletter(false)}
                className="btn-secondary"
                disabled={newsletterStatus === 'sending'}
              >
                Annuler
              </button>
              <button
                type="button"
                className="btn-primary"
                onClick={handleSendNewsletter}
                disabled={newsletterStatus === 'sending'}
              >
                {newsletterStatus === 'sending' ? '⏳ Envoi...' : '🚀 Envoyer à tous'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminPanel;