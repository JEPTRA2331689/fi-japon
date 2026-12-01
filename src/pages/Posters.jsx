import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import gsap from 'gsap';
import { story, scrollToTarget, POSTERS, FORMATS, euro } from '../store.js';
import { useCart, useMotion } from '../context.js';
import PosterArt from '../components/PosterArt.jsx';
import { Hanko } from '../components/Ink.jsx';

function PosterCard({ p, i, onAdd }) {
  const [format, setFormat] = useState(FORMATS[0].id);
  const f = FORMATS.find((x) => x.id === format);
  const price = p.price + f.extra;
  return (
    <article className="poster" style={{ '--accent': p.accent, '--on-accent': p.onAccent }} aria-labelledby={`poster-${p.id}`}>
      <div className="poster__art">
        <PosterArt id={p.id} title={p.name} />
      </div>
      <div className="poster__body">
        <span className="poster__num" aria-hidden="true">
          {String(i + 1).padStart(2, '0')}
        </span>
        <span className="poster__kanji" aria-hidden="true">
          {p.kanji}
        </span>
        <h2 id={`poster-${p.id}`}>{p.name}</h2>
        <p>{p.desc}</p>
        <fieldset className="formats">
          <legend>Format</legend>
          {FORMATS.map((x) => (
            <label key={x.id}>
              <input type="radio" name={`format-${p.id}`} value={x.id} checked={format === x.id} onChange={() => setFormat(x.id)} />
              <span>{x.label}</span>
            </label>
          ))}
        </fieldset>
        <p className="poster__price">
          <span className="sr-only">Prix : </span>
          {euro(price)}
        </p>
        <button type="button" className="btn btn--accent" onClick={() => onAdd({ posterId: p.id, name: p.name, format: f.label, price })}>
          Ajouter au panier
        </button>
      </div>
    </article>
  );
}

export default function Posters() {
  const root = useRef(null);
  const { items, add, remove } = useCart();
  const { reduced } = useMotion();
  const location = useLocation();
  const [toast, setToast] = useState('');
  const [ordered, setOrdered] = useState(false);
  const total = items.reduce((s, x) => s + x.price, 0);

  // la voiture se pose en vitrine
  useEffect(() => {
    story.target = 6.6;
  }, []);

  useEffect(() => {
    if (location.hash === '#panier') {
      const id = setTimeout(() => scrollToTarget('#panier'), 120);
      return () => clearTimeout(id);
    }
    return undefined;
  }, [location.hash]);

  useEffect(() => {
    if (!toast) return undefined;
    const id = setTimeout(() => setToast(''), 3200);
    return () => clearTimeout(id);
  }, [toast]);

  useLayoutEffect(() => {
    if (reduced) return undefined;
    const ctx = gsap.context(() => {
      gsap.from('.posters__hero .reveal', { yPercent: 115, duration: 1, ease: 'power4.out', stagger: 0.08, delay: 0.1 });
      gsap.from('.poster', {
        clipPath: 'inset(100% 0 0 0)',
        y: 80,
        duration: 1.1,
        ease: 'power4.out',
        stagger: 0.12,
        scrollTrigger: { trigger: '.posters__grid', start: 'top 85%' },
      });
    }, root);
    return () => ctx.revert();
  }, [reduced]);

  const onAdd = (item) => {
    add(item);
    setOrdered(false);
    setToast(`« ${item.name} » (${item.format}) ajoutée au panier.`);
  };

  return (
    <main id="contenu" ref={root} className="posters">
      <section className="posters__hero" aria-labelledby="affiches-titre">
        <span className="index" aria-hidden="true">
          03
        </span>
        <span className="vkanji" aria-hidden="true">
          版画
        </span>
        <p className="kicker">
          <Hanko char="絵" size="sm" /> Boutique · Démo
        </p>
        <h1 id="affiches-titre" className="display">
          <span className="line">
            <span className="reveal">Les</span>
          </span>
          <span className="line">
            <span className="reveal outline">affiches</span>
          </span>
        </h1>
        <p className="lead">
          Trois estampes originales du circuit en huit, imprimées sur papier washi 220 g, tirage numéroté et scellé d'un hanko
          rouge. La voiture vous attend en vitrine.
        </p>
      </section>

      <section className="posters__grid" aria-label="Affiches en vente">
        {POSTERS.map((p, i) => (
          <PosterCard key={p.id} p={p} i={i} onAdd={onAdd} />
        ))}
      </section>

      <section id="panier" className="cart" aria-labelledby="panier-titre">
        <h2 id="panier-titre" className="display display--sm">
          Panier
        </h2>
        {items.length === 0 ? (
          <p className="cart__empty">Votre panier est vide.</p>
        ) : (
          <ul className="cart__list">
            {items.map((x) => (
              <li key={x.key}>
                <span className="cart__name">{x.name}</span>
                <span className="cart__fmt">{x.format}</span>
                <span className="cart__price">{euro(x.price)}</span>
                <button type="button" className="icon-btn" aria-label={`Retirer ${x.name} (${x.format}) du panier`} onClick={() => remove(x.key)}>
                  <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false">
                    <path d="M5 5l14 14M19 5L5 19" stroke="currentColor" strokeWidth="3" />
                  </svg>
                </button>
              </li>
            ))}
          </ul>
        )}
        <div className="cart__total">
          <span>Total</span>
          <strong>{euro(total)}</strong>
        </div>
        <button type="button" className="btn btn--big" disabled={items.length === 0} onClick={() => setOrdered(true)}>
          Commander
        </button>
        <p className="cart__note" role="status">
          {ordered ? 'Démonstration : aucun paiement n’est effectué, aucune commande n’est envoyée.' : ''}
        </p>
      </section>

      <div className={`toast ${toast ? 'is-on' : ''}`} role="status" aria-live="polite">
        {toast}
      </div>

      <footer className="footer">
        <p className="footer__note">
          Boutique fictive de démonstration — aucun paiement réel. Visuels originaux, sans logo ni marque officielle.
        </p>
      </footer>
    </main>
  );
}
