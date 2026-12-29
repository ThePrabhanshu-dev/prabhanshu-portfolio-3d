import { useEffect, useState } from 'react';
import { siteConfig } from '../../data/siteConfig';
import { useLocalTime } from '../../hooks/useMedia';
import { lockScroll, scrollToTarget } from '../../hooks/useSmoothScroll';
import { play } from '../../lib/audio';
import { SoundToggle } from '../ui/SoundToggle';

/**
 * Fixed masthead. Steps out of the way while reading down, returns on the
 * first upward scroll. Collapses into a full-screen index on small screens.
 */
export function Nav({ entered }: { entered: boolean }) {
  const [hidden, setHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const time = useLocalTime(siteConfig.location.timezone);

  useEffect(() => {
    let lastY = window.scrollY;
    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        const y = window.scrollY;
        setScrolled(y > 24);
        if (Math.abs(y - lastY) > 6) {
          setHidden(y > lastY && y > 260);
          lastY = y;
        }
        ticking = false;
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    lockScroll(menuOpen);
    if (!menuOpen) return undefined;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [menuOpen]);

  const go = (href: string) => (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    play('click');
    setMenuOpen(false);
    if (href.startsWith('mailto:')) {
      window.location.href = href;
      return;
    }
    // Wait a frame so the menu lock is released before scrolling.
    window.setTimeout(() => scrollToTarget(href), menuOpen ? 60 : 0);
  };

  return (
    <>
      <header
        className="nav"
        data-entered={entered}
        data-hidden={hidden && !menuOpen}
        data-scrolled={scrolled}
        data-menu={menuOpen}
      >
        <a className="nav__brand" href="#top" onClick={go('#top')} data-cursor="TOP" aria-label="Prabhanshu Shukla — back to top">
          <span className="nav__mark" aria-hidden="true">
            PS
          </span>
          <span className="nav__name">
            Prabhanshu Shukla
            <span className="nav__role">Full-stack engineer</span>
          </span>
        </a>

        <nav className="nav__links" aria-label="Sections">
          {siteConfig.nav.slice(0, 5).map((item) => (
            <a key={item.href} href={item.href} onClick={go(item.href)} data-cursor="GO">
              <span className="nav__idx" aria-hidden="true">
                {item.index}
              </span>
              {item.label}
            </a>
          ))}
        </nav>

        <div className="nav__side">
          <span className="nav__clock" aria-hidden="true" title={`Local time in ${siteConfig.location.country}`}>
            {time} <em>{siteConfig.location.timezoneLabel}</em>
          </span>
          <SoundToggle className="nav__sound" />
          <a className="nav__cta" href="#contact" onClick={go('#contact')} data-cursor="TALK">
            <span className="nav__cta-dot" aria-hidden="true" />
            Contact
          </a>
          <button
            type="button"
            className="nav__burger"
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            onClick={() => {
              play('click');
              setMenuOpen((v) => !v);
            }}
            data-cursor={menuOpen ? 'CLOSE' : 'MENU'}
          >
            <span />
            <span />
          </button>
        </div>
      </header>

      <div id="mobile-menu" className="menu" data-open={menuOpen} aria-hidden={!menuOpen} inert={!menuOpen}>
        <nav className="menu__list" aria-label="Mobile sections">
          {siteConfig.nav.map((item, i) => (
            <a
              key={item.href}
              href={item.href}
              onClick={go(item.href)}
              style={{ transitionDelay: menuOpen ? `${120 + i * 45}ms` : '0ms' }}
              tabIndex={menuOpen ? 0 : -1}
            >
              <span className="mono-label">{item.index}</span>
              <span className="menu__title display">{item.label}</span>
              <span className="menu__arrow" aria-hidden="true">
                ↘
              </span>
            </a>
          ))}
        </nav>
        <div className="menu__foot">
          <a href={`mailto:${siteConfig.email}`} tabIndex={menuOpen ? 0 : -1}>
            {siteConfig.email}
          </a>
          <span className="mono-label">
            {time} {siteConfig.location.timezoneLabel} · {siteConfig.location.coordinates}
          </span>
        </div>
      </div>
    </>
  );
}
