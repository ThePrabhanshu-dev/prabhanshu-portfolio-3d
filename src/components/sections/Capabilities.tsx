import { useState, type CSSProperties } from 'react';
import { siteConfig } from '../../data/siteConfig';
import { useInViewOnce } from '../../hooks/useMedia';
import { play } from '../../lib/audio';

/**
 * Paper band. Typographic accordion instead of icon cards: each discipline
 * opens into a tool manifest and a plain note on how the tools are used.
 */
export function Capabilities() {
  const c = siteConfig.capabilities;
  const { ref, inView } = useInViewOnce<HTMLElement>();
  const [openId, setOpenId] = useState<string>(c.items[0].id);

  return (
    <section id="capabilities" className={`caps section--paper reveal${inView ? ' is-in' : ''}`} ref={ref}>
      <div className="shell">
        <header className="sec-head">
          <span className="sec-head__idx mono-label">{c.index}</span>
          <span className="sec-head__rule" aria-hidden="true" />
          <span className="mono-label">{c.label}</span>
        </header>

        <div className="caps__grid">
          <div className="caps__intro">
            <h2 className="caps__title display">
              <span className="line">
                <span className="line__inner" style={{ ['--d' as string]: '60' }}>
                  {c.heading}
                </span>
              </span>
              <span className="line">
                <span className="line__inner" style={{ ['--d' as string]: '150' }}>
                  <em className="is-italic">{c.headingItalic}</em>
                </span>
              </span>
            </h2>
            <p className="caps__lead" data-reveal style={{ ['--rd' as string]: '220ms' }}>
              {c.intro}
            </p>
            <p className="caps__count mono-label" aria-hidden="true">
              {String(c.items.length).padStart(2, '0')} disciplines — one engineer
            </p>
          </div>

          <div className="caps__list">
            {c.items.map((item, i) => {
              const open = openId === item.id;
              const panelId = `cap-panel-${item.id}`;
              const btnId = `cap-btn-${item.id}`;
              return (
                <article
                  key={item.id}
                  className="cap"
                  data-open={open}
                  data-reveal
                  style={{ ['--rd' as string]: `${120 + i * 80}ms` } as CSSProperties}
                >
                  <h3 className="cap__heading">
                    <button
                      type="button"
                      id={btnId}
                      className="cap__btn"
                      aria-expanded={open}
                      aria-controls={panelId}
                      onClick={() => {
                        play('click');
                        setOpenId(open ? '' : item.id);
                      }}
                      data-cursor={open ? 'CLOSE' : 'OPEN'}
                    >
                      <span className="cap__code mono-label">{item.code}</span>
                      <span className="cap__text">
                        <span className="cap__name display">{item.title}</span>
                        <span className="cap__summary">{item.summary}</span>
                      </span>
                      <span className="cap__sign" aria-hidden="true">
                        <i />
                        <i />
                      </span>
                    </button>
                  </h3>
                  <div className="cap__panel" id={panelId} role="region" aria-labelledby={btnId}>
                    <div className="cap__panel-inner">
                      <div className="cap__panel-body">
                        <ul className="cap__tools" aria-label={`${item.title} tools`}>
                          {item.tools.map((tool, t) => (
                            <li
                              key={tool}
                              style={{ ['--ti' as string]: t }}
                              onPointerEnter={(e) => {
                                if (e.pointerType === 'mouse') play('hover');
                              }}
                            >
                              {tool}
                            </li>
                          ))}
                        </ul>
                        <div className="cap__notes">
                          <p>{item.practice}</p>
                          <p className="cap__shipped mono-label">
                            <span>Seen in</span> {item.shipped}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
