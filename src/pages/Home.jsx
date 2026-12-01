import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { story, scrollToTarget, POSTERS } from '../store.js';
import { useMotion } from '../context.js';
import { Emaki, Hanko, circuitD, circuitPoints } from '../components/Ink.jsx';
import PosterArt from '../components/PosterArt.jsx';

const CHAPTERS = [
  { id: 'depart', kanji: '灯', label: 'Départ', h: 190 },
  { id: 'vitesse', kanji: '速', label: 'Accélération', h: 170 },
  { id: 'esses', kanji: '蛇', label: 'Les S', h: 230 },
  { id: 'torii', kanji: '門', label: 'Le torii', h: 170 },
  { id: 'stand', kanji: '停', label: 'Arrêt au stand', h: 190 },
  { id: 'arrivee', kanji: '勝', label: 'Arrivée', h: 170 },
  { id: 'vitrine', kanji: '絵', label: 'Les affiches', h: 160 },
];

function Line({ children, className = '' }) {
  return (
    <span className="line">
      <span className={`reveal ${className}`}>{children}</span>
    </span>
  );
}

function Chapter({ i, children, emaki, className = '', align = 'left' }) {
  const c = CHAPTERS[i];
  return (
    <section
      id={c.id}
      data-chapter={i}
      className={`chapter chapter--${align} ${className}`}
      aria-labelledby={`${c.id}-titre`}
    >
      <div className="chapter__track" style={{ height: `${c.h}vh` }}>
        <div className="chapter__sticky">
          <span className="index" aria-hidden="true">
            {String(i + 1).padStart(2, '0')}
          </span>
          <span className="vkanji" aria-hidden="true">
            {c.kanji}
          </span>
          <div className="chapter__content">{children}</div>
        </div>
      </div>
      {emaki}
    </section>
  );
}

function Rail({ active }) {
  return (
    <nav className="rail" aria-label="Chapitres de la course">
      <ol>
        {CHAPTERS.map((c, i) => (
          <li key={c.id}>
            <button
              type="button"
              className={i === active ? 'is-active' : ''}
              aria-label={`Chapitre ${i + 1} : ${c.label}`}
              aria-current={i === active ? 'step' : undefined}
              onClick={() => scrollToTarget(`#${c.id}`)}
            >
              <span aria-hidden="true">{c.kanji}</span>
            </button>
          </li>
        ))}
      </ol>
    </nav>
  );
}

export default function Home() {
  const root = useRef(null);
  const [active, setActive] = useState(0);
  const { reduced } = useMotion();
  const circuit = useMemo(() => circuitD(circuitPoints()), []);

  useLayoutEffect(() => {
    story.target = 0;
    const el = root.current;
    const q = (s) => el.querySelector(s);
    const lights = q('.lights');
    const status = q('.lights__status');
    const speedo = q('[data-speed]');
    const chrono = q('[data-chrono]');
    const steps = el.querySelectorAll('.pit-steps li');
    const path = q('.circuit__path');
    const ghost = q('.circuit__ghost');
    const marker = q('.circuit__marker');
    const pct = q('[data-lap]');
    const len = path.getTotalLength();
    path.style.strokeDasharray = `${len}`;
    path.style.strokeDashoffset = `${len}`;

    const hooks = {
      0: (p) => {
        const on = p < 0.1 || p >= 0.85 ? 0 : Math.min(5, Math.floor((p - 0.1) / 0.13) + 1);
        lights.dataset.on = p >= 0.85 ? 'out' : String(on);
        status.textContent =
          p >= 0.85 ? 'Extinction des feux — départ !' : on ? `Feu ${on} sur 5` : 'Défilez pour allumer les feux';
      },
      1: (p) => {
        speedo.textContent = String(Math.round(Math.min(1, p * 1.15) * 318));
      },
      2: (p) => {
        const k = Math.min(1, Math.max(0, (p - 0.05) / 0.85));
        path.style.strokeDashoffset = `${len * (1 - k)}`;
        const pt = path.getPointAtLength(len * k);
        marker.setAttribute('transform', `translate(${pt.x} ${pt.y})`);
        pct.textContent = `${Math.round(k * 100)} %`;
      },
      4: (p) => {
        const k = Math.min(1, Math.max(0, (p - 0.3) / 0.45));
        chrono.textContent = (k * 2.1).toFixed(2).replace('.', ',');
        steps.forEach((li, idx) => li.classList.toggle('is-done', k > (idx + 1) / 5));
      },
    };
    hooks[0](0);
    hooks[2](0);
    hooks[4](0);
    ghost.setAttribute('d', circuit);

    const ctx = gsap.context(() => {
      gsap.utils.toArray('[data-chapter]', el).forEach((sec, i) => {
        ScrollTrigger.create({
          trigger: sec,
          start: i === 0 ? 'top top' : 'top center',
          end: 'bottom center',
          onUpdate: (self) => {
            story.target = i + self.progress;
            hooks[i]?.(self.progress);
          },
          onToggle: (self) => self.isActive && setActive(i),
        });
      });

      gsap.utils.toArray('.emaki', el).forEach((em) => {
        if (reduced) {
          em.style.setProperty('--p', 1);
          return;
        }
        ScrollTrigger.create({
          trigger: em,
          start: 'top 88%',
          end: 'top 25%',
          scrub: true,
          onUpdate: (s) => em.style.setProperty('--p', s.progress.toFixed(4)),
        });
      });

      if (!reduced) {
        gsap.utils.toArray('.chapter__content', el).forEach((c) => {
          const blocks = c.querySelectorAll('.panel, .stats, .thumbs');
          gsap.from(c.querySelectorAll('.reveal'), {
            yPercent: 115,
            duration: 1,
            ease: 'power4.out',
            stagger: 0.08,
            scrollTrigger: { trigger: c, start: 'top 80%', toggleActions: 'play none none reverse' },
          });
          if (blocks.length) gsap.from(blocks, {
            clipPath: 'inset(0 100% 0 0)',
            duration: 0.9,
            ease: 'power3.inOut',
            stagger: 0.1,
            scrollTrigger: { trigger: c, start: 'top 70%', toggleActions: 'play none none reverse' },
          });
        });
      }
    }, el);
    return () => ctx.revert();
  }, [reduced, circuit]);

  return (
    <main id="contenu" ref={root} className="home">
      <Rail active={active} />

      {/* 01 — Grille de départ */}
      <Chapter i={0} className="hero">
        <p className="kicker">
          <Hanko char="鈴" size="sm" /> Préfecture de Mie · Circuit en huit · Dimanche 14 h
        </p>
        <h1 id="depart-titre" className="display">
          <Line>Grand</Line>
          <Line>Prix du</Line>
          <Line className="outline">Japon</Line>
        </h1>
        <svg className="brush" viewBox="0 0 600 40" aria-hidden="true" preserveAspectRatio="none">
          <path d="M4 26 C120 8 260 34 380 18 S560 12 596 22" filter="url(#ink)" />
        </svg>
        <div className="lights" data-on="0" aria-hidden="true">
          {[0, 1, 2, 3, 4].map((k) => (
            <span key={k} />
          ))}
        </div>
        <p className="lights__status" role="status">
          Défilez pour allumer les feux
        </p>
      </Chapter>

      {/* 02 — Accélération */}
      <Chapter i={1} emaki={<Emaki kind="vague" caption="絵巻 · la vague du premier virage" />}>
        <p className="kicker">Extinction des feux</p>
        <h2 id="vitesse-titre" className="display">
          <Line>Pleins</Line>
          <Line className="outline">gaz</Line>
        </h2>
        <div className="panel">
          <p className="speed">
            <span data-speed>0</span>
            <small> km/h</small>
          </p>
          <p>
            Cinq feux rouges s'éteignent. Mille chevaux de carbone jaillissent de la grille ; l'air se fend en traits de pinceau
            qui s'étirent derrière la voiture comme des cheveux de calligraphe.
          </p>
        </div>
        <dl className="stats">
          <div>
            <dt>Longueur</dt>
            <dd>5,8 km</dd>
          </div>
          <div>
            <dt>Virages</dt>
            <dd>18</dd>
          </div>
          <div>
            <dt>Tours</dt>
            <dd>53</dd>
          </div>
        </dl>
      </Chapter>

      {/* 03 — Les S */}
      <Chapter i={2} className="esses">
        <p className="kicker">Secteur 1 · Les esses</p>
        <h2 id="esses-titre" className="display">
          <Line>Les S</Line>
          <Line className="outline">d'encre</Line>
        </h2>
        <figure className="circuit">
          <svg viewBox="0 0 800 500" role="img" aria-label="Tracé stylisé du circuit en huit, dessiné au pinceau au fil du défilement">
            <path className="circuit__ghost" d="" />
            <path className="circuit__path" d={circuit} filter="url(#ink)" />
            <g className="circuit__marker">
              <rect x="-14" y="-14" width="28" height="28" fill="#FF0000" />
              <text y="7" textAnchor="middle" fill="#fff" fontSize="18" fontWeight="900" fontFamily="'Noto Serif JP', serif">
                速
              </text>
            </g>
          </svg>
          <figcaption>
            <p>
              Gauche, droite, gauche… Les esses s'enchaînent comme un trait de sumi-e qu'on ne relève jamais du papier.
              L'arrière décroche, la voiture glisse, l'encre fume sous les pneus.
            </p>
            <small>
              Tracé en huit stylisé — dessin original, non officiel. Tour bouclé : <span data-lap>0 %</span>
            </small>
          </figcaption>
        </figure>
      </Chapter>

      {/* 04 — Torii */}
      <Chapter i={3} emaki={<Emaki kind="cerisier" caption="桜 · pétales dans l'aspiration" />}>
        <p className="kicker">Secteur 2 · Le passage</p>
        <h2 id="torii-titre" className="display">
          <Line>Passer</Line>
          <Line className="outline">la porte</Line>
        </h2>
        <div className="panel">
          <p>
            Sous le portique vermillon, la piste devient sanctuaire. Les pétales de cerisier tourbillonnent dans l'aspiration et
            se posent sur le casque rouge, comme un sceau sur une estampe.
          </p>
        </div>
      </Chapter>

      {/* 05 — Stand */}
      <Chapter i={4}>
        <p className="kicker">Tour 31 · Stratégie</p>
        <h2 id="stand-titre" className="display">
          <Line>Arrêt</Line>
          <Line className="outline">au stand</Line>
        </h2>
        <div className="panel panel--chrono">
          <p className="chrono">
            <span data-chrono>0,00</span>
            <small> s</small>
          </p>
          <ol className="pit-steps">
            <li>Cric avant</li>
            <li>Quatre roues</li>
            <li>Cric arrière</li>
            <li>Feu vert</li>
          </ol>
        </div>
      </Chapter>

      {/* 06 — Arrivée */}
      <Chapter i={5} emaki={<Emaki kind="montagne" caption="富士 · le soleil se lève sur le podium" />}>
        <p className="kicker">Tour 53 · Drapeau à damier</p>
        <h2 id="arrivee-titre" className="display">
          <Line>Ligne</Line>
          <Line className="outline">d'arrivée</Line>
        </h2>
        <div className="panel panel--win">
          <Hanko char="一" size="lg" />
          <p>
            Premier sous le soleil levant. La ligne en damier passe sous la voiture comme un dernier coup de tampon : l'estampe
            est signée.
          </p>
        </div>
      </Chapter>

      {/* 07 — Vitrine & affiches */}
      <Chapter i={6} className="vitrine">
        <p className="kicker">Souvenir · Édition limitée</p>
        <h2 id="vitrine-titre" className="display">
          <Line>Trois</Line>
          <Line className="outline">estampes</Line>
        </h2>
        <ul className="thumbs" aria-label="Aperçu des affiches">
          {POSTERS.map((p) => (
            <li key={p.id} style={{ '--accent': p.accent }}>
              <PosterArt id={p.id} title={p.name} />
              <span>{p.name}</span>
            </li>
          ))}
        </ul>
        <Link to="/affiches" className="btn btn--big">
          Voir les affiches <span aria-hidden="true">→</span>
        </Link>
      </Chapter>

      <footer className="footer">
        <p className="display display--sm">
          <span className="outline">ありがとう</span>
        </p>
        <p className="footer__note">
          Site de démonstration fictif. Noms, visuels et tracé originaux — aucune affiliation avec la Formule 1, la FIA ou un
          circuit existant.
        </p>
      </footer>
    </main>
  );
}
