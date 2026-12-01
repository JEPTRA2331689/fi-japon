import { Link, NavLink } from 'react-router-dom';
import { useCart } from '../context.js';

export default function Nav() {
  const { items } = useCart();
  const n = items.length;
  return (
    <header className="nav">
      <Link to="/" className="nav__brand" aria-label="Accueil — Grand Prix du Japon">
        <span className="hanko hanko--sm" aria-hidden="true">日</span>
        <span>GP Japon</span>
      </Link>
      <nav aria-label="Navigation principale">
        <ul className="nav__links">
          <li>
            <NavLink to="/" end>
              La course
            </NavLink>
          </li>
          <li>
            <NavLink to="/affiches">Affiches</NavLink>
          </li>
        </ul>
      </nav>
      <Link
        to="/affiches#panier"
        className="nav__cart"
        aria-label={`Panier : ${n} article${n > 1 ? 's' : ''}`}
      >
        <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false">
          <path d="M3 4h3l2.4 11h10.2L21 7H7" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinejoin="miter" />
          <circle cx="10" cy="19.5" r="1.6" fill="currentColor" />
          <circle cx="17" cy="19.5" r="1.6" fill="currentColor" />
        </svg>
        <span className="nav__count" aria-hidden="true">{n}</span>
      </Link>
    </header>
  );
}
