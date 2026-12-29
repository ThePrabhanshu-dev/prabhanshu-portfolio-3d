import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { siteConfig } from '../../data/siteConfig';
import { useInViewOnce } from '../../hooks/useMedia';
import { play } from '../../lib/audio';
import { pointerState, previewPointer } from '../../lib/scroll';
import { CaseStudyDrawer } from '../ui/CaseStudyDrawer';
import { PlatePoster } from '../ui/PlatePoster';

const ProjectPreviewCanvas = lazy(() =>
  import('../three/ProjectPreview').then((m) => ({ default: m.ProjectPreviewCanvas })),
);

const PREVIEW_W = 352;
const PREVIEW_H = 236;
const pad = (n: number) => String(n).padStart(2, '0');
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

type WorksProps = {
  /** Fine-pointer desktops only: cursor-following shader plate. */
  preview: boolean;
  entered: boolean;
};

export function Works({ preview, entered }: WorksProps) {
  const { works, projects } = siteConfig;
  const [view, setView] = useState<'index' | 'grid'>('index');
  const [active, setActive] = useState<number | null>(null);
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const [previewMounted, setPreviewMounted] = useState(false);

  const previewRef = useRef<HTMLDivElement>(null);
  const pos = useRef({ x: 0, y: 0, tx: 0, ty: 0, on: false });
  const activeRef = useRef<number | null>(null);
  useEffect(() => {
    activeRef.current = active;
  }, [active]);

  const { ref: sectionRef, inView } = useInViewOnce<HTMLElement>('0px 0px -8% 0px');
  const { ref: liveRef, inView: liveVisible } = useInViewOnce<HTMLDivElement>('200px');

  // Float the preview plate near the cursor with a soft chase.
  useEffect(() => {
    if (!preview) return;
    let raf = 0;
    const loop = () => {
      const p = pos.current;
      const el = previewRef.current;
      const maxX = window.innerWidth - PREVIEW_W - 20;
      const maxY = window.innerHeight - PREVIEW_H - 20;
      const gx = clamp(p.tx + 30, 20, Math.max(20, maxX));
      const gy = clamp(p.ty - PREVIEW_H - 22, 20, Math.max(20, maxY));
      p.x += (gx - p.x) * 0.16;
      p.y += (gy - p.y) * 0.16;
      if (el) {
        el.style.transform = `translate3d(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px, 0)`;
        if (activeRef.current !== null) {
          previewPointer.u = clamp((pointerState.x - p.x) / PREVIEW_W, 0, 1);
          previewPointer.v = 1 - clamp((pointerState.y - p.y) / PREVIEW_H, 0, 1);
        }
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [preview]);

  const onListMove = (e: React.PointerEvent) => {
    if (e.pointerType !== 'mouse') return;
    pos.current.tx = e.clientX;
    pos.current.ty = e.clientY;
  };

  const onRowEnter = (i: number) => (e: React.PointerEvent) => {
    if (e.pointerType !== 'mouse' || !preview) return;
    setPreviewMounted(true);
    setActive(i);
    const p = pos.current;
    p.tx = e.clientX;
    p.ty = e.clientY;
    if (!p.on) {
      p.x = clamp(e.clientX + 30, 20, Math.max(20, window.innerWidth - PREVIEW_W - 20));
      p.y = clamp(e.clientY - PREVIEW_H - 22, 20, Math.max(20, window.innerHeight - PREVIEW_H - 20));
      p.on = true;
    }
  };

  const onRowLeave = () => setActive(null);

  const openCase = (i: number) => {
    play('click');
    setActive(null);
    setOpenIndex(i);
  };

  const closeCase = useCallback(() => setOpenIndex(null), []);
  const nextCase = useCallback(() => {
    play('click');
    setOpenIndex((i) => ((i ?? 0) + 1) % projects.length);
  }, [projects.length]);

  const switchView = (next: 'index' | 'grid') => {
    if (next === view) return;
    play('click');
    setActive(null);
    setView(next);
  };

  const showPreview = preview && view === 'index';

  return (
    <section className={`works reveal${inView ? ' is-in' : ''}`} id="works" ref={sectionRef}>
      <div className="shell">
        <header className="sec-head">
          <span className="sec-head__idx mono-label">{works.index}</span>
          <span className="sec-head__rule" aria-hidden="true" />
          <span className="mono-label">{works.label}</span>
          <span className="mono-label sec-head__count" aria-hidden="true">
            {pad(projects.length)} repos / 2026
          </span>
        </header>

        <div className="works__top">
          <h2 className="works__title display">
            <span className="line">
              <span className="line__inner" style={{ ['--d' as string]: '60' }}>
                {works.heading} <em className="is-italic">{works.headingItalic}</em>
              </span>
            </span>
            <span className="line">
              <span className="line__inner" style={{ ['--d' as string]: '150' }}>
                {works.headingTail}
              </span>
            </span>
          </h2>

          <div className="works__aside">
            <p data-reveal style={{ ['--rd' as string]: '220ms' }}>
              {works.intro}
            </p>
            <div className="works__controls" role="group" aria-label="Change works view">
              <div className="seg" data-view={view}>
                <span className="seg__thumb" aria-hidden="true" />
                <button type="button" aria-pressed={view === 'index'} onClick={() => switchView('index')} data-cursor="INDEX">
                  {works.viewLabels.index}
                </button>
                <button type="button" aria-pressed={view === 'grid'} onClick={() => switchView('grid')} data-cursor="PLATES">
                  {works.viewLabels.grid}
                </button>
              </div>
              <span className="works__hint mono-label" aria-hidden="true">
                {view === 'index' ? 'Hover to preview · click to open case' : 'Click a plate to open case'}
              </span>
            </div>
          </div>
        </div>

        <div className="works__body" ref={liveRef} onPointerMove={onListMove} onPointerLeave={onRowLeave}>
          {view === 'index' ? (
            <ol className="worklist" key="index">
              {projects.map((p, i) => (
                <li key={p.id} className="work" data-active={active === i}>
                  <button
                    type="button"
                    className="work__row"
                    onClick={() => openCase(i)}
                    onPointerEnter={onRowEnter(i)}
                    onFocus={() => setActive((a) => (preview ? (a === null ? null : i) : a))}
                    aria-haspopup="dialog"
                    data-cursor="VIEW"
                  >
                    <span className="work__idx mono-label">{pad(i + 1)}</span>
                    <span className="work__main">
                      <span className="work__title display">{p.title}</span>
                      <span className="work__sub">{p.subtitle}</span>
                    </span>
                    <span className="work__tags">
                      {p.discipline.map((d) => (
                        <span className="tag" key={d}>
                          {d}
                        </span>
                      ))}
                    </span>
                    <span className="work__year mono-label">{p.year}</span>
                    <span className="work__arrow" aria-hidden="true">
                      <svg width="22" height="22" viewBox="0 0 22 22">
                        <path d="M5 17 L17 5 M8 5 H17 V14" fill="none" stroke="currentColor" strokeWidth="1.5" />
                      </svg>
                    </span>
                    <span className="work__sweep" aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ol>
          ) : (
            <ul className="plates" key="grid">
              {projects.map((p, i) => (
                <li key={p.id} className="plate-card" data-size={(i % 4 === 0 || i % 4 === 3) ? 'lg' : 'md'}>
                  <button
                    type="button"
                    className="plate-card__btn"
                    onClick={() => openCase(i)}
                    aria-haspopup="dialog"
                    data-cursor="VIEW"
                    onPointerEnter={() => play('hover')}
                  >
                    <span className="plate-card__media">
                      <PlatePoster plate={p.plate} title={p.title} />
                    </span>
                    <span className="plate-card__meta">
                      <span className="mono-label plate-card__no">
                        {pad(i + 1)} — {p.year}
                      </span>
                      <span className="plate-card__title display">{p.title}</span>
                      <span className="plate-card__tags mono-label">{p.discipline.join(' / ')}</span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {preview && (
        <div className="works__preview" ref={previewRef} data-on={active !== null && showPreview} aria-hidden="true">
          {previewMounted && (
            <Suspense fallback={<div className="works__preview-fallback" />}>
              <ProjectPreviewCanvas
                variant={active !== null ? projects[active].variant : projects[0].variant}
                active={entered && liveVisible && active !== null && showPreview}
              />
            </Suspense>
          )}
          <div className="works__preview-cap mono-label">
            <span>{active !== null ? `${pad(active + 1)} — ${projects[active].title}` : ''}</span>
            <span>Open case ↗</span>
          </div>
        </div>
      )}

      <CaseStudyDrawer
        project={openIndex !== null ? projects[openIndex] : null}
        index={openIndex ?? 0}
        total={projects.length}
        labels={works.drawer}
        onClose={closeCase}
        onNext={nextCase}
      />
    </section>
  );
}
