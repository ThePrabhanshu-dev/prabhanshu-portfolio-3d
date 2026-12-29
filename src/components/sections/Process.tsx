import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { siteConfig } from '../../data/siteConfig';
import { useInViewOnce, useMediaQuery, usePrefersReducedMotion } from '../../hooks/useMedia';

gsap.registerPlugin(ScrollTrigger);

/**
 * Scroll-pinned horizontal timeline on desktop. On narrow screens or with
 * reduced motion it falls back to a plain vertical stack (same content).
 */
export function Process() {
  const p = siteConfig.process;
  const { ref, inView } = useInViewOnce<HTMLElement>();
  const sectionRef = useRef<HTMLElement | null>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLSpanElement>(null);
  const counterRef = useRef<HTMLSpanElement>(null);
  const pinned = useMediaQuery('(min-width: 960px)');
  const reduced = usePrefersReducedMotion();
  const usePin = pinned && !reduced;

  const setRefs = (node: HTMLElement | null) => {
    sectionRef.current = node;
    ref.current = node;
  };

  useEffect(() => {
    if (!usePin) return;
    const section = sectionRef.current;
    const track = trackRef.current;
    if (!section || !track) return;

    const ctx = gsap.context(() => {
      const distance = () => Math.max(0, track.scrollWidth - window.innerWidth + 56);
      gsap.to(track, {
        x: () => -distance(),
        ease: 'none',
        scrollTrigger: {
          trigger: section,
          start: 'top top',
          end: () => `+=${distance() + window.innerHeight * 0.15}`,
          pin: true,
          scrub: 0.6,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            if (barRef.current) barRef.current.style.transform = `scaleX(${self.progress.toFixed(4)})`;
            if (counterRef.current) {
              const stage = Math.min(p.stages.length, Math.max(1, Math.ceil(self.progress * p.stages.length - 0.0001) || 1));
              counterRef.current.textContent = String(stage).padStart(2, '0');
            }
          },
        },
      });
    }, section);

    return () => ctx.revert();
  }, [usePin, p.stages.length]);

  return (
    <section
      id="process"
      className={`process reveal${inView ? ' is-in' : ''}`}
      ref={setRefs}
      data-pinned={usePin}
    >
      <div className="process__inner">
        <div className="shell">
          <header className="sec-head">
            <span className="sec-head__idx mono-label">{p.index}</span>
            <span className="sec-head__rule" aria-hidden="true" />
            <span className="mono-label">{p.label}</span>
          </header>

          <div className="process__head">
            <h2 className="process__title display">
              <span className="line">
                <span className="line__inner" style={{ ['--d' as string]: '60' }}>
                  {p.heading}
                </span>
              </span>
              <span className="line">
                <span className="line__inner" style={{ ['--d' as string]: '150' }}>
                  <em className="is-italic">{p.headingItalic}</em>
                </span>
              </span>
            </h2>
            <div className="process__head-side" data-reveal style={{ ['--rd' as string]: '220ms' }}>
              <p>{p.intro}</p>
              <div className="process__meter" aria-hidden="true">
                <span className="process__meter-num mono-label">
                  <span ref={counterRef}>01</span> / {String(p.stages.length).padStart(2, '0')}
                </span>
                <span className="process__meter-rail">
                  <span ref={barRef} className="process__meter-fill" />
                </span>
                <span className="mono-label">Scroll →</span>
              </div>
            </div>
          </div>
        </div>

        <div className="process__viewport">
          <div className="process__track" ref={trackRef}>
            {p.stages.map((stage, i) => (
              <article className="stage" key={stage.index} data-last={i === p.stages.length - 1}>
                <header className="stage__top">
                  <span className="stage__index display">{stage.index}</span>
                  <span className="mono-label stage__duration">{stage.duration}</span>
                </header>
                <h3 className="stage__title display">{stage.title}</h3>
                <p className="stage__lead">{stage.lead}</p>
                <ul className="stage__list">
                  {stage.deliverables.map((d, j) => (
                    <li key={d}>
                      <span className="mono-label" aria-hidden="true">
                        D.{j + 1}
                      </span>
                      <span>{d}</span>
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
