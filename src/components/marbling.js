// Moteur du bain de marbrure : la géométrie seule, sans canvas ni React.
// Une goutte est un disque tant que rien ne l'a déformée, puis un contour de points.
//   { born, pig, disc: { x, y, r } | null, pts: [x, y, x, y…], box, path }
// `path` est le tracé gardé en mémoire ; il est effacé dès que la goutte bouge.
// Mathématiques des gouttes et du peigne : marbrure "ink drop" (Jaffer & Lu).

const LONGEST = 28; // segment le plus long, loin du geste et sur un bord presque droit
const SHORTEST = 3; // segment visé juste sous la goutte ou le stylet
const CALM = (LONGEST - SHORTEST) / 0.08; // au-delà de cette distance du geste, LONGEST suffit partout
const FLAT = 0.15; // écart en pixels sous lequel un point n'apporte rien au contour
const VISIBLE = 0.25; // on attend qu'une goutte lointaine ait bougé d'autant pour la recalculer
const MARGIN = 30; // au-delà du bord, la couleur ne se voit plus : quelques points suffisent
const OUTSIDE = 120; // segment le plus long hors du bain
const MAX_POINTS = 40000;

let births = 0;

const boxOf = (p) => {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (let i = 0; i < p.length; i += 2) {
    const x = p[i], y = p[i + 1];
    if (x < x0) x0 = x;
    if (x > x1) x1 = x;
    if (y < y0) y0 = y;
    if (y > y1) y1 = y;
  }
  return { x0, y0, x1, y1 };
};

const touch = (d) => {
  d.path = null;
  d.box = d.disc
    ? { x0: d.disc.x - d.disc.r, y0: d.disc.y - d.disc.r, x1: d.disc.x + d.disc.r, y1: d.disc.y + d.disc.r }
    : boxOf(d.pts);
};

export const newDrop = (x, y, pig) => {
  const d = { born: ++births, pig, disc: { x, y, r: 0.5 }, pts: [], box: null, path: null, worn: false };
  touch(d);
  return d;
};

// Le disque devient un contour, prêt à être déformé.
const loosen = (d) => {
  if (!d.disc) return;
  const { x, y, r } = d.disc;
  const n = Math.max(32, Math.min(220, Math.round(r * 1.6)));
  d.pts = new Array(n * 2);
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    d.pts[i * 2] = x + Math.cos(a) * r;
    d.pts[i * 2 + 1] = y + Math.sin(a) * r;
  }
  d.disc = null;
};

// Distance d'un point à la boîte de la goutte (0 s'il est dedans).
const distanceTo = (d, x, y) => {
  const dx = Math.max(d.box.x0 - x, 0, x - d.box.x1);
  const dy = Math.max(d.box.y0 - y, 0, y - d.box.y1);
  return Math.sqrt(dx * dx + dy * dy);
};

// Vrai si le segment est entièrement au-delà d'un même bord du bain.
const outside = (ax, ay, bx, by, { w, h }) =>
  (ax < -MARGIN && bx < -MARGIN) || (ax > w + MARGIN && bx > w + MARGIN)
  || (ay < -MARGIN && by < -MARGIN) || (ay > h + MARGIN && by > h + MARGIN);

// Ajoute des points là où la couleur s'étire : serrés près du geste (hx, hy), larges au loin.
const split = (d, hx, hy, view) => {
  const p = d.pts;
  const n = p.length;
  let out = null;
  let ax = p[n - 2], ay = p[n - 1];
  for (let i = 0; i < n; i += 2) {
    const x = p[i], y = p[i + 1];
    const dx = x - ax, dy = y - ay;
    const l2 = dx * dx + dy * dy;
    let long = false;
    if (l2 <= SHORTEST * SHORTEST) {
      // assez court partout
    } else if (outside(ax, ay, x, y, view)) {
      long = l2 > OUTSIDE * OUTSIDE;
    } else if (l2 > LONGEST * LONGEST) {
      long = true;
    } else {
      const ux = x - hx, uy = y - hy;
      const h2 = ux * ux + uy * uy;
      if (h2 < CALM * CALM) {
        const near = SHORTEST + Math.sqrt(h2) * 0.08;
        long = l2 > near * near;
      }
    }
    if (long) {
      if (!out) out = p.slice(0, i);
      out.push(ax + dx / 2, ay + dy / 2);
    }
    if (out) out.push(x, y);
    ax = x;
    ay = y;
  }
  if (out) d.pts = out;
  return !!out;
};

// Retire les points inutiles : ceux qui sont déjà sur la ligne de leurs voisins.
const thin = (d, view, tolerance = FLAT) => {
  d.worn = false;
  const p = d.pts;
  const n = p.length;
  if (d.disc || n < 64) return;
  const longest = LONGEST * LONGEST * 0.5;
  const out = [p[0], p[1]];
  let justRemoved = false;
  for (let i = 2; i < n; i += 2) {
    const x = p[i], y = p[i + 1];
    if (!justRemoved) {
      const j = i + 2 === n ? 0 : i + 2;
      const ax = out[out.length - 2], ay = out[out.length - 1];
      const ux = p[j] - ax, uy = p[j + 1] - ay;
      const vx = x - ax, vy = y - ay;
      const l2 = ux * ux + uy * uy;
      const along = vx * ux + vy * uy;
      const across = vx * uy - vy * ux;
      const hidden = outside(ax, ay, p[j], p[j + 1], view) && outside(ax, ay, x, y, view);
      const slack = hidden ? 4 : tolerance;
      if (l2 < (hidden ? OUTSIDE * OUTSIDE * 0.5 : longest) && along >= 0 && along <= l2 && across * across <= slack * slack * l2) {
        justRemoved = true;
        continue;
      }
    }
    out.push(x, y);
    justRemoved = false;
  }
  d.pts = out;
};

export const thinWorn = (drops, view) => {
  let points = 0;
  for (const d of drops) {
    if (d.worn) thin(d, view);
    points += d.pts.length / 2;
  }
  if (points > MAX_POINTS) for (const d of drops) thin(d, view, FLAT * 4);
};

// Une goutte d'aire `area` (rayon au carré) tombe en (cx, cy) et repousse la goutte d.
const push = (d, cx, cy, area, view) => {
  if (d.disc && Math.abs(d.disc.x - cx) + Math.abs(d.disc.y - cy) < 0.01) {
    d.disc.r = Math.sqrt(d.disc.r * d.disc.r + area); // même centre : le disque grandit
    touch(d);
    return;
  }
  loosen(d);
  // Loin de la goutte, les points existants suffisent.
  if (distanceTo(d, cx, cy) < CALM) split(d, cx, cy, view);
  const p = d.pts;
  for (let i = 0; i < p.length; i += 2) {
    const dx = p[i] - cx, dy = p[i + 1] - cy;
    const f = Math.sqrt(1 + area / (dx * dx + dy * dy || 0.0001));
    p[i] = cx + dx * f;
    p[i + 1] = cy + dy * f;
  }
  d.worn = true;
  touch(d);
};

// Un puits : l'endroit où tombent une ou plusieurs gouttes. Des poussées au même centre
// s'additionnent exactement, donc un œil de quatre gouttes ne repousse le bain qu'une fois.
export const newSpread = (spreads, drop, x, y, r, duration) => {
  const same = spreads.find((sp) => sp.well.x === x && sp.well.y === y);
  const well = same ? same.well : { x, y, owed: new Map() };
  return { drop, well, total: r * r, applied: 0.25, progress: 0, duration };
};

// Avance tous les étalements ; renvoie ceux qui ne sont pas finis. Une goutte repousse ce
// qui était là avant elle, jamais les gouttes tombées après : sinon le cœur d'un œil gonfle.
export const spreadAll = (drops, spreads, dt, view) => {
  for (const sp of spreads) {
    sp.progress = Math.min(1, sp.progress + dt / sp.duration);
    const eased = 1 - Math.pow(1 - sp.progress, 3);
    // L'accélération porte sur le rayon, pas sur l'aire : la goutte naît petite.
    const target = sp.total * eased * eased;
    const area = target - sp.applied;
    if (area <= 0) continue;
    sp.applied = target;
    const { owed } = sp.well;
    for (const d of drops) {
      if (d.born > sp.drop.born) break; // rangées par âge
      owed.set(d, (owed.get(d) || 0) + area);
    }
  }
  const left = spreads.filter((sp) => sp.progress < 1);
  for (const well of new Set(spreads.map((sp) => sp.well))) {
    const { x, y, owed } = well;
    const least = left.some((sp) => sp.well === well) ? VISIBLE : 0.05;
    for (const d of drops) {
      const area = owed.get(d);
      if (!area) continue;
      // Au loin, le déplacement vaut environ aire / (2 × distance) : on le met de côté
      // tant qu'il ne se verrait pas.
      if (area / (2 * (distanceTo(d, x, y) || 0.001)) < least) continue;
      push(d, x, y, area, view);
      owed.set(d, 0);
    }
  }
  return left;
};

// Un trait de stylet : la couleur suit le geste, fort près de la pointe, presque rien au loin.
export const stroke = (drops, x, y, mx, my, strength, reach, view) => {
  const far = reach * (Math.cbrt(strength / 0.03) - 1);
  for (const d of drops) {
    const away = distanceTo(d, x, y);
    if (away > far) continue;
    loosen(d);
    const close = away < CALM;
    if (close) split(d, x, y, view);
    const p = d.pts;
    for (let i = 0; i < p.length; i += 2) {
      const dx = p[i] - x, dy = p[i + 1] - y;
      const u = reach / (Math.sqrt(dx * dx + dy * dy) + reach);
      const s = strength * u * u * u;
      p[i] += mx * s;
      p[i + 1] += my * s;
    }
    if (close) split(d, x, y, view);
    d.worn = true;
    touch(d);
  }
};
