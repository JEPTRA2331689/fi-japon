// État partagé hors React (lu chaque frame par la scène 3D).
// story.target : position narrative (0 → 7) fixée par le scroll.
// story.current : valeur amortie utilisée par la voiture et la caméra.
export const story = { target: 0, current: 0 };
if (import.meta.env.DEV) window.__story = story;

export const runtime = { lenis: null };

export function scrollToTarget(target) {
  if (runtime.lenis) runtime.lenis.scrollTo(target, { duration: 1.6 });
  else {
    const el = typeof target === 'string' ? document.querySelector(target) : null;
    if (el) el.scrollIntoView();
    else window.scrollTo(0, typeof target === 'number' ? target : 0);
  }
}

export const POSTERS = [
  {
    id: 'aka',
    kanji: '赤',
    name: 'Aka — Soleil levant',
    accent: '#FF0000',
    onAccent: '#000000',
    price: 45,
    desc: "Le disque rouge se lève sur la grille de départ. Encre noire, sceau vermillon, une voiture lancée comme un trait.",
  },
  {
    id: 'ai',
    kanji: '藍',
    name: 'Ai — La vague des S',
    accent: '#1E3A8A',
    onAccent: '#FFFFFF',
    price: 55,
    desc: "Les esses du premier secteur deviennent une grande vague indigo. La voiture surfe la crête d'écume.",
  },
  {
    id: 'kin',
    kanji: '金',
    name: 'Kin — Le torii d’or',
    accent: '#C9A227',
    onAccent: '#000000',
    price: 65,
    desc: "Sur papier noir, un portique doré marque le passage. Feuille d'or, traînées de vitesse et pétales.",
  },
];

export const FORMATS = [
  { id: 'std', label: '50 × 70 cm', extra: 0 },
  { id: 'xl', label: '70 × 100 cm', extra: 25 },
];

export const euro = (n) =>
  new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(n);
