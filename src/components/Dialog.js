import React, { useEffect, useRef } from 'react';
import { X } from 'lucide-react';

const FOCUSABLE = 'a[href], button:not(:disabled), input:not(:disabled)';

// Feuille posée sur un voile : fiche d'œuvre, panier, pages légales.
// Échap ou un clic sur le voile la ferme ; le focus y reste, puis revient d'où il vient.
// Styles : .veil et .sheet-close dans Accueil.css.
const Dialog = ({ className, titleId, closeLabel, onClose, children }) => {
  const sheetRef = useRef(null);
  const closeRef = useRef(null);
  const pressedOnVeil = useRef(false);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    const opener = document.activeElement;
    closeRef.current?.focus();
    const onKey = (e) => {
      if (e.key === 'Escape') onCloseRef.current();
      if (e.key !== 'Tab') return;
      const nodes = [...sheetRef.current.querySelectorAll(FOCUSABLE)];
      const first = nodes[0];
      const last = nodes[nodes.length - 1];
      const active = document.activeElement;
      if (e.shiftKey && (active === first || active === sheetRef.current)) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && active === last) { e.preventDefault(); first.focus(); }
    };
    document.addEventListener('keydown', onKey);
    const { overflow } = document.body.style;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = overflow;
      // Panier vidé : le bouton qui l'a ouvert n'existe plus.
      (opener?.isConnected ? opener : document.querySelector('main'))?.focus({ preventScroll: true });
    };
  }, []);

  return (
    // Appui et relâchement sur le voile : sélectionner du texte en débordant ne ferme pas la feuille.
    <div
      className={`veil ${className}-veil`}
      onMouseDown={(e) => { pressedOnVeil.current = e.target === e.currentTarget; }}
      onClick={(e) => { if (pressedOnVeil.current && e.target === e.currentTarget) onClose(); }}
    >
      <div ref={sheetRef} className={className} role="dialog" aria-modal="true" aria-labelledby={titleId} tabIndex={-1}>
        <button ref={closeRef} type="button" className="sheet-close" onClick={onClose} aria-label={closeLabel}>
          <X size={20} strokeWidth={1.75} aria-hidden="true" />
        </button>
        {children}
      </div>
    </div>
  );
};

export default Dialog;
