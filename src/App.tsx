import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { siteConfig } from './data/siteConfig';
import { useMediaQuery, usePrefersReducedMotion } from './hooks/useMedia';
import { lockScroll, useSmoothScroll } from './hooks/useSmoothScroll';
import { pointerState, scrollState } from './lib/scroll';
import { isLowPowerDevice, supportsWebGL } from './lib/webgl';
import { Capabilities } from './components/sections/Capabilities';
import { Contact } from './components/sections/Contact';
import { Footer } from './components/sections/Footer';
import { Hero } from './components/sections/Hero';
import { Lab } from './components/sections/Lab';
import { Manifesto } from './components/sections/Manifesto';
import { NotFound } from './components/sections/NotFound';
import { Process } from './components/sections/Process';
import { Works } from './components/sections/Works';
import { Nav } from './components/sections/Nav';
import { Cursor } from './components/ui/Cursor';
import { Preloader } from './components/ui/Preloader';

declare global {
  interface Window {
    __NOT_FOUND__?: boolean;
  }
}

const MAX_PRELOAD_WAIT = 6500;

export default function App() {
  const notFound = typeof window !== 'undefined' && window.__NOT_FOUND__ === true;

  const reduced = usePrefersReducedMotion();
  const lowPower = useMemo(() => isLowPowerDevice(), []);
  const webgl = useMemo(() => supportsWebGL(), []);
  const desktop = useMediaQuery('(min-width: 900px)');
  const finePointer = useMediaQuery('(hover: hover) and (pointer: fine)');
  const mode: '3d' | 'fallback' = webgl && !reduced ? '3d' : 'fallback';

  const [entered, setEntered] = useState(false);
  const [fontsReady, setFontsReady] = useState(false);
  const [windowReady, setWindowReady] = useState(false);
  const [heroReady, setHeroReady] = useState(mode === 'fallback');
  const heroReadyRef = useRef(mode === 'fallback');

  useSmoothScroll(entered && !reduced && !notFound);

  // Hold the page still (and hidden behind the overlay) until the wipe finishes.
  useEffect(() => {
    if (entered) return undefined;
    lockScroll(true);
    return () => lockScroll(false);
  }, [entered]);

  // One pointer listener for the whole app; 3D reads pointerState directly.
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      pointerState.x = e.clientX;
      pointerState.y = e.clientY;
      pointerState.nx = (e.clientX / window.innerWidth) * 2 - 1;
      pointerState.ny = -((e.clientY / window.innerHeight) * 2 - 1);
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, []);

  // Hero progress for the scroll-linked 3D choreography and text exit.
  useEffect(() => {
    let total = 1;
    const measure = () => {
      const el = document.getElementById('hero');
      total = Math.max(1, (el?.offsetHeight ?? window.innerHeight * 2) - window.innerHeight);
    };
    measure();
    window.addEventListener('resize', measure);
    let raf = 0;
    const tick = () => {
      const y = window.scrollY || window.pageYOffset || 0;
      scrollState.y = y;
      scrollState.hero = Math.min(1, Math.max(0, y / total));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', measure);
    };
  }, []);

  // Real readiness: fonts loaded, window loaded, first WebGL frame drawn.
  useEffect(() => {
    let cancelled = false;
    const markFonts = () => !cancelled && setFontsReady(true);
    const markLoad = () => !cancelled && setWindowReady(true);

    if (document.fonts?.ready) {
      void document.fonts.ready.then(markFonts).catch(markFonts);
    } else {
      markFonts();
    }
    if (document.readyState === 'complete') markLoad();
    else window.addEventListener('load', markLoad, { once: true });

    // Never trap the visitor behind the preloader on a slow network.
    const cap = window.setTimeout(() => {
      if (cancelled) return;
      setFontsReady(true);
      setWindowReady(true);
      if (!heroReadyRef.current) {
        heroReadyRef.current = true;
        setHeroReady(true);
      }
    }, MAX_PRELOAD_WAIT);

    return () => {
      cancelled = true;
      window.clearTimeout(cap);
    };
  }, []);

  const onHeroReady = useCallback(() => {
    if (heroReadyRef.current) return;
    heroReadyRef.current = true;
    setHeroReady(true);
  }, []);

  const onPreloaderFinish = useCallback(() => setEntered(true), []);

  if (notFound) {
    return (
      <>
        <Cursor />
        <NotFound />
      </>
    );
  }

  const assetsReady = fontsReady && windowReady && heroReady;

  return (
    <>
      <Preloader
        ready={assetsReady}
        lines={siteConfig.preloader.lines}
        buildTag={siteConfig.buildTag}
        onFinish={onPreloaderFinish}
      />
      <Cursor />
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <Nav entered={entered} />
      <main id="main">
        <Hero mode={mode} lowPower={lowPower} entered={entered} onHeroReady={onHeroReady} />
        <Manifesto />
        <Works preview={finePointer && desktop && entered} entered={entered} />
        <Capabilities />
        <Process />
        <Lab />
        <Contact />
      </main>
      <Footer field3D={webgl && !reduced} entered={entered} />
    </>
  );
}
