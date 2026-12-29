/**
 * Tiny shared stores for values that change every frame.
 * Kept outside React so scroll and pointer motion never trigger re-renders.
 */

export const scrollState = {
  /** Page scroll in px. */
  y: 0,
  /** Hero progress: 0 at the top, 1 when the hero has left the viewport. */
  hero: 0,
  /** Lenis velocity, normalised to roughly -1..1. */
  velocity: 0,
};

export const pointerState = {
  /** Viewport px. */
  x: 0,
  y: 0,
  /** Normalised -1..1, origin at viewport centre. */
  nx: 0,
  ny: 0,
};

/** Pointer position inside the floating project preview plate, 0..1 (y up). */
export const previewPointer = { u: 0.5, v: 0.5 };
