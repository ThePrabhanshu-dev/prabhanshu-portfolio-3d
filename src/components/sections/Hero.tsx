import { lazy, Suspense, useCallback, useEffect, useRef, useState, type CSSProperties } from 'react';
import { siteConfig } from '../../data/siteConfig';
import { useLocalTime, useMediaQuery } from '../../hooks/useMedia';
import { scrollToTarget } from '../../hooks/useSmoothScroll';
import { play } from '../../lib/audio';
import { scrollState } from '../../lib/scroll';
import { FallbackArtifact } from '../three/FallbackArtifact';
import { Magnetic } from '../ui/Magnetic';

const HeroScene = lazy(() =>
  import('../three/HeroScene').then((m) => ({ default: m.HeroScene })),
);

type HeroProps = {
  /** 'fallback' renders the static SVG dial instead of WebGL. */
  mode: '3d' | 'fallback';
  lowPower: boolean;
  entered: boolean;
  onHeroReady: () => void;
};

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const range = (v: number, a: number, b: number) => clamp01((v - a) / (b - a));

const SPECS = [
  ['Base', 'Brushed aluminium plate, 5.1 Ø, procedural roughness'],
  ['Rings', 'Anodised drums, 90 + 60 engraved ticks, GLSL'],
  ['Core', 'Three bone-ceramic prisms, offset 35° / 15° / −30°'],
  ['Lens', 'Smoked glass, IOR 1.48, real transmission'],
  ['Signal', 'Vermilion index blade — the only warm cue'],
];

export function Hero({ mode, lowPower, entered, onHeroReady }: HeroProps) {
  const { hero, location, buildTag } = siteConfig;
  const time = useLocalTime(location.timezone);
  const narrow = useMediaQuery('(max-width: 899px)');

  const heroRef = useRef<HTMLElement>(null);
  const [wrap, setWrap] = useState<HTMLDivElement | null>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const specimenRef = useRef<HTMLDivElement>(null);
  const cueRef = useRef<HTMLButtonElement>(null);
  const cornerRef = useRef<HTMLDivElement>(null);

  const [inView, setInView] = useState(true);
  const [sceneReady, setSceneReady] = useState(mode === 'fallback');
  const [hovering, setHovering] = useState(false);

  // Pause the WebGL loop whenever the hero leaves the viewport.
  useEffect(() => {
    if (!wrap || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver((entries) => setInView(entries.some((e) => e.isIntersecting)), {
      rootMargin: '80px',
    });
    io.observe(wrap);
    return () => io.disconnect();
  }, [wrap]);

  const handleReady = useCallback(() => {
    setSceneReady(true);
    onHeroReady();
  }, [onHeroReady]);

  useEffect(() => {
    if (sceneReady) onHeroReady();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sceneReady]);

  // Scroll-linked exit of the headline and entrance of the specimen sheet.
  useEffect(() => {
    let raf = 0;
    const tick = () => {
      const p = scrollState.hero;
      const out = range(p, 0.0, 0.34);
      const inSpec = range(p, 0.42, 0.72);
      if (contentRef.current) {
        contentRef.current.style.opacity = String(1 - out);
        contentRef.current.style.transform = `translate3d(0, ${(-out * 96).toFixed(1)}px, 0)`;
        contentRef.current.style.visibility = out >= 0.99 ? 'hidden' : 'visible';
      }
      if (specimenRef.current) {
        specimenRef.current.style.opacity = String(inSpec);
        specimenRef.current.style.transform = `translate3d(0, ${((1 - inSpec) * 44).toFixed(1)}px, 0)`;
        specimenRef.current.style.visibility = inSpec <= 0.01 ? 'hidden' : 'visible';
      }
      if (cueRef.current) cueRef.current.style.opacity = String(1 - range(p, 0, 0.12));
      if (cornerRef.current) cornerRef.current.style.setProperty('--p', p.toFixed(3));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  const handleHoverChange = useCallback((on: boolean) => {
    setHovering(on);
    document.documentElement.dataset.cursor = on ? 'TILT' : '';
  }, []);

  useEffect(() => () => {
    document.documentElement.dataset.cursor = '';
  }, []);

  const goWorks = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    play('click');
    scrollToTarget(hero.primaryCta.href);
  };

  return (
    <section id="hero" className="hero" ref={heroRef} data-entered={entered} data-mode={mode}>
      <div className="hero__sticky">
        <div className="hero__canvas" ref={setWrap} aria-hidden="true">
          {mode === '3d' ? (
            <Suspense fallback={<div className="hero__canvas-fallback" />}>
              <HeroScene
                layout={narrow ? 'narrow' : 'wide'}
                lowPower={lowPower}
                active={entered && inView}
                onReady={handleReady}
                onHoverChange={handleHoverChange}
              />
            </Suspense>
          ) : (
            <FallbackArtifact caption={hero.artifactCaption} />
          )}
        </div>

        <div className="hero__tag" data-on={hovering} aria-hidden="true">
          <span className="mono-label">A—01</span>
          <span className="hero__tag-line" />
          <span className="hero__tag-text">Bone ceramic × 3 over smoked glass</span>
        </div>

        <div className="hero__content" ref={contentRef}>
          <p className="hero__eyebrow">
            <span className="hero__eyebrow-rule" aria-hidden="true" />
            <span className="mono-label">{hero.eyebrow}</span>
          </p>

          <h1 className="hero__title display">
            {hero.headline.map((line, i) => (
              <span className="line" key={line}>
                <span
                  className={`line__inner${i === hero.headlineItalicLine ? ' is-italic hero__title-em' : ''}`}
                  style={{ '--d': `${120 + i * 95}` } as CSSProperties}
                >
                  {line}
                </span>
              </span>
            ))}
          </h1>

          <p className="hero__standfirst">{hero.standfirst}</p>

          <div className="hero__actions">
            <Magnetic pull={8}>
              <a className="btn btn--signal" href={hero.primaryCta.href} onClick={goWorks} data-cursor="OPEN">
                {hero.primaryCta.label}
                <span className="btn__arrow" aria-hidden="true">
                  ↓
                </span>
              </a>
            </Magnetic>
            <a className="link-wipe" href={hero.secondaryCta.href} data-cursor="MAIL">
              {hero.secondaryCta.label}
            </a>
          </div>

          <ul className="hero__meta" aria-label="Live details">
            <li>
              <span className="mono-label">Local</span>
              <span className="hero__meta-value">
                {time} {location.timezoneLabel}
              </span>
            </li>
            <li>
              <span className="mono-label">At</span>
              <span className="hero__meta-value" title={location.coordinatesNote}>
                {location.coordinates}
              </span>
            </li>
            <li className="hero__status">
              <span className="pulse-dot" aria-hidden="true" />
              <span>{siteConfig.availability}</span>
            </li>
          </ul>
        </div>

        <div className="hero__specimen" ref={specimenRef} aria-hidden="true">
          <p className="mono-label hero__specimen-kicker">Scroll study — {hero.artifactCaption}</p>
          <p className="hero__specimen-title display">
            Drawn live. <em className="is-italic">No models, no textures.</em>
          </p>
          <dl className="hero__specs">
            {SPECS.map(([k, v]) => (
              <div key={k}>
                <dt className="mono-label">{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
          <p className="hero__specimen-note mono-label">
            {mode === '3d'
              ? 'Three.js · React Three Fiber · custom GLSL · 1×1 pixel DPR up to 2'
              : 'Static schematic · motion reduced or WebGL unavailable'}
          </p>
        </div>

        <button
          type="button"
          className="hero__cue"
          ref={cueRef}
          onClick={() => {
            play('click');
            scrollToTarget('#manifesto');
          }}
          data-cursor="NEXT"
          aria-label="Scroll to manifesto"
        >
          <span className="mono-label">{hero.scrollCue}</span>
          <span className="hero__cue-track" aria-hidden="true">
            <span className="hero__cue-thumb" />
          </span>
        </button>

        <div className="hero__edge" ref={cornerRef} aria-hidden="true">
          <span className="mono-label">{buildTag}</span>
        </div>

        <div className="hero__grid" aria-hidden="true">
          <span />
          <span />
          <span />
        </div>
      </div>
    </section>
  );
}
