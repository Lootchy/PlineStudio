import React, { useEffect, useRef, useState, useImperativeHandle, forwardRef } from 'react';
import { newDrop, newSpread, spreadAll, stroke, thinWorn } from './marbling';

// Bain de marbrure : chaque goutte repousse les précédentes en anneaux,
// chaque trait de stylet déplace la couleur pour de bon.
// La géométrie est dans marbling.js ; ici, le dessin, l'horloge et les gestes.

// Bain blanc, pigments pastel, or de la maison pour les veines.
const BATH = '#ffffff';
const PIGMENTS = {
  rose: '#f3d2cc',
  mint: '#d5e8dc',
  sky: '#d6e4f3',
  lilac: '#e4dbf2',
  apricot: '#f8e1c8',
  white: '#ffffff',
  straw: '#ecd58a',
  petal: '#f6e9f0',
  gold: null, // rempli d'or métallique
};
// Accords de trois pigments : extérieur, anneau, cœur. Le blanc ne sert que de filet.
const RECIPES = [
  ['rose', 'lilac', 'gold'],
  ['sky', 'mint', 'straw'],
  ['apricot', 'rose', 'lilac'],
  ['mint', 'sky', 'gold'],
  ['lilac', 'petal', 'apricot'],
  ['petal', 'rose', 'sky'],
];
// Un clic dépose un « œil », comme la marque en anneaux du site : quatre gouttes
// coup sur coup. La petite goutte blanche, posée avant l'anneau, devient un filet fin.
const EYE = [[0, 1], ['white', 0.28], [1, 0.62], [2, 0.3]];
const SHORT = 5; // en dessous, un segment droit ne se distingue pas d'une courbe

function mulberry32(seed) {
  let a = seed;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const MarblingBath = forwardRef(({ className, label }, ref) => {
  const canvasRef = useRef(null);
  const stylusRef = useRef(null);
  const [ripples, setRipples] = useState([]);
  const state = useRef({ recipe: -1, drops: [], spreads: [], queue: [], trail: [], clock: 0, lastNow: 0, frames: 0, visible: true, dirty: false, w: 0, h: 0, baseW: 0, raf: 0 });

  // Or métallique : un dégradé fixé au bain, que la couleur traverse en miroitant.
  const goldPaint = (ctx, W, H, vein) => {
    const g = ctx.createLinearGradient(0, 0, W * 0.7, H);
    const stops = vein
      ? ['#c9a22e', '#ecd27f', '#b8901f', '#e2c062', '#c19a28', '#efd98f']
      : ['#f1dc98', '#d4af37', '#efd583', '#c39d2a', '#ead07a', '#cfa834'];
    stops.forEach((c, i) => g.addColorStop(i / (stops.length - 1), c));
    return g;
  };

  // Bord lissé : courbes passant par le milieu de chaque segment.
  const shape = (d) => {
    const path = new Path2D();
    if (d.disc) {
      path.arc(d.disc.x, d.disc.y, d.disc.r, 0, Math.PI * 2);
      return path;
    }
    const p = d.pts;
    const n = p.length;
    let mx = (p[n - 2] + p[0]) / 2, my = (p[n - 1] + p[1]) / 2;
    path.moveTo(mx, my);
    for (let i = 0; i < n; i += 2) {
      const j = i + 2 === n ? 0 : i + 2;
      const x = (p[i] + p[j]) / 2, y = (p[i + 1] + p[j + 1]) / 2;
      if (Math.abs(x - mx) + Math.abs(y - my) < SHORT && Math.abs(p[i] - mx) + Math.abs(p[i + 1] - my) < SHORT) path.lineTo(x, y);
      else path.quadraticCurveTo(p[i], p[i + 1], x, y);
      mx = x;
      my = y;
    }
    path.closePath();
    return path;
  };

  const draw = () => {
    const s = state.current;
    const canvas = canvasRef.current;
    if (!canvas || !s.w) return;
    const ctx = canvas.getContext('2d');
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const scale = s.w / s.baseW;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = BATH;
    ctx.fillRect(0, 0, s.w, s.h);
    ctx.setTransform(dpr * scale, 0, 0, dpr * scale, 0, 0);
    const W = s.baseW, H = s.h / scale;
    const goldFill = goldPaint(ctx, W, H, false);
    const goldVein = goldPaint(ctx, W, H, true);
    // Remplissage puis veine d'or : un trait fin (moins d'un pixel) reste rapide
    // à tracer ; un trait large par goutte faisait tomber l'animation à 20 images/s.
    ctx.lineWidth = 0.75 / scale;
    ctx.strokeStyle = goldVein;
    for (const d of s.drops) {
      if (d.box.x1 < 0 || d.box.y1 < 0 || d.box.x0 > W || d.box.y0 > H) continue;
      // Une goutte qui n'a pas bougé garde son tracé d'une image à l'autre.
      const path = d.path || (d.path = shape(d));
      ctx.globalAlpha = 1;
      ctx.fillStyle = d.pig || goldFill;
      ctx.fill(path);
      ctx.globalAlpha = 0.55;
      ctx.stroke(path);
    }
    ctx.globalAlpha = 1;
  };

  // Une seule boucle d'animation pour tout le bain. Son horloge avance par pas
  // plafonnés : une image lente ou un onglet en arrière-plan ralentit l'étalement
  // au lieu de le sauter, donc aucune goutte n'apparaît d'un coup.
  const loop = (now) => {
    const s = state.current;
    s.raf = 0;
    if (!s.visible) { s.lastNow = 0; return; }
    const dt = s.lastNow ? Math.min(Math.max(now - s.lastNow, 0), 34) : 16;
    s.lastNow = now;
    s.clock += dt;
    const view = { w: s.baseW, h: s.h * (s.baseW / s.w) };

    while (s.queue.length && s.queue[0].at <= s.clock) {
      const op = s.queue.shift();
      if (op.type === 'drop') startSpread(op.x, op.y, op.r, op.color, op.duration);
      else stroke(s.drops, op.x, op.y, op.mx, op.my, op.strength, op.reach, view);
      s.dirty = true;
    }
    comb(view);

    if (s.spreads.length) {
      const count = s.spreads.length;
      s.spreads = spreadAll(s.drops, s.spreads, dt, view);
      s.dirty = true;
      if (s.spreads.length < count) cull();
    }

    if (s.dirty) {
      draw();
      s.dirty = false;
      if (++s.frames % 8 === 0) thinWorn(s.drops, view);
    }
    if (s.spreads.length || s.queue.length || s.trail.length > 1) {
      // Une goutte tombée pendant cette image a déjà pu demander la suivante : une seule suffit,
      // sinon chaque goutte ajoute une boucle qui redessine tout le bain en double.
      if (!s.raf) s.raf = requestAnimationFrame(loop);
    } else {
      thinWorn(s.drops, view);
      s.lastNow = 0;
    }
  };

  // Peigne : la souris envoie jusqu'à mille positions par seconde. On les regroupe en
  // quelques traits par image, qui déplacent la couleur d'autant.
  const comb = (view) => {
    const s = state.current;
    if (s.trail.length < 2) return;
    let length = 0;
    for (let i = 1; i < s.trail.length; i++) {
      length += Math.hypot(s.trail[i].x - s.trail[i - 1].x, s.trail[i].y - s.trail[i - 1].y);
    }
    const step = Math.max(14, length / 4);
    const reach = Math.min(s.baseW, s.h * (s.baseW / s.w)) * 0.05;
    let from = s.trail[0];
    s.trail.forEach((to, i) => {
      const dx = to.x - from.x, dy = to.y - from.y;
      const len = Math.hypot(dx, dy);
      if (len < 2 || (len < step && i < s.trail.length - 1)) return;
      stroke(s.drops, to.x, to.y, dx / len, dy / len, Math.min(len, 40) * 0.9, reach, view);
      from = to;
      s.dirty = true;
    });
    s.trail = [from];
  };

  const kick = () => {
    const s = state.current;
    s.dirty = true;
    if (!s.raf) s.raf = requestAnimationFrame(loop);
  };

  const startSpread = (x, y, r, pig, duration) => {
    const s = state.current;
    if (s.drops.length > 160) cull(true);
    const d = newDrop(x, y, PIGMENTS[pig]);
    s.drops.push(d);
    s.spreads.push(newSpread(s.spreads, d, x, y, r, duration));
    kick();
  };

  // Retire les gouttes repoussées hors du bain ; en dernier recours, la plus ancienne.
  const cull = (force) => {
    const s = state.current;
    const W = s.baseW, H = s.h * (s.baseW / s.w), m = 40;
    const busy = new Set(s.spreads.map((sp) => sp.drop));
    s.drops = s.drops.filter((d) => {
      if (busy.has(d)) return true;
      return d.box.x1 > -m && d.box.x0 < W + m && d.box.y1 > -m && d.box.y0 < H + m;
    });
    if (force && s.drops.length > 160) {
      const i = s.drops.findIndex((d) => !busy.has(d));
      if (i >= 0) s.drops.splice(i, 1);
    }
  };

  // Un œil : trois gouttes posées coup sur coup au même endroit, chacune repousse
  // la précédente en anneau. Elles passent par la file pour rester dans l'horloge du bain.
  const dropEye = (x, y, r) => {
    const s = state.current;
    s.recipe = (s.recipe + 1) % RECIPES.length;
    const recipe = RECIPES[s.recipe];
    EYE.forEach(([pick, k], j) => {
      const color = typeof pick === 'number' ? recipe[pick] : pick;
      const op = { type: 'drop', x, y, r: r * k, color, duration: 520, at: s.clock + j * 110 };
      const i = s.queue.findIndex((q) => q.at > op.at);
      if (i < 0) s.queue.push(op); else s.queue.splice(i, 0, op);
    });
    kick();
  };

  const ripple = (clientX, clientY) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const id = Math.random().toString(36).slice(2);
    setRipples((list) => [...list.slice(-4), { id, x: clientX - rect.left, y: clientY - rect.top }]);
    setTimeout(() => setRipples((list) => list.filter((r) => r.id !== id)), 900);
  };

  // Composition de départ : toujours la même, posée à droite du titre.
  // Des gouttes répétées au même endroit font les anneaux, puis un peigne les étire.
  const seedPlan = () => {
    const s = state.current;
    const rand = mulberry32(51);
    const W = s.baseW, H = s.h * (s.baseW / s.w);
    const narrow = W < 760;
    const zone = narrow
      ? { x0: W * 0.06, x1: W * 0.94, y0: H * 0.5, y1: H * 0.68 }
      : { x0: W * 0.55, x1: W * 0.98, y0: H * 0.08, y1: H * 0.78 };
    const zw = zone.x1 - zone.x0, zh = zone.y1 - zone.y0;
    const unit = narrow ? Math.max(zw, zh) * 0.5 : Math.min(zw, zh);
    const plan = [];
    const centers = narrow ? 8 : 11;
    for (let c = 0; c < centers; c++) {
      const x = zone.x0 + (0.12 + rand() * 0.76) * zw;
      const y = zone.y0 + (0.12 + rand() * 0.76) * zh;
      const rings = 4 + Math.floor(rand() * 4);
      let r = unit * (0.09 + rand() * 0.09);
      // Chaque îlot suit un accord de couleurs ; l'or est réservé à deux gouttes.
      const recipe = RECIPES[c % RECIPES.length].map((name) => (name === 'gold' ? 'straw' : name));
      for (let k = 0; k < rings; k++) {
        rand(); // garde le tirage de la composition d'origine
        const color = (c === 2 && k === rings - 1) || (c === 5 && k === rings - 1)
          ? 'gold'
          : recipe[k % recipe.length];
        // Un filet blanc entre deux anneaux, de temps en temps.
        if (k > 0 && k % 2 === 0) plan.push({ type: 'drop', x, y, r: r * 0.3, color: 'white' });
        plan.push({ type: 'drop', x, y, r, color });
        r *= 0.72 + rand() * 0.12;
      }
    }
    // Peigne aller-retour : chaque dent traverse la couleur sur toute la zone.
    const tines = narrow ? 4 : 6;
    for (let k = 0; k < tines; k++) {
      const y = zone.y0 + ((k + 0.5) / tines) * zh;
      const dir = k % 2 ? -1 : 1;
      for (let t = 0; t <= 1.0001; t += 0.04) {
        const x = zone.x0 - zw * 0.05 + (dir > 0 ? t : 1 - t) * zw * 1.1;
        plan.push({ type: 'stroke', x, y, mx: dir, my: 0, strength: unit * (narrow ? 0.16 : 0.06), reach: unit * (narrow ? 0.1 : 0.06) });
      }
    }
    // Un dernier passage en vague, de haut en bas, pour les plumes.
    for (let t = 0; t <= 1.0001; t += 0.03) {
      const y = zone.y0 + t * zh;
      const x = zone.x0 + zw * (0.5 + Math.sin(t * Math.PI * 3) * 0.18);
      plan.push({ type: 'stroke', x, y, mx: 0, my: 1, strength: unit * (narrow ? 0.14 : 0.07), reach: unit * (narrow ? 0.12 : 0.08) });
    }
    return plan;
  };

  // Composition de départ : les gouttes tombent vite puis ralentissent (2,4 s),
  // chacune s'étale sur place comme une goutte posée à la main.
  const reset = () => {
    const s = state.current;
    s.drops = [];
    s.spreads = [];
    s.trail = [];
    s.clock = 0;
    s.lastNow = 0;
    const plan = seedPlan();
    s.queue = plan.map((op, i) => ({
      ...op,
      at: 2400 * (1 - Math.pow(1 - i / plan.length, 2)),
      duration: 300,
    }));
    kick();
  };

  useImperativeHandle(ref, () => ({
    randomDrop() {
      const s = state.current;
      const W = s.baseW, H = s.h * (s.baseW / s.w);
      const narrow = W < 760;
      const x = W * (narrow ? 0.15 + Math.random() * 0.7 : 0.55 + Math.random() * 0.38);
      const y = H * (narrow ? 0.5 + Math.random() * 0.18 : 0.15 + Math.random() * 0.6);
      dropEye(x, y, Math.min(W, H) * (0.06 + Math.random() * 0.05));
      const k = s.w / s.baseW;
      const rect = canvasRef.current.getBoundingClientRect();
      ripple(rect.left + x * k, rect.top + y * k);
    },
    reset,
  }));

  useEffect(() => {
    const canvas = canvasRef.current;
    const s = state.current;

    const fit = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      s.w = rect.width;
      s.h = rect.height;
      if (!s.baseW) s.baseW = rect.width;
      canvas.width = Math.round(rect.width * dpr);
      canvas.height = Math.round(rect.height * dpr);
      draw();
    };
    fit();
    reset();

    const ro = new ResizeObserver(fit);
    ro.observe(canvas);

    // Bain sorti de l'écran : il se met en pause et reprend où il en était.
    const io = new IntersectionObserver(([entry]) => {
      s.visible = entry.isIntersecting;
      if (s.visible && (s.queue.length || s.spreads.length)) kick();
    });
    io.observe(canvas);

    // Pointeur : un clic dépose une goutte, un glissé peigne la couleur.
    let down = null;
    let moved = 0;
    const toWorld = (e) => {
      const rect = canvas.getBoundingClientRect();
      const k = s.baseW / s.w;
      return { x: (e.clientX - rect.left) * k, y: (e.clientY - rect.top) * k };
    };
    const stylus = stylusRef.current;
    const placeStylus = (e) => {
      if (!stylus || e.pointerType === 'touch') return;
      const rect = canvas.getBoundingClientRect();
      stylus.style.transform = `translate(${e.clientX - rect.left}px, ${e.clientY - rect.top}px)`;
    };
    const onEnter = (e) => { if (stylus && e.pointerType !== 'touch') stylus.classList.add('is-visible'); };
    const onLeave = () => { if (stylus) stylus.classList.remove('is-visible'); };
    const onHover = (e) => placeStylus(e);
    const onDown = (e) => {
      if (e.button !== undefined && e.button !== 0) return;
      down = toWorld(e);
      down.cx = e.clientX; down.cy = e.clientY;
      moved = 0;
      s.trail = [{ x: down.x, y: down.y }];
      if (stylus) stylus.classList.add('is-down');
    };
    const onMove = (e) => {
      if (!down) return;
      placeStylus(e);
      const p = toWorld(e);
      const dx = p.x - down.x, dy = p.y - down.y;
      const len = Math.sqrt(dx * dx + dy * dy);
      if (len < 2) return;
      moved += len;
      s.trail.push(p);
      down = { ...p, cx: down.cx, cy: down.cy };
      kick();
    };
    const onUp = () => {
      if (down && moved < 5) {
        const unit = Math.min(s.baseW, s.h * (s.baseW / s.w));
        dropEye(down.x, down.y, unit * (0.05 + Math.random() * 0.04));
        ripple(down.cx, down.cy);
      }
      down = null;
      if (stylus) stylus.classList.remove('is-down');
    };
    const onCancel = () => { down = null; if (stylus) stylus.classList.remove('is-down'); };
    canvas.addEventListener('pointerenter', onEnter);
    canvas.addEventListener('pointerleave', onLeave);
    canvas.addEventListener('pointermove', onHover);
    canvas.addEventListener('pointerdown', onDown);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    canvas.addEventListener('pointercancel', onCancel);

    return () => {
      ro.disconnect();
      io.disconnect();
      cancelAnimationFrame(s.raf);
      s.raf = 0;
      canvas.removeEventListener('pointerenter', onEnter);
      canvas.removeEventListener('pointerleave', onLeave);
      canvas.removeEventListener('pointermove', onHover);
      canvas.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      canvas.removeEventListener('pointercancel', onCancel);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className={className}>
      <canvas ref={canvasRef} role="img" aria-label={label} />
      <span ref={stylusRef} className="bath-stylus" aria-hidden="true" />
      {ripples.map((r) => (
        <span key={r.id} className="bath-ripple" style={{ left: r.x, top: r.y }} aria-hidden="true" />
      ))}
    </div>
  );
});

export default MarblingBath;
