import React from 'react';

// Marque en anneaux : une goutte vue d'en haut. Styles : .ring dans Accueil.css.
const Ring = () => (
  <svg className="ring" viewBox="0 0 24 24" aria-hidden="true">
    <circle cx="12" cy="12" r="10.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
    <circle cx="12" cy="12" r="6" fill="none" stroke="currentColor" strokeWidth="1.5" />
    <circle cx="12" cy="12" r="2.4" fill="currentColor" />
  </svg>
);

export default Ring;
