import React from 'react';
import './PageLegale.css';
import Dialog from './Dialog';

// Mise en page commune aux mentions légales, CGV et politique d'expédition.
const PageLegale = ({ title, onClose, children }) => (
  <Dialog className="legale" titleId="legale-titre" closeLabel="Fermer" onClose={onClose}>
    <h2 id="legale-titre" className="legale-title">{title}</h2>
    {children}
  </Dialog>
);

export default PageLegale;
