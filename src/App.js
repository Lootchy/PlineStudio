import React, { useState, useEffect } from 'react';
import './App.css';
import { supabase } from './components/supabaseClient'; // Import de Supabase

// Tes composants
import Navbar from './components/Navbar';
import Accueil from './components/Accueil';
import Galerie from './components/Galerie';
import Contact from './components/Contact';
import APropos from './components/APropos';
import Footer from './components/Footer';
import Success from './components/Success';
import Ring from './components/Ring';
import AdminLogin from './components/Admin/AdminLogin';
import AdminPanel from './components/Admin/AdminPanel';

function App() {
  const [currentPage, setCurrentPage] = useState('accueil');
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);
  // Panier partagé entre l'accueil et la galerie
  const [cartItems, setCartItems] = useState([]);

  // 1. GESTION DE LA SÉCURITÉ (SUPABASE)
  useEffect(() => {
    // Vérifier si déjà connecté au chargement
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setLoading(false);
    });

    // Écouter les changements (Connexion / Déconnexion)
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });

    return () => subscription.unsubscribe();
  }, []);

  // 2. GESTION DU ROUTING
  useEffect(() => {
      const params = new URLSearchParams(window.location.search);
      const pageParam = params.get('page');
      
      if (pageParam === 'success') {
        setCurrentPage('success');
      } else if (pageParam === 'galerie') {
        setCurrentPage('galerie');
      } else if (pageParam === 'admin') {
        setCurrentPage('admin');
      } else {
      }
    }, []);

  // Quitter une page ouverte par son adresse (?page=…) nettoie l'adresse :
  // recharger ensuite ne ramène pas en arrière.
  const goTo = (page) => {
    if (window.location.search) {
      window.history.replaceState(null, '', window.location.pathname + window.location.hash);
    }
    setCurrentPage(page);
  };

  // 3. GESTION DES TITRES
  useEffect(() => {
    const titles = {
      accueil: 'Pline-studio - Peintures',
      galerie: 'Galerie - Pline-studio',
      apropos: 'À propos - Pline-studio',
      contact: 'Contact - Pline-studio',
      success: 'Votre commande - Pline-studio',
      admin: 'Administration - Pline-studio'
    };
    document.title = titles[currentPage] || 'Pline-studio';
  }, [currentPage]);

  // 4. AFFICHAGE DES PAGES
  const renderPage = () => {
    if (loading) return <div className="page-wait" role="status" aria-label="Chargement"><Ring /></div>;

    if (currentPage === 'admin') {
      // SI PAS CONNECTÉ -> LOGIN
      if (!session) {
        return <AdminLogin />; 
        // AdminLogin n'a plus besoin de props, Supabase gère l'état automatiquement ici
      }
      // SI CONNECTÉ -> PANEL
      return <AdminPanel onLogout={() => supabase.auth.signOut()} />;
    }

    switch(currentPage) {
      case 'accueil':
        return <Accueil setCurrentPage={goTo} cartItems={cartItems} setCartItems={setCartItems} />;
      case 'galerie':
        return <Galerie cartItems={cartItems} setCartItems={setCartItems} />;
      case 'contact':
        return <Contact />;
      case 'apropos':
        return <APropos setCurrentPage={goTo} />;
      case 'success':
        return <Success setCurrentPage={goTo} />;
      default:
        return <Accueil setCurrentPage={goTo} cartItems={cartItems} setCartItems={setCartItems} />;
    }
  };

  return (
    <div className="App">
      {currentPage !== 'admin' && (
        <Navbar currentPage={currentPage} setCurrentPage={goTo} />
      )}
      
      <main className="main-content" tabIndex={-1}>
        {renderPage()}
      </main>
      
      {currentPage !== 'admin' && (
        <Footer setCurrentPage={goTo} />
      )}
    </div>
  );
}

export default App;