import { siteConfig } from '../../data/siteConfig';
import { useInViewOnce } from '../../hooks/useMedia';
import { play } from '../../lib/audio';

/**
 * Compact workshop strip. Real small repos, newest first, each linking out.
 * Deliberately quieter than the works index: no previews, just a ledger.
 */
export function Lab() {
  const l = siteConfig.lab;
  const { ref, inView } = useInViewOnce<HTMLElement>();

  return (
    <section id="lab" className={`lab reveal${inView ? ' is-in' : ''}`} ref={ref}>
      <div className="shell">
        <header className="sec-head">
          <span className="sec-head__idx mono-label">{l.index}</span>
          <span className="sec-head__rule" aria-hidden="true" />
          <span className="mono-label">{l.label}</span>
        </header>

        <div className="lab__grid">
          <div className="lab__intro">
            <h2 className="lab__title display">
              <span className="line">
                <span className="line__inner" style={{ ['--d' as string]: '60' }}>
                  {l.heading}
                </span>
              </span>
              <span className="line">
                <span className="line__inner" style={{ ['--d' as string]: '150' }}>
                  <em className="is-italic">{l.headingItalic}</em>
                </span>
              </span>
            </h2>
            <p data-reveal style={{ ['--rd' as string]: '200ms' }}>
              {l.intro}
            </p>
            <span className="lab__stamp mono-label" aria-hidden="true">
              Workshop ledger — {String(l.notes.length).padStart(2, '0')} entries
            </span>
          </div>

          <ol className="lab__list">
            {l.notes.map((n, i) => (
              <li key={n.id} data-reveal style={{ ['--rd' as string]: `${140 + i * 80}ms` }}>
                <a
                  href={n.href}
                  target="_blank"
                  rel="noreferrer noopener"
                  data-cursor="OPEN"
                  onPointerEnter={(e) => {
                    if (e.pointerType === 'mouse') play('hover');
                  }}
                  onClick={() => play('click')}
                >
                  <span className="mono-label lab__no">{String(i + 1).padStart(2, '0')}</span>
                  <span className="lab__main">
                    <span className="lab__name display">{n.title}</span>
                    <span className="lab__note">{n.note}</span>
                  </span>
                  <span className="lab__kind mono-label">
                    {n.kind} · {n.year}
                  </span>
                  <span className="lab__arrow" aria-hidden="true">
                    ↗
                  </span>
                </a>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
