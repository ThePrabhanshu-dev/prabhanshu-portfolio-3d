import { lazy, Suspense, useEffect, useRef } from 'react';
import { siteConfig } from '../../data/siteConfig';
import { useInViewLive } from '../../hooks/useMedia';
import { scrollToTarget } from '../../hooks/useSmoothScroll';
import { play } from '../../lib/audio';

const ContourField = lazy(() => import('../three/ContourField').then((m) => ({ default: m.ContourField })));

/**
 * Architectural footer: link columns, colophon, then the wordmark set
 * edge to edge over a slow contour-line shader.
 */
export function Footer({ field3D, entered }: { field3D: boolean; entered: boolean }) {
  const f = siteConfig.footer;
  const { ref, inView } = useInViewLive<HTMLDivElement>('120px');
  const wordRef = useRef<HTMLParagraphElement>(null);

  // Size the closing wordmark so its letters always span the full column width,
  // from a 320px phone to an ultrawide display, without clipping a letter.
  useEffect(() => {
    const el = wordRef.current;
    if (!el) return;
    const fit = () => {
      const style = getComputedStyle(el);
      const avail = el.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
      if (avail <= 0) return;
      el.style.fontSize = '100px';
      const natural = Array.from(el.children).reduce(
        (sum, child) => sum + child.getBoundingClientRect().width,
        0,
      );
      if (natural > 0) {
        el.style.fontSize = `${Math.max(24, (avail / natural) * 100).toFixed(2)}px`;
      }
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    if (document.fonts?.ready) void document.fonts.ready.then(fit).catch(() => undefined);
    return () => ro.disconnect();
  }, []);

  const go = (href: string) => (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    play('click');
    scrollToTarget(href);
  };

  return (
    <footer className="footer" id="colophon">
      <div className="shell">
        <div className="footer__top">
          <div className="footer__col footer__col--about">
            <span className="footer__mark" aria-hidden="true">
              PS
            </span>
            <p>{f.colophon}</p>
          </div>

          <nav className="footer__col" aria-label="Footer sections">
            <h2 className="mono-label">{f.sectionsLabel}</h2>
            <ul>
              {siteConfig.nav.map((item) => (
                <li key={item.href}>
                  <a href={item.href} onClick={go(item.href)} data-cursor="GO">
                    <span className="mono-label" aria-hidden="true">
                      {item.index}
                    </span>
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="footer__col">
            <h2 className="mono-label">{f.elsewhereLabel}</h2>
            <ul>
              <li>
                <a href={siteConfig.github} target="_blank" rel="noreferrer noopener" data-cursor="OPEN">
                  <span className="mono-label" aria-hidden="true">
                    GH
                  </span>
                  GitHub ↗
                </a>
              </li>
              <li>
                <a href={siteConfig.linkedin} target="_blank" rel="noreferrer noopener" data-cursor="OPEN">
                  <span className="mono-label" aria-hidden="true">
                    IN
                  </span>
                  LinkedIn ↗
                </a>
              </li>
              <li>
                <a href={`mailto:${siteConfig.email}`} data-cursor="MAIL">
                  <span className="mono-label" aria-hidden="true">
                    @
                  </span>
                  {siteConfig.email}
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="footer__stage" ref={ref}>
          {field3D ? (
            <div className="footer__canvas" aria-hidden="true">
              <Suspense fallback={null}>
                <ContourField active={entered && inView} />
              </Suspense>
            </div>
          ) : (
            <div className="footer__contours" aria-hidden="true">
              <svg viewBox="0 0 1440 420" preserveAspectRatio="none">
                {Array.from({ length: 11 }, (_, i) => (
                  <path
                    key={i}
                    d={`M0 ${150 + i * 22} C 240 ${90 + i * 24}, 420 ${230 + i * 18}, 720 ${150 + i * 23} S 1180 ${60 + i * 26}, 1440 ${170 + i * 21}`}
                    fill="none"
                    stroke={i % 3 === 0 ? '#e04a2a' : 'rgba(234,230,223,0.22)'}
                    strokeWidth={i % 3 === 0 ? 1.4 : 1}
                  />
                ))}
              </svg>
            </div>
          )}
          <p className="footer__word display" aria-hidden="true" ref={wordRef}>
            {Array.from(siteConfig.wordmark).map((letter, i) => (
              <span key={`${letter}-${i}`}>{letter}</span>
            ))}
          </p>
        </div>

        <div className="footer__bottom">
          <span className="mono-label">{f.rights}</span>
          <span className="mono-label footer__build">{siteConfig.buildTag}</span>
          <button type="button" className="footer__top-btn mono-label" onClick={() => scrollToTarget('#top', { duration: 1.6 })} data-cursor="TOP">
            {f.backToTop} <span aria-hidden="true">↑</span>
          </button>
        </div>
      </div>
    </footer>
  );
}
