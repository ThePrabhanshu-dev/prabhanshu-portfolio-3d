import { useEffect, useRef } from 'react';
import { play } from '../../lib/audio';
import { pointerState } from '../../lib/scroll';
import { isDesktopPointer, prefersReducedMotion } from '../../lib/webgl';

/**
 * Contextual cursor for fine-pointer desktops.
 * A small dot tracks the pointer exactly; a ring trails behind it and turns
 * into a labelled pill over anything with [data-cursor="VIEW|OPEN|COPY|CLOSE"].
 */
export function Cursor() {
  const rootRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLSpanElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);
  const dotRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!isDesktopPointer() || prefersReducedMotion()) return;
    const root = rootRef.current;
    const ring = ringRef.current;
    const dot = dotRef.current;
    const label = labelRef.current;
    if (!root || !ring || !dot || !label) return;

    document.documentElement.classList.add('has-cursor');

    let rx = pointerState.x || window.innerWidth / 2;
    let ry = pointerState.y || window.innerHeight / 2;
    let x = rx;
    let y = ry;
    let raf = 0;
    let visible = false;
    let currentLabel = '';
    let pressed = false;

    const paint = () => {
      dot.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
      ring.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) scale(${pressed ? 0.82 : 1})`;
    };

    const loop = () => {
      x += (rx - x) * 0.2;
      y += (ry - y) * 0.2;
      paint();
      raf = requestAnimationFrame(loop);
    };

    const resolveLabel = (target: EventTarget | null): string => {
      const el = target instanceof Element ? target : null;
      const holder = el?.closest<HTMLElement>('[data-cursor]');
      if (holder?.dataset.cursor) return holder.dataset.cursor;
      return document.documentElement.dataset.cursor ?? '';
    };

    const onMove = (e: PointerEvent) => {
      rx = e.clientX;
      ry = e.clientY;
      pointerState.x = e.clientX;
      pointerState.y = e.clientY;
      pointerState.nx = (e.clientX / window.innerWidth) * 2 - 1;
      pointerState.ny = -((e.clientY / window.innerHeight) * 2 - 1);
      if (!visible) {
        visible = true;
        x = rx;
        y = ry;
        root.dataset.visible = 'true';
        paint();
      }
      if (!raf) raf = requestAnimationFrame(loop);

      const next = resolveLabel(e.target);
      if (next !== currentLabel) {
        if (next) play('hover');
        currentLabel = next;
        label.textContent = next;
        root.dataset.label = next ? 'true' : 'false';
      }
    };

    const onDown = () => {
      pressed = true;
      root.dataset.pressed = 'true';
    };
    const onUp = () => {
      pressed = false;
      root.dataset.pressed = 'false';
    };
    const onLeave = () => {
      visible = false;
      root.dataset.visible = 'false';
    };
    const onEnter = () => {
      visible = true;
      root.dataset.visible = 'true';
    };

    // Keep the label in sync when the hover-locked label (3D artefact) changes.
    const mo = new MutationObserver(() => {
      const next = resolveLabel(document.querySelector(':hover'));
      if (next !== currentLabel) {
        currentLabel = next;
        label.textContent = next;
        root.dataset.label = next ? 'true' : 'false';
      }
    });
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-cursor'] });

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', onDown, { passive: true });
    window.addEventListener('pointerup', onUp, { passive: true });
    document.documentElement.addEventListener('pointerleave', onLeave);
    document.documentElement.addEventListener('pointerenter', onEnter);

    return () => {
      cancelAnimationFrame(raf);
      mo.disconnect();
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerup', onUp);
      document.documentElement.removeEventListener('pointerleave', onLeave);
      document.documentElement.removeEventListener('pointerenter', onEnter);
      document.documentElement.classList.remove('has-cursor');
    };
  }, []);

  return (
    <div ref={rootRef} className="cursor" aria-hidden="true" data-visible="false" data-label="false">
      <span ref={ringRef} className="cursor__ring" />
      <span className="cursor__pill">
        <span ref={labelRef} className="cursor__label" />
      </span>
      <span ref={dotRef} className="cursor__dot" />
    </div>
  );
}
