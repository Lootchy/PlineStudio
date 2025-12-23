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
import MouseTrail from './components/MouseTrail';
import Success from './components/Success';
import AdminLogin from './components/Admin/AdminLogin'; // Version modifiée (sans props onLogin)
import AdminPanel from './components/Admin/AdminPanel'; // Version modifiée (Supabase)

function App() {
  const [currentPage, setCurrentPage] = useState('accueil');
  const [session, setSession] = useState(null); // On remplace isAdminLoggedIn par session
  const [loading, setLoading] = useState(true);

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

  // 2. GESTION DU ROUTING (Ton code existant)
  useEffect(() => {
    const path = window.location.pathname;
    const search = window.location.search;
    
    if (path === '/admin') {
      setCurrentPage('admin');
    } else if (path === '/success' || search.includes('session_id')) {
      setCurrentPage('success');
    }
  }, []);

  // 3. GESTION DES TITRES (Ton code existant)
  useEffect(() => {
    const titles = {
      accueil: 'Atelier d\'Art - Créations Artisanales',
      galerie: 'Galerie - Atelier d\'Art',
      apropos: 'À Propos - Atelier d\'Art',
      contact: 'Contact - Atelier d\'Art',
      success: 'Paiement réussi - Atelier d\'Art',
      admin: 'Administration - Atelier d\'Art'
    };
    document.title = titles[currentPage] || 'Atelier d\'Art';
  }, [currentPage]);

  // 4. AFFICHAGE DES PAGES
  const renderPage = () => {
    if (loading) return <div className="loader-wrapper"><div className="loader"></div></div>;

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
        return <Accueil setCurrentPage={setCurrentPage} />;
      case 'galerie':
        return <Galerie />;
      case 'contact':
        return <Contact />;
      case 'apropos':
        return <APropos />;
      case 'success':
        return <Success />;
      default:
        return <Accueil setCurrentPage={setCurrentPage} />;
    }
  };

  return (
    <div className="App">
      {/* On cache le MouseTrail sur l'admin pour éviter les bugs visuels sur les formulaires */}
      {currentPage !== 'admin' && <MouseTrail />}
      
      {currentPage !== 'success' && currentPage !== 'admin' && (
        <Navbar currentPage={currentPage} setCurrentPage={setCurrentPage} />
      )}
      
      <main className="main-content">
        {renderPage()}
      </main>
      
      {currentPage !== 'success' && currentPage !== 'admin' && <Footer />}
    </div>
  );
}

export default App;