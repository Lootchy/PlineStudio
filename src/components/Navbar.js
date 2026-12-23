import React, { useEffect, useRef, useState } from 'react';
import './Navbar.css';

const Navbar = ({ currentPage, setCurrentPage }) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const toggleRef = useRef(null);

  // Échap ferme le menu mobile et rend le focus à son bouton.
  useEffect(() => {
    if (!isMenuOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key !== 'Escape') return;
      setIsMenuOpen(false);
      toggleRef.current?.focus();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [isMenuOpen]);

  const menuItems = [
    { id: 'accueil', label: 'Accueil' },
    { id: 'galerie', label: 'Galerie' },
    { id: 'apropos', label: 'À propos' },
    { id: 'contact', label: 'Contact' }
  ];

  const handleNavClick = (pageId) => {
    setCurrentPage(pageId);
    setIsMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <nav className="navbar" aria-label="Navigation principale">
      <div className="nav-container">
        <button
          type="button"
          className="nav-logo"
          aria-label="Pline-studio, retour à l'accueil"
          onClick={() => handleNavClick('accueil')}
        >
          Pline-studio
        </button>
        
        <button
          ref={toggleRef}
          type="button"
          className={`menu-toggle ${isMenuOpen ? 'active' : ''}`}
          onClick={() => setIsMenuOpen(!isMenuOpen)}
          aria-label="Menu"
          aria-expanded={isMenuOpen}
          aria-controls="menu-principal"
        >
          <span></span>
          <span></span>
          <span></span>
        </button>

        <ul id="menu-principal" className={`nav-menu ${isMenuOpen ? 'active' : ''}`}>
          {menuItems.map(item => (
            <li key={item.id}>
              <button
                type="button"
                className={currentPage === item.id ? 'nav-link active' : 'nav-link'}
                aria-current={currentPage === item.id ? 'page' : undefined}
                onClick={() => handleNavClick(item.id)}
              >
                {item.label}
              </button>
            </li>
          ))}
        </ul>
      </div>
    </nav>
  );
};

export default Navbar;