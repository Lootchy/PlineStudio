import React, { useState, useEffect } from 'react';
import { supabase } from '../supabaseClient';
import './AdminPanel.css';

const AdminPanel = ({ onLogout }) => {
  // Liste complète (plus besoin de la structure imbriquée complexe ici, on filtre à l'affichage)
  const [allProducts, setAllProducts] = useState([]);
  
  // Filtres d'affichage
  const [filterSection, setFilterSection] = useState('vente');
  const [filterCategory, setFilterCategory] = useState('argile');

  const [editingProduct, setEditingProduct] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [imageFile, setImageFile] = useState(null);

  // Formulaire complet
  const [formData, setFormData] = useState({
    name: '',
    description: '', // NOUVEAU CHAMP
    price: '',
    year: new Date().getFullYear().toString(), // Année par défaut
    category: 'argile',
    section: 'vente',
    image: ''
  });

  useEffect(() => {
    loadProducts();
  }, []);

  const loadProducts = async () => {
    try {
      const { data, error } = await supabase
        .from('products')
        .select('*')
        .order('created_at', { ascending: false }); // Plus récents en premier

      if (error) throw error;
      setAllProducts(data);
    } catch (error) {
      console.error('Erreur chargement:', error.message);
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    onLogout();
  };

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImageFile(file);
      setFormData({ ...formData, image: URL.createObjectURL(file) });
    }
  };

  useEffect(() => {
    const checkUser = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      console.log("Utilisateur actuel :", user);
      if (!user) alert("ATTENTION : Tu n'es pas connecté !");
    };
    checkUser();
  }, []);
  
  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);

    try {
      let publicImageUrl = formData.image;

      // 1. Upload Image si nouveau fichier
      if (imageFile) {
        
        // 👇👇 DÉBUT DE LA CORRECTION 👇👇
        // On "nettoie" le nom : on enlève les accents et les caractères bizarres
        const cleanName = imageFile.name
          .normalize("NFD").replace(/[\u0300-\u036f]/g, "") // Enlève les accents (é -> e)
          .replace(/[^a-zA-Z0-9.]/g, '_'); // Remplace espaces et symboles par _
        
        const fileName = `${Date.now()}-${cleanName}`;
        // 👆👆 FIN DE LA CORRECTION 👆👆

        const { error: uploadError } = await supabase.storage
          .from('images')
          .upload(fileName, imageFile);

        if (uploadError) throw uploadError;

        const { data: urlData } = supabase.storage
          .from('images')
          .getPublicUrl(fileName);
        
        publicImageUrl = urlData.publicUrl;
      }

      // 2. Préparation des données
      const productData = {
        name: formData.name,
        description: formData.description,
        category: formData.category,
        section: formData.section,
        price: formData.section === 'vente' ? formData.price : null,
        year: formData.year,
        image_url: publicImageUrl
        // created_at est géré auto par Supabase
      };

      let error;
      if (editingProduct) {
        const { error: updateError } = await supabase
          .from('products')
          .update(productData)
          .eq('id', editingProduct.id);
        error = updateError;
      } else {
        const { error: insertError } = await supabase
          .from('products')
          .insert([productData]);
        error = insertError;
      }

      if (error) throw error;

      alert('✅ Sauvegardé !');
      resetForm();
      loadProducts();

    } catch (error) {
      alert('Erreur : ' + error.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Supprimer définitivement ?')) {
      const { error } = await supabase.from('products').delete().eq('id', id);
      if (!error) loadProducts();
    }
  };

  const handleEdit = (product) => {
    setEditingProduct(product);
    setFormData({
      name: product.name,
      description: product.description || '',
      price: product.price || '',
      year: product.year || '',
      category: product.category,
      section: product.section,
      image: product.image_url
    });
    setShowForm(true);
    // On scrolle vers le formulaire
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const resetForm = () => {
    setFormData({
      name: '',
      description: '',
      price: '',
      year: new Date().getFullYear().toString(),
      category: 'argile',
      section: 'vente',
      image: ''
    });
    setImageFile(null);
    setEditingProduct(null);
    setShowForm(false);
  };

  // Filtrage pour l'affichage liste
  const currentProducts = allProducts.filter(p => 
    p.section === filterSection && p.category === filterCategory
  );

  return (
    <div className="admin-panel">
      <div className="admin-header">
        <h1>🛠️ Administration</h1>
        <button onClick={handleLogout} className="btn-logout">Déconnexion</button>
      </div>

      <div className="admin-container">
        
        {/* BOUTON D'AJOUT */}
        <button 
          className="btn-primary" 
          onClick={() => setShowForm(!showForm)} 
          style={{marginBottom: '20px', width: '100%'}}
        >
          {showForm ? 'Fermer le formulaire' : '+ Ajouter une nouvelle œuvre'}
        </button>

        {/* FORMULAIRE D'AJOUT / EDITION */}
        {showForm && (
          <div className="product-form" style={{background: 'white', padding: '20px', borderRadius: '10px', marginBottom: '30px'}}>
            <h2>{editingProduct ? 'Modifier' : 'Nouveau Produit'}</h2>
            <form onSubmit={handleSubmit}>
              
              <div className="form-row" style={{display:'flex', gap:'10px'}}>
                <div className="form-group" style={{flex:1}}>
                  <label>Section</label>
                  <select 
                    value={formData.section} 
                    onChange={e => setFormData({...formData, section: e.target.value})}
                  >
                    <option value="vente">En Vente</option>
                    <option value="portfolio">Portfolio (Pas à vendre)</option>
                  </select>
                </div>
                <div className="form-group" style={{flex:1}}>
                  <label>Catégorie</label>
                  <select 
                    value={formData.category} 
                    onChange={e => setFormData({...formData, category: e.target.value})}
                  >
                    <option value="argile">Argile</option>
                    <option value="peinture">Peinture</option>
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label>Nom de l'œuvre</label>
                <input 
                  value={formData.name} 
                  onChange={e => setFormData({...formData, name: e.target.value})} 
                  required 
                />
              </div>

              <div className="form-group">
                <label>Description</label>
                <textarea 
                  value={formData.description} 
                  onChange={e => setFormData({...formData, description: e.target.value})} 
                  rows="3"
                />
              </div>

              <div className="form-row" style={{display:'flex', gap:'10px'}}>
                {formData.section === 'vente' && (
                  <div className="form-group" style={{flex:1}}>
                    <label>Prix (€)</label>
                    <input 
                      type="number" 
                      value={formData.price} 
                      onChange={e => setFormData({...formData, price: e.target.value})} 
                    />
                  </div>
                )}
                <div className="form-group" style={{flex:1}}>
                  <label>Année de création</label>
                  <input 
                    type="text" 
                    value={formData.year} 
                    onChange={e => setFormData({...formData, year: e.target.value})} 
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Image</label>
                <input type="file" onChange={handleImageUpload} />
                {formData.image && (
                  <img src={formData.image} alt="Previsu" style={{width:'100px', marginTop:'10px', borderRadius:'5px'}} />
                )}
              </div>

              <button type="submit" className="btn-primary" disabled={saving}>
                {saving ? 'Sauvegarde en cours...' : 'Enregistrer'}
              </button>
            </form>
          </div>
        )}

        {/* LISTE DES PRODUITS */}
        <div className="admin-list-controls" style={{display:'flex', gap:'10px', marginBottom:'20px'}}>
           {/* Filtres simples pour voir la liste */}
           <button onClick={() => setFilterSection('vente')} className={filterSection==='vente'?'active':''}>Ventes</button>
           <button onClick={() => setFilterSection('portfolio')} className={filterSection==='portfolio'?'active':''}>Portfolio</button>
           <span>|</span>
           <button onClick={() => setFilterCategory('argile')} className={filterCategory==='argile'?'active':''}>Argile</button>
           <button onClick={() => setFilterCategory('peinture')} className={filterCategory==='peinture'?'active':''}>Peinture</button>
        </div>

        <div className="products-grid">
          {currentProducts.map(p => (
            <div key={p.id} className="product-card">
              <div className="product-image">
                <img src={p.image_url} alt={p.name} />
              </div>
              <div className="product-info">
                <h4>{p.name}</h4>
                <p style={{fontSize:'12px', color:'#666'}}>{p.description?.substring(0, 50)}...</p>
                <div style={{display:'flex', justifyContent:'space-between', fontSize:'12px', marginTop:'5px'}}>
                    <span>{p.year}</span>
                    <span>{p.price ? p.price + '€' : ''}</span>
                </div>
                <div style={{fontSize:'10px', color:'#aaa', marginTop:'5px'}}>
                    Ajouté le : {new Date(p.created_at).toLocaleDateString()}
                </div>
              </div>
              <div className="product-actions">
                <button onClick={() => handleEdit(p)} className="btn-edit">✏️</button>
                <button onClick={() => handleDelete(p.id)} className="btn-delete">🗑️</button>
              </div>
            </div>
          ))}
          {currentProducts.length === 0 && <p>Aucun produit dans cette catégorie.</p>}
        </div>

      </div>
    </div>
  );
};

export default AdminPanel;