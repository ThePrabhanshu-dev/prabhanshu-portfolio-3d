import type { CSSProperties } from 'react';
import { siteConfig } from '../../data/siteConfig';
import { useInViewOnce } from '../../hooks/useMedia';

const lineDelay = (i: number) => ({ '--d': `${i * 90}` }) as CSSProperties;
const revealDelay = (ms: number) => ({ '--rd': `${ms}ms` }) as CSSProperties;

/**
 * Paper band. A deliberate tonal flip from the hero: warm stock, graphite ink.
 * Broken grid: headline top-left, body drops lower on the right, notes and
 * record sit on different baselines at the bottom.
 */
export function Manifesto() {
  const m = siteConfig.manifesto;
  const { ref, inView } = useInViewOnce<HTMLElement>();

  return (
    <section id="manifesto" className={`manifesto section--paper reveal${inView ? ' is-in' : ''}`} ref={ref}>
      <div className="shell">
        <header className="sec-head">
          <span className="sec-head__idx mono-label">{m.index}</span>
          <span className="sec-head__rule" aria-hidden="true" />
          <span className="mono-label">{m.label}</span>
        </header>

        <div className="manifesto__grid">
          <h2 className="manifesto__title display">
            <span className="line">
              <span className="line__inner" style={lineDelay(0)}>
                {m.heading[0]}
              </span>
            </span>
            <span className="line">
              <span className="line__inner" style={lineDelay(1)}>
                {m.heading[1]} <em className="is-italic">{m.headingItalic}</em>
              </span>
            </span>
          </h2>

          <div className="manifesto__body">
            {m.paragraphs.map((p, i) => (
              <p key={p} data-reveal style={revealDelay(140 + i * 90)} className={i === 0 ? 'manifesto__lead' : undefined}>
                {p}
              </p>
            ))}
          </div>

          <div className="manifesto__notes" data-reveal style={revealDelay(340)}>
            <h3 className="mono-label">{m.notesLabel}</h3>
            <ol>
              {m.notes.map((n, i) => (
                <li key={n}>
                  <span className="mono-label" aria-hidden="true">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <p>{n}</p>
                </li>
              ))}
            </ol>
          </div>

          <div className="manifesto__record" data-reveal style={revealDelay(420)}>
            <h3 className="mono-label">{m.recordLabel}</h3>
            <dl>
              {m.record.map((r) => (
                <div key={r.key}>
                  <dt className="mono-label">{r.key}</dt>
                  <dd>{r.value}</dd>
                </div>
              ))}
            </dl>
          </div>

          <p className="manifesto__signature is-italic" data-reveal style={revealDelay(520)}>
            {m.signature}
          </p>
        </div>
      </div>
    </section>
  );
}
