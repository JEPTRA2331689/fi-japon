import { useCallback, useEffect, useMemo, useState } from 'react';
import { CartCtx, MotionCtx } from './context.js';
import { Routes, Route, useLocation } from 'react-router-dom';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Stage from './three/Stage.jsx';
import Nav from './components/Nav.jsx';
import { InkDefs } from './components/Ink.jsx';
import Home from './pages/Home.jsx';
import Posters from './pages/Posters.jsx';
import { runtime } from './store.js';

gsap.registerPlugin(ScrollTrigger);

function useMedia(query) {
  const [match, setMatch] = useState(() => window.matchMedia(query).matches);
  useEffect(() => {
    const mq = window.matchMedia(query);
    const on = () => setMatch(mq.matches);
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, [query]);
  return match;
}


export default function App() {
  const reduced = useMedia('(prefers-reduced-motion: reduce)');
  const mobile = useMedia('(max-width: 768px)');
  const location = useLocation();
  const [items, setItems] = useState([]);

  // Défilement doux Lenis synchronisé avec ScrollTrigger (désactivé si reduced-motion)
  useEffect(() => {
    if (reduced) return undefined;
    const lenis = new Lenis({ lerp: 0.085, smoothWheel: true });
    runtime.lenis = lenis;
    lenis.on('scroll', ScrollTrigger.update);
    const tick = (time) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
      runtime.lenis = null;
    };
  }, [reduced]);

  useEffect(() => {
    if (!location.hash) {
      if (runtime.lenis) runtime.lenis.scrollTo(0, { immediate: true, force: true });
      else window.scrollTo(0, 0);
    }
    const id = requestAnimationFrame(() => ScrollTrigger.refresh());
    return () => cancelAnimationFrame(id);
  }, [location.pathname, location.hash]);

  const add = useCallback((item) => setItems((xs) => [...xs, { ...item, key: `${Date.now()}-${Math.random()}` }]), []);
  const remove = useCallback((key) => setItems((xs) => xs.filter((x) => x.key !== key)), []);
  const cart = useMemo(() => ({ items, add, remove }), [items, add, remove]);
  const motion = useMemo(() => ({ reduced, mobile }), [reduced, mobile]);

  return (
    <MotionCtx.Provider value={motion}>
      <CartCtx.Provider value={cart}>
        <a className="skip" href="#contenu">Aller au contenu</a>
        <InkDefs />
        <Stage reduced={reduced} mobile={mobile} />
        <Nav />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/affiches" element={<Posters />} />
          <Route path="*" element={<Home />} />
        </Routes>
      </CartCtx.Provider>
    </MotionCtx.Provider>
  );
}
