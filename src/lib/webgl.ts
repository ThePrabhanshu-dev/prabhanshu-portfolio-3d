/** Capability checks used to pick the 3D path or the editorial fallback. */

interface NavigatorWithMemory extends Navigator {
  deviceMemory?: number;
}

export function supportsWebGL(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    const gl =
      canvas.getContext('webgl2', { failIfMajorPerformanceCaveat: true }) ??
      canvas.getContext('webgl', { failIfMajorPerformanceCaveat: true });
    if (!gl) return false;
    // Release the test context right away.
    const lose = (gl as WebGLRenderingContext).getExtension('WEBGL_lose_context');
    lose?.loseContext();
    return true;
  } catch {
    return false;
  }
}

export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Coarse pointer, few cores or little memory => draw the lighter version:
 * no transmission pass, lower DPR, no contact-shadow re-renders.
 */
export function isLowPowerDevice(): boolean {
  if (typeof window === 'undefined') return true;
  const nav = navigator as NavigatorWithMemory;
  const coarse = window.matchMedia?.('(pointer: coarse)').matches ?? false;
  const cores = nav.hardwareConcurrency ?? 8;
  const memory = nav.deviceMemory ?? 8;
  return coarse || cores <= 4 || memory <= 4;
}

export function isDesktopPointer(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(hover: hover) and (pointer: fine)').matches;
}
