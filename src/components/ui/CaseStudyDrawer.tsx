import { useCallback, useEffect, useRef, useState } from 'react';
import type { Project } from '../../data/siteConfig';
import { play } from '../../lib/audio';
import { lockScroll } from '../../hooks/useSmoothScroll';
import { PlatePoster } from './PlatePoster';

type CaseStudyDrawerProps = {
  project: Project | null;
  index: number;
  total: number;
  labels: {
    problem: string;
    approach: string;
    challenges: string;
    stack: string;
    github: string;
    live: string;
    close: string;
    next: string;
  };
  onClose: () => void;
  onNext: () => void;
};

const pad = (n: number) => String(n).padStart(2, '0');

export function CaseStudyDrawer({ project, index, total, labels, onClose, onNext }: CaseStudyDrawerProps) {
  const [shown, setShown] = useState<Project | null>(null);
  const [visible, setVisible] = useState(false);
  const panelRef = useRef<HTMLElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const restoreRef = useRef<HTMLElement | null>(null);
  const open = project !== null;

  // Keep the last project on screen while the panel slides out.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- keeps the exited panel's content during its slide-out
    if (project) setShown(project);
  }, [project]);

  // Delay `data-open` by a frame so the closed panel is painted off-screen first
  // and the slide-in transition always runs.
  useEffect(() => {
    if (open) {
      const t = window.setTimeout(() => setVisible(true), 20);
      return () => window.clearTimeout(t);
    }
    // eslint-disable-next-line react-hooks/set-state-in-effect -- mirrors the prop so the exit transition can play
    setVisible(false);
    return undefined;
  }, [open]);

  const wasOpen = useRef(false);
  useEffect(() => {
    lockScroll(open);
    if (open) {
      wasOpen.current = true;
      restoreRef.current = document.activeElement as HTMLElement | null;
      play('open');
      const t = window.setTimeout(() => closeRef.current?.focus(), 120);
      return () => window.clearTimeout(t);
    }
    if (wasOpen.current) {
      wasOpen.current = false;
      play('close');
      restoreRef.current?.focus?.();
    }
    return undefined;
  }, [open]);

  const onKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (!open) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        return;
      }
      if (e.key !== 'Tab') return;
      const panel = panelRef.current;
      if (!panel) return;
      const focusables = Array.from(
        panel.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'),
      ).filter((el) => el.offsetParent !== null);
      if (focusables.length === 0) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    },
    [open, onClose],
  );

  useEffect(() => {
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onKeyDown]);

  const current = shown;
  if (!current) return null;

  return (
    <div className="drawer" data-open={visible} aria-hidden={!visible}>
      <button
        type="button"
        className="drawer__scrim"
        aria-label={labels.close}
        tabIndex={visible ? 0 : -1}
        onClick={onClose}
        data-cursor="CLOSE"
      />
      <aside
        ref={panelRef}
        className="drawer__panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="case-title"
        inert={!visible}
      >
        <header className="drawer__bar">
          <span className="mono-label">
            Case study — {pad(index + 1)} / {pad(total)}
          </span>
          <button ref={closeRef} type="button" className="drawer__close" onClick={onClose} data-cursor="CLOSE">
            <span>{labels.close}</span>
            <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
              <path d="M1 1 L13 13 M13 1 L1 13" stroke="currentColor" strokeWidth="1.4" />
            </svg>
          </button>
        </header>

        <div className="drawer__scroll">
          <div className="drawer__plate">
            <PlatePoster plate={current.plate} title={current.title} />
          </div>

          <div className="drawer__head">
            <p className="mono-label drawer__disc">
              {current.discipline.join(' · ')} — {current.year}
            </p>
            <h2 id="case-title" className="drawer__title">
              {current.title}
            </h2>
            <p className="drawer__subtitle">{current.subtitle}</p>
          </div>

          <dl className="drawer__meta">
            <div>
              <dt className="mono-label">Role</dt>
              <dd>{current.role}</dd>
            </div>
            <div>
              <dt className="mono-label">Year</dt>
              <dd>{current.year}</dd>
            </div>
            <div>
              <dt className="mono-label">{labels.stack}</dt>
              <dd className="drawer__stack">{current.stack.join(' · ')}</dd>
            </div>
          </dl>

          <div className="drawer__actions">
            {current.links.live && (
              <a
                className="btn btn--signal"
                href={current.links.live}
                target="_blank"
                rel="noreferrer noopener"
                data-cursor="OPEN"
                onClick={() => play('click')}
              >
                {labels.live}
                <span aria-hidden="true">↗</span>
              </a>
            )}
            <a
              className="btn btn--line"
              href={current.links.github}
              target="_blank"
              rel="noreferrer noopener"
              data-cursor="OPEN"
              onClick={() => play('click')}
            >
              {labels.github}
              <span aria-hidden="true">↗</span>
            </a>
          </div>
          {current.links.liveNote && <p className="drawer__note mono-label">{current.links.liveNote}</p>}

          <section className="drawer__block">
            <h3 className="mono-label">{labels.problem}</h3>
            <p className="drawer__lead">{current.problem}</p>
          </section>

          <section className="drawer__block">
            <h3 className="mono-label">{labels.approach}</h3>
            <ol className="drawer__list drawer__list--num">
              {current.approach.map((item, i) => (
                <li key={item}>
                  <span className="mono-label">{pad(i + 1)}</span>
                  <p>{item}</p>
                </li>
              ))}
            </ol>
          </section>

          <section className="drawer__block">
            <h3 className="mono-label">{labels.challenges}</h3>
            <ul className="drawer__list">
              {current.challenges.map((item) => (
                <li key={item}>
                  <span className="drawer__dash" aria-hidden="true">
                    —
                  </span>
                  <p>{item}</p>
                </li>
              ))}
            </ul>
          </section>
        </div>

        <footer className="drawer__foot">
          <button type="button" className="drawer__next" onClick={onNext} data-cursor="VIEW">
            <span className="mono-label">{labels.next}</span>
            <span className="drawer__next-title">
              {total > 0 ? 'Next project' : ''} <span aria-hidden="true">→</span>
            </span>
          </button>
        </footer>
      </aside>
    </div>
  );
}
