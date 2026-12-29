import { useEffect } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { prefersReducedMotion } from '../lib/webgl';

let activeLenis: Lenis | null = null;

gsap.registerPlugin(ScrollTrigger);

type ScrollToOptions = { offset?: number; duration?: number; immediate?: boolean };

/** Smooth-scroll to a selector, element or pixel value. Falls back to native scroll. */
export function scrollToTarget(target: string | number | HTMLElement, opts: ScrollToOptions = {}): void {
  if (typeof target === 'string' && target.startsWith('#')) {
    if (target === '#top') {
      if (activeLenis) activeLenis.scrollTo(0, { duration: opts.duration ?? 1.2 });
      else window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
      return;
    }
    const el = document.querySelector<HTMLElement>(target);
    if (!el) return;
    if (activeLenis) activeLenis.scrollTo(el, { offset: opts.offset ?? 0, duration: opts.duration ?? 1.25 });
    else el.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' });
    return;
  }
  if (activeLenis) activeLenis.scrollTo(target, { duration: opts.duration ?? 1.1, immediate: opts.immediate });
  else if (typeof target === 'number') window.scrollTo({ top: target, behavior: 'auto' });
  else if (typeof target !== 'string') target.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
}

/** Stop or restart page scroll (used while the case-study drawer is open). */
export function lockScroll(locked: boolean): void {
  if (activeLenis) {
    if (locked) activeLenis.stop();
    else activeLenis.start();
  }
  document.documentElement.classList.toggle('is-locked', locked);
}

/**
 * Lenis inertia driven by the GSAP ticker, synced with ScrollTrigger.
 * Disabled entirely when the visitor prefers reduced motion.
 */
export function useSmoothScroll(enabled: boolean): void {
  useEffect(() => {
    if (!enabled) {
      document.documentElement.classList.add('native-scroll');
      return;
    }
    document.documentElement.classList.remove('native-scroll');

    const lenis = new Lenis({
      duration: 1.05,
      easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      wheelMultiplier: 0.95,
      touchMultiplier: 1.5,
      autoRaf: false,
    });
    activeLenis = lenis;

    const onLenisScroll = () => ScrollTrigger.update();
    lenis.on('scroll', onLenisScroll);

    const raf = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);

    // Late layout shifts (fonts, images) should not break pinned sections.
    const refresh = () => ScrollTrigger.refresh();
    const timer = window.setTimeout(refresh, 600);
    window.addEventListener('load', refresh);
    if (document.fonts?.ready) void document.fonts.ready.then(refresh);

    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('load', refresh);
      gsap.ticker.remove(raf);
      lenis.off('scroll', onLenisScroll);
      lenis.destroy();
      activeLenis = null;
    };
  }, [enabled]);
}
