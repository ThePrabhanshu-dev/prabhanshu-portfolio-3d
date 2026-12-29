import { useEffect, useRef, useState } from 'react';

type PreloaderProps = {
  /** True when fonts, layout and the first hero frame are ready. */
  ready: boolean;
  lines: readonly string[];
  buildTag: string;
  onFinish: () => void;
};

const MIN_SHOW_MS = 900;

/**
 * Progress runs on real readiness: it holds short of the end until fonts and
 * the first WebGL frame report in, then completes and wipes upward.
 */
export function Preloader({ ready, lines, buildTag, onFinish }: PreloaderProps) {
  const [value, setValue] = useState(0);
  const [leave, setLeave] = useState(false);
  const [gone, setGone] = useState(false);
  const doneRef = useRef(false);
  const startRef = useRef<number>(0);

  useEffect(() => {
    startRef.current = performance.now();
    let raf = 0;
    let last = performance.now();
    let shown = 0;

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const elapsed = now - startRef.current;
      if (doneRef.current) return;
      // creep toward 88 while waiting; rush to 100 once everything is ready
      const target = ready && elapsed >= MIN_SHOW_MS ? 100 : 86;
      const rate = target === 100 ? 7.5 : 2.2;
      shown += (target - shown) * (1 - Math.exp(-rate * dt));
      if (shown > (target === 100 ? 99.3 : 86.6)) shown = target === 100 ? 100 : 86.6;
      const next = Math.min(100, Math.floor(shown));
      setValue((prev) => (prev === next ? prev : next));
      if (ready && elapsed >= MIN_SHOW_MS && shown >= 99.9) {
        doneRef.current = true;
        setValue(100);
        window.setTimeout(() => setLeave(true), 220);
        window.setTimeout(() => {
          setGone(true);
          onFinish();
        }, 1250);
        return;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [ready, onFinish]);

  if (gone) return null;

  const stage = value < 34 ? lines[0] : value < 82 ? lines[1] : lines[2];
  const padded = String(value).padStart(3, '0');

  return (
    <div className="preloader" data-leave={leave} role="status" aria-live="polite" aria-label="Loading">
      <div className="preloader__inner">
        <div className="preloader__top mono-label">
          <span>Prabhanshu Shukla — Portfolio</span>
          <span>{buildTag}</span>
        </div>

        <div className="preloader__mid">
          <span className="preloader__stage mono-label">
            <i className="preloader__stage-dot" />
            {stage}
          </span>
        </div>

        <div className="preloader__bottom">
          <span className="preloader__count" aria-hidden="true">
            {padded}
          </span>
          <div className="preloader__rail" aria-hidden="true">
            <span className="preloader__fill" style={{ transform: `scaleX(${value / 100})` }} />
          </div>
          <span className="preloader__unit mono-label" aria-hidden="true">
            / 100
          </span>
        </div>
      </div>
    </div>
  );
}
