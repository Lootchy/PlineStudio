import { useRef, useState } from 'react';

// Ajout au panier partagé par l'accueil et la galerie : le bouton confirme,
// une goutte d'or vole jusqu'au panier flottant, le compteur bat une fois.
export default function useCartFlight(cartItems = [], setCartItems) {
  const [justAdded, setJustAdded] = useState(null);
  const [flyers, setFlyers] = useState([]);
  const [bump, setBump] = useState(0);
  const pillRef = useRef(null);

  const inCart = (id) => cartItems.some((item) => item.id === id);

  const addToCart = (work, event) => {
    if (!setCartItems || inCart(work.id)) return;
    setCartItems([...cartItems, work]);
    setJustAdded(work.id);
    setTimeout(() => setJustAdded((id) => (id === work.id ? null : id)), 1400);

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const firstAdd = cartItems.length === 0;
    const from = event.currentTarget.getBoundingClientRect();
    if (reduce) {
      if (!firstAdd) setBump((n) => n + 1);
      return;
    }
    // On attend que le panier flottant soit affiché pour viser son compteur.
    requestAnimationFrame(() => requestAnimationFrame(() => {
      const pill = pillRef.current && pillRef.current.getBoundingClientRect();
      const to = pill && pill.width
        ? { x: pill.left + 26, y: pill.top + pill.height / 2 }
        : { x: window.innerWidth - 150, y: window.innerHeight - 48 };
      const id = Math.random().toString(36).slice(2);
      const x0 = from.left + from.width / 2;
      const y0 = from.top + from.height / 2;
      setFlyers((list) => [...list, { id, x0, y0, dx: to.x - x0, dy: to.y - y0 }]);
      setTimeout(() => setFlyers((list) => list.filter((f) => f.id !== id)), 680);
      if (!firstAdd) setTimeout(() => setBump((n) => n + 1), 650);
    }));
  };

  return { inCart, addToCart, justAdded, flyers, bump, pillRef };
}
